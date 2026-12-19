import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createCatalogItem, listCatalog } from "@/features/types-management/api";
import { LEVEL_CONFIG } from "@/features/types-management/levels";
import { nameSchema } from "@/features/types-management/schema";
import { isLevel } from "@/features/types-management/types";
import { validateImage } from "@/lib/files";
import { matchesImageSignature } from "@/lib/files.server";
import { isResponse, requireSession } from "@/lib/route-guard";

type Ctx = { params: Promise<{ level: string }> };

const querySchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  search: z.string().trim().max(100).catch(""),
  limit: z.coerce.number().int().min(1).max(500).catch(500),
  parentId: z.string().trim().optional(),
});

export async function GET(req: NextRequest, ctx: Ctx) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { level } = await ctx.params;
  if (!isLevel(level)) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const query = querySchema.parse(Object.fromEntries(req.nextUrl.searchParams));
  const result = await listCatalog(level, query, session.token);
  return result.ok
    ? NextResponse.json(result.data)
    : NextResponse.json({ message: result.message }, { status: result.status });
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const session = await requireSession();
  if (isResponse(session)) return session;

  const { level } = await ctx.params;
  if (!isLevel(level)) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const cfg = LEVEL_CONFIG[level];

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ message: "Invalid form data." }, { status: 400 });

  const name = nameSchema.safeParse(form.get("name"));
  if (!name.success) {
    return NextResponse.json({ message: name.error.issues[0]?.message ?? "Enter a name." }, { status: 400 });
  }

  const image = form.get("image");
  if (!(image instanceof File) || image.size === 0) {
    return NextResponse.json({ message: "Choose an image." }, { status: 400 });
  }
  const problem = validateImage(image);
  if (problem) return NextResponse.json({ message: problem }, { status: 400 });
  if (!(await matchesImageSignature(image))) {
    return NextResponse.json({ message: "That file is not a valid image." }, { status: 400 });
  }

    // Build the request the backend expects (field names come from levels.ts)
  const outgoing = new FormData();
  outgoing.set(cfg.nameField, name.data);
  outgoing.set(cfg.imageField, image, image.name);

  const typeId = form.get("type_id");
  if (typeof typeId === "string" && typeId) {
    outgoing.set("type_id", typeId);
  }

  const categoryId = form.get("category_id");
  if (typeof categoryId === "string" && categoryId) {
    outgoing.set("category_id", categoryId);
  }

  const template = form.get("variant_options_template");
  if (typeof template === "string" && template) {
    outgoing.set("variant_options_template", template);
  }

  // If sub-category, forward variant_options_template as requested by backend
  if (level === "sub-categories") {
    const customTemplate = form.get("variant_options_template");
    if (typeof customTemplate === "string" && customTemplate) {
      outgoing.set("variant_options_template", customTemplate);
    } else {
      const defaultTemplate = [
        { code: "size", label: "Size", values: ["S", "M", "L", "XL", "XXL"] },
        { code: "color", label: "Color", values: ["Black", "White", "Red", "Blue"] },
        { code: "material", label: "Material", values: ["Cotton", "Polyester"] },
      ];
      outgoing.set("variant_options_template", JSON.stringify(defaultTemplate));
    }
  }

  const result = await createCatalogItem(level, outgoing, session.token);
  return result.ok
    ? NextResponse.json({ item: result.data }, { status: 201 })
    : NextResponse.json({ message: result.message }, { status: result.status });
}