import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isLevel } from "@/features/types-management/types";
import { isResponse, requireSession } from "@/lib/route-guard";
import { setCatalogActive, updateCatalogItem } from "@/features/types-management/api";
import { LEVEL_CONFIG } from "@/features/types-management/levels";
import { nameSchema } from "@/features/types-management/schema";
import { validateImage } from "@/lib/files";
import { matchesImageSignature } from "@/lib/files.server";

const bodySchema = z.object({ isActive: z.boolean() });
const OBJECT_ID = /^[a-f0-9]{24}$/i; // MongoDB id

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ level: string; id: string }> }) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { level, id } = await ctx.params;
  if (!isLevel(level) || !OBJECT_ID.test(id)) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const body = bodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ message: "Invalid request." }, { status: 400 });

  const result = await setCatalogActive(level, id, body.data.isActive, session.token);
  return result.ok
    ? NextResponse.json({ ok: true, is_active: result.data.is_active })
    : NextResponse.json({ message: result.message }, { status: result.status });
}
export async function PUT(req: NextRequest, ctx: { params: Promise<{ level: string; id: string }> }) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { level, id } = await ctx.params;
  if (!isLevel(level) || !OBJECT_ID.test(id)) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const cfg = LEVEL_CONFIG[level];

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ message: "Invalid form data." }, { status: 400 });

  const name = nameSchema.safeParse(form.get("name"));
  if (!name.success) {
    return NextResponse.json({ message: name.error.issues[0]?.message ?? "Enter a name." }, { status: 400 });
  }

  const outgoing = new FormData();
  outgoing.set(cfg.nameField, name.data);

  // Image is optional on edit — only validate & forward if admin chose a new file
  const image = form.get("image");
  if (image instanceof File && image.size > 0) {
    const problem = validateImage(image);
    if (problem) return NextResponse.json({ message: problem }, { status: 400 });
    if (!(await matchesImageSignature(image))) {
      return NextResponse.json({ message: "That file is not a valid image." }, { status: 400 });
    }
    outgoing.set(cfg.imageField, image, image.name);
  }

  const typeId = form.get("type_id");
  if (typeof typeId === "string" && typeId) outgoing.set("type_id", typeId);

  const categoryId = form.get("category_id");
  if (typeof categoryId === "string" && categoryId) outgoing.set("category_id", categoryId);

  const template = form.get("variant_options_template");
  if (typeof template === "string" && template) {
    outgoing.set("variant_options_template", template);
  }

  const result = await updateCatalogItem(level, id, outgoing, session.token);
  return result.ok
    ? NextResponse.json({ item: result.data })
    : NextResponse.json({ message: result.message }, { status: result.status });
}