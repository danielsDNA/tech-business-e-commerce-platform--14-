import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { quotes } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { sendQuotationEmail } from "@/lib/email";

const MAX_PDF_BYTES = 8 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { response } = await requireAdminApi();
  if (response) return response;

  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ ok: false, error: "Invalid quotation." }, { status: 400 });
  const quote = (await db.select().from(quotes).where(eq(quotes.id, id)).limit(1))[0];
  if (!quote) return Response.json({ ok: false, error: "Quotation not found." }, { status: 404 });
  if (!quote.clientEmail) return Response.json({ ok: false, error: "This quotation has no client email." }, { status: 422 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ ok: false, error: "Invalid upload." }, { status: 400 });
  }
  const file = formData.get("file");
  if (!(file instanceof File) || file.type !== "application/pdf") {
    return Response.json({ ok: false, error: "Attach a PDF quotation." }, { status: 415 });
  }
  if (file.size < 8 || file.size > MAX_PDF_BYTES) {
    return Response.json({ ok: false, error: "PDF must be no larger than 8MB." }, { status: 413 });
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return Response.json({ ok: false, error: "The attachment is not a valid PDF." }, { status: 422 });
  }

  const result = await sendQuotationEmail({
    reference: quote.reference,
    clientName: quote.clientName,
    clientEmail: quote.clientEmail,
    total: quote.total,
    validUntil: quote.validUntil,
    pdfBase64: buffer.toString("base64"),
  });
  if (!result.sent) {
    console.error("[quote-email] Could not send quotation:", result.error ?? result.skipped ?? "unknown error");
    return Response.json({ ok: false, error: "Email delivery failed. Check the Resend configuration and try again." }, { status: 502 });
  }

  try {
    await db.update(quotes).set({ status: "sent", updatedAt: new Date() }).where(eq(quotes.id, id));
    revalidatePath("/control-room/quotes");
    revalidatePath(`/control-room/quotes/${id}`);
  } catch (error) {
    console.error("[quote-email] Email sent, but quotation status could not be updated:", error);
    return Response.json({ ok: true, warning: "Email sent, but the quotation status could not be updated." });
  }
  return Response.json({ ok: true });
}
