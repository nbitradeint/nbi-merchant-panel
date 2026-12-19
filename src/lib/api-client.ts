import "server-only";
import http from "node:http";   // <--- ADDED: Node HTTP client for GET + JSON body
import https from "node:https"; // <--- ADDED: Node HTTPS client for GET + JSON body
import { serverEnv } from "./env";

type ApiOk = { ok: true; status: number; body: unknown };
type ApiFail = { ok: false; status: number; message: string | null };

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
  timeoutMs?: number;
};

// <--- ADDED: Helper that sends GET requests with a JSON body
function sendGetWithJsonBody(
  url: URL,
  headers: Record<string, string>,
  jsonBody: string,
  timeoutMs: number
): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const transport = url.protocol === "https:" ? https : http;
    const req = transport.request(
      url,
      {
        method: "GET",
        headers: {
          ...headers,
          "Content-Length": String(Buffer.byteLength(jsonBody)),
        },
        timeout: timeoutMs,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode ?? 500,
            text: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error("Request timed out"));
    });
    req.on("error", reject);
    req.write(jsonBody);
    req.end();
  });
}

export async function apiFetch(path: string, options: Options = {}): Promise<ApiOk | ApiFail> {
  const method = options.method ?? "GET";
  const timeoutMs = options.timeoutMs ?? 15000;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  console.log(`[${method}] ${path} -> Authorization:`, headers.Authorization);
  
  const targetUrl = new URL(path, serverEnv.API_URL);

  try {
    let status: number;
    let json: unknown = null;

    // <--- ADDED: Use Node http/https when GET includes a JSON body
    if (method === "GET" && options.body !== undefined && !(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
      const res = await sendGetWithJsonBody(targetUrl, headers, JSON.stringify(options.body), timeoutMs);
      status = res.status;
      try {
        json = JSON.parse(res.text);
      } catch {
        json = null;
      }
    } else {
      // <--- EXISTING: Normal fetch for all other requests (GET without body, POST, PATCH, etc.)
      let body: BodyInit | undefined;
      if (options.body instanceof FormData) {
        body = options.body;
      } else if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(options.body);
      }

      const res = await fetch(targetUrl, {
        method,
        headers,
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
      });
      status = res.status;
      json = await res.json().catch(() => null);
    }

    const envelope = (json ?? {}) as { success?: unknown; message?: unknown };
    const message = typeof envelope.message === "string" ? envelope.message.slice(0, 200) : null;

    if (status < 200 || status >= 300 || envelope.success === false) {
      return { ok: false, status, message };
    }
    return { ok: true, status, body: json };
  } catch {
    return { ok: false, status: 0, message: null };
  }
}