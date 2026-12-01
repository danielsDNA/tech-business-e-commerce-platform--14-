import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { requireAdminApi } from "@/lib/auth";
import { uploadPublicAsset } from "@/lib/storage";

const ALLOWED = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
  ["image/svg+xml", "svg"],
]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const { response } = await requireAdminApi();
  if (response) return response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "Invalid upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return Response.json({ ok: false, error: "No file provided." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ ok: false, error: "Images must be 5MB or smaller." }, { status: 413 });
  }
  const extension = ALLOWED.get(file.type);
  if (!extension) {
    return Response.json({ ok: false, error: "Only JPG, PNG, WEBP, AVIF or SVG images are allowed." }, { status: 415 });
  }

  // SVG can carry scripts: sanitise by rejecting script/foreignObject content.
  const buffer = Buffer.from(await file.arrayBuffer());
  if (extension === "svg" && /<script|foreignObject|onload=/i.test(buffer.toString("utf8"))) {
    return Response.json({ ok: false, error: "This SVG contains unsupported content." }, { status: 422 });
  }

  const fileName = `${randomUUID()}.${extension}`;
  const storageUrl = await uploadPublicAsset(fileName, file.type, buffer);
  if (storageUrl) return Response.json({ ok: true, url: storageUrl });

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, fileName), buffer);

  return Response.json({ ok: true, url: `/uploads/${fileName}` });
}
