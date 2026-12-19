import "server-only";

const API_URL = process.env.API_URL;
if (!API_URL) {
  throw new Error("API_URL is not set. Add it to .env.local and restart the dev server.");
}

export const serverEnv = { API_URL };