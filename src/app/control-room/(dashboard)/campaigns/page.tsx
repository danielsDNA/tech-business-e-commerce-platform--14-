import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { emailCampaigns, subscribers } from "@/db/schema";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function CampaignsPage() {
  const [campaigns, activeCount] = await Promise.all([
    db.select().from(emailCampaigns).orderBy(desc(emailCampaigns.createdAt)).limit(200),
    db.select({ count: count() }).from(subscribers).where(eq(subscribers.isActive, true)),
  ]);
  const audienceSize = activeCount[0]?.count ?? 0;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Subscriber communication</p>
          <h1 className="display-sm mt-2 text-3xl md:text-4xl">Email campaigns</h1>
          <p className="mt-1.5 text-xs text-muted">{audienceSize} active subscribed client{audienceSize === 1 ? "" : "s"}. Every campaign includes an unsubscribe link.</p>
        </div>
        <Link href="/control-room/campaigns/new" className="btn btn-primary btn-sm">Create campaign</Link>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2/60 text-[10px] uppercase tracking-[0.12em] text-muted">
              <tr><th className="px-3 py-2.5">Campaign</th><th className="px-3 py-2.5">Subject</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5">Delivered</th><th className="px-3 py-2.5">Created</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="hover:bg-surface-2/30">
                  <td className="px-3 py-2.5 font-medium">{campaign.name}</td>
                  <td className="px-3 py-2.5">{campaign.subject}</td>
                  <td className="px-3 py-2.5"><span className="badge badge-info">{campaign.status}</span></td>
                  <td className="px-3 py-2.5">{campaign.sentCount}{campaign.recipientCount ? ` / ${campaign.recipientCount}` : ""}</td>
                  <td className="px-3 py-2.5 text-muted">{campaign.createdAt.toLocaleDateString()}</td>
                  <td className="px-3 py-2.5 text-right"><Link href={`/control-room/campaigns/${campaign.id}`} className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted hover:border-accent hover:text-accent">Open</Link></td>
                </tr>
              ))}
              {!campaigns.length ? <tr><td colSpan={6} className="px-4 py-12 text-center text-muted">No campaigns yet. Create a draft to preview the first one.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
