import type { Metadata } from "next";
import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { emailCampaigns, subscribers } from "@/db/schema";
import { CampaignSendButton } from "@/components/admin/campaign-send-button";
import { DesignPreview } from "@/components/admin/design-preview";
import { defaultDesign, designConfigSchema, isDesignTheme } from "@/lib/designs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function CampaignPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [campaignRows, subscriberRows] = await Promise.all([
    db.select().from(emailCampaigns).where(eq(emailCampaigns.id, id)).limit(1),
    db.select({ count: count() }).from(subscribers).where(eq(subscribers.isActive, true)),
  ]);
  const campaign = campaignRows[0];
  if (!campaign) notFound();
  const data = campaign.content;
  const candidate = data && typeof data === "object" && "design" in data ? data.design : null;
  const parsed = designConfigSchema.safeParse(candidate);
  const theme = isDesignTheme(campaign.theme) ? campaign.theme : "modern-corporate";
  const design = parsed.success ? parsed.data : defaultDesign("campaign", theme);
  const audienceSize = subscriberRows[0]?.count ?? 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/control-room/campaigns" className="text-xs text-muted hover:text-ink">← Email campaigns</Link>
          <p className="eyebrow mt-3">{campaign.status}</p>
          <h1 className="display-sm mt-1 text-3xl">{campaign.name}</h1>
          <p className="mt-1 text-xs text-muted">Subject: {campaign.subject}</p>
        </div>
        {campaign.status === "draft" ? <Link href={`/control-room/campaigns/${id}/edit`} className="btn btn-outline btn-sm">Edit draft</Link> : null}
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <section className="card space-y-3 p-4 md:p-5">
          <div>
            <p className="eyebrow">Preview text</p>
            <p className="mt-1 text-xs text-muted">{campaign.previewText || "No preview text set."}</p>
          </div>
          <div className="max-h-[78vh] overflow-auto rounded-xl bg-surface-2 p-2 md:p-4">
            <div className="mx-auto max-w-[640px] shadow-xl"><DesignPreview design={design} type="campaign" /></div>
          </div>
        </section>
        <aside className="card space-y-4 p-5">
          <div>
            <p className="eyebrow">Audience</p>
            <p className="mt-1 font-display text-3xl">{audienceSize}</p>
            <p className="text-xs text-muted">active subscribed clients</p>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            Each subscriber receives an individual email. Their address is not exposed to other recipients. Every message includes a working unsubscribe link.
          </p>
          <CampaignSendButton
            campaignId={id}
            recipientCount={audienceSize}
            disabled={(campaign.status !== "draft" && campaign.status !== "partially_sent") || audienceSize === 0}
            retrying={campaign.status === "partially_sent"}
          />
          {campaign.status === "sent" ? <p className="text-[11px] text-muted">All active subscribers received this campaign.</p> : null}
        </aside>
      </div>
    </div>
  );
}
