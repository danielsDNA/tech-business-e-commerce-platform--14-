import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { emailCampaigns } from "@/db/schema";
import { CampaignEditor } from "@/components/admin/campaign-editor";
import { designConfigSchema, defaultDesign, isDesignTheme } from "@/lib/designs";
import { listCampaignTemplates } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function EditCampaignPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [campaign, templates] = await Promise.all([
    db.select().from(emailCampaigns).where(eq(emailCampaigns.id, id)).limit(1),
    listCampaignTemplates(),
  ]);
  const record = campaign[0];
  if (!record || record.status !== "draft") notFound();
  const data = record.content;
  const candidate = data && typeof data === "object" && "design" in data ? data.design : null;
  const parsed = designConfigSchema.safeParse(candidate);
  const theme = isDesignTheme(record.theme) ? record.theme : "modern-corporate";
  const design = parsed.success ? parsed.data : defaultDesign("campaign", theme);
  const ctaUrl = data && typeof data === "object" && "ctaUrl" in data && typeof data.ctaUrl === "string" ? data.ctaUrl : "";
  return (
    <div className="space-y-5">
      <div>
        <Link href={`/control-room/campaigns/${id}`} className="text-xs text-muted hover:text-ink">← Campaign preview</Link>
        <h1 className="display-sm mt-3 text-3xl">Edit campaign draft</h1>
      </div>
      {query.error ? <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">{query.error}</p> : null}
      <CampaignEditor
        initial={{ id, name: record.name, subject: record.subject, previewText: record.previewText, ctaUrl, design }}
        templates={templates}
      />
    </div>
  );
}
