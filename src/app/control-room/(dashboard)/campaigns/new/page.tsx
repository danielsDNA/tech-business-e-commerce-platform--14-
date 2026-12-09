import type { Metadata } from "next";
import Link from "next/link";
import { CampaignEditor } from "@/components/admin/campaign-editor";
import { designConfigSchema, defaultDesign } from "@/lib/designs";
import { listCampaignTemplates } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function NewCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [params, templates] = await Promise.all([searchParams, listCampaignTemplates()]);
  const initial = {
    id: "",
    name: "",
    subject: "",
    previewText: "",
    ctaUrl: "",
    design: designConfigSchema.parse(defaultDesign("campaign", "modern-corporate")),
  };
  return (
    <div className="space-y-5">
      <div>
        <Link href="/control-room/campaigns" className="text-xs text-muted hover:text-ink">← Email campaigns</Link>
        <h1 className="display-sm mt-3 text-3xl">Create campaign</h1>
        <p className="mt-1 text-xs text-muted">Save a draft, preview the exact design, then explicitly confirm before sending.</p>
      </div>
      {params.error ? <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">{params.error}</p> : null}
      <CampaignEditor initial={initial} templates={templates} />
    </div>
  );
}
