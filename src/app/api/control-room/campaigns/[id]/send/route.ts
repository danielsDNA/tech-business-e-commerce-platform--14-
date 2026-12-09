import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { emailCampaignDeliveries, emailCampaigns, subscribers } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";
import { sendSubscriberCampaignEmail } from "@/lib/email";
import { designConfigSchema, isDesignTheme } from "@/lib/designs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdminApi();
  if (response) return response;

  const { id } = await params;
  if (!UUID.test(id)) return Response.json({ ok: false, error: "Invalid campaign." }, { status: 400 });
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid confirmation." }, { status: 400 });
  }
  if (!payload || typeof payload !== "object" || !("confirmed" in payload) || payload.confirmed !== true) {
    return Response.json({ ok: false, error: "Confirm the campaign before sending." }, { status: 400 });
  }

  const campaign = (await db.select().from(emailCampaigns).where(eq(emailCampaigns.id, id)).limit(1))[0];
  if (!campaign) return Response.json({ ok: false, error: "Campaign not found." }, { status: 404 });
  if (campaign.status !== "draft" && campaign.status !== "partially_sent") {
    return Response.json({ ok: false, error: "Only draft or partially sent campaigns can be sent." }, { status: 409 });
  }
  const content = campaign.content;
  const rawDesign = content && typeof content === "object" && "design" in content ? content.design : null;
  const design = designConfigSchema.safeParse(rawDesign);
  const ctaUrl = content && typeof content === "object" && "ctaUrl" in content && typeof content.ctaUrl === "string" ? content.ctaUrl : "";
  if (!design.success || !isDesignTheme(campaign.theme) ||
    (ctaUrl && !/^https?:\/\/[^\s]+$/i.test(ctaUrl) && !(ctaUrl.startsWith("/") && !ctaUrl.startsWith("//")))) {
    return Response.json({ ok: false, error: "Campaign content is invalid. Edit and save the draft again." }, { status: 422 });
  }

  const claimed = await db.update(emailCampaigns).set({ status: "sending", updatedAt: new Date() })
    .where(and(eq(emailCampaigns.id, id), inArray(emailCampaigns.status, ["draft", "partially_sent"])))
    .returning({ id: emailCampaigns.id });
  if (!claimed.length) return Response.json({ ok: false, error: "This campaign is already being sent or has already completed." }, { status: 409 });

  try {
    const activeSubscribers = await db.select({
      id: subscribers.id,
      email: subscribers.email,
      unsubscribeToken: subscribers.unsubscribeToken,
    }).from(subscribers).where(eq(subscribers.isActive, true));
    const previousDeliveries = await db.select({
      subscriberId: emailCampaignDeliveries.subscriberId,
      status: emailCampaignDeliveries.status,
    }).from(emailCampaignDeliveries).where(eq(emailCampaignDeliveries.campaignId, id));
    const deliveryBySubscriber = new Map(previousDeliveries.map((delivery) => [delivery.subscriberId, delivery.status]));
    let sent = 0;
    let failed = 0;
    const message = {
      subject: campaign.subject,
      previewText: campaign.previewText,
      content: design.data,
      ctaUrl,
    };

    for (let offset = 0; offset < activeSubscribers.length; offset += 5) {
      const batch = activeSubscribers.slice(offset, offset + 5);
      const results = await Promise.all(batch.map(async (subscriber) => {
        if (deliveryBySubscriber.get(subscriber.id) === "sent") return "skipped" as const;
        const previous = deliveryBySubscriber.has(subscriber.id);
        if (previous) {
          await db.update(emailCampaignDeliveries).set({ status: "pending", error: "", updatedAt: new Date() })
            .where(and(eq(emailCampaignDeliveries.campaignId, id), eq(emailCampaignDeliveries.subscriberId, subscriber.id)));
        } else {
          await db.insert(emailCampaignDeliveries).values({
            campaignId: id,
            subscriberId: subscriber.id,
            status: "pending",
          }).onConflictDoNothing();
        }
        try {
          const result = await sendSubscriberCampaignEmail({
            ...message,
            recipient: subscriber.email,
            unsubscribeToken: subscriber.unsubscribeToken,
          });
          if (!result.sent) throw new Error(result.error ?? result.skipped ?? "Email provider did not send the message.");
          await db.update(emailCampaignDeliveries).set({ status: "sent", error: "", sentAt: new Date(), updatedAt: new Date() })
            .where(and(eq(emailCampaignDeliveries.campaignId, id), eq(emailCampaignDeliveries.subscriberId, subscriber.id)));
          return "sent" as const;
        } catch (error) {
          const reason = error instanceof Error ? error.message : "Unknown delivery failure.";
          console.error(`[campaign ${id}] Delivery failed for subscriber ${subscriber.id}:`, reason);
          await db.update(emailCampaignDeliveries).set({ status: "failed", error: reason.slice(0, 500), updatedAt: new Date() })
            .where(and(eq(emailCampaignDeliveries.campaignId, id), eq(emailCampaignDeliveries.subscriberId, subscriber.id)));
          return "failed" as const;
        }
      }));
      sent += results.filter((result) => result === "sent").length;
      failed += results.filter((result) => result === "failed").length;
    }

    const totalSent = (await db.select({ subscriberId: emailCampaignDeliveries.subscriberId })
      .from(emailCampaignDeliveries)
      .where(and(eq(emailCampaignDeliveries.campaignId, id), eq(emailCampaignDeliveries.status, "sent")))).length;
    const status = failed ? "partially_sent" : "sent";
    await db.update(emailCampaigns).set({
      status,
      recipientCount: activeSubscribers.length,
      sentCount: totalSent,
      sentAt: failed ? null : new Date(),
      updatedAt: new Date(),
    }).where(eq(emailCampaigns.id, id));
    revalidatePath("/control-room/campaigns");
    revalidatePath(`/control-room/campaigns/${id}`);
    return Response.json({ ok: true, sent, failed });
  } catch (error) {
    console.error(`[campaign ${id}] Campaign delivery stopped:`, error);
    await db.update(emailCampaigns).set({ status: "partially_sent", updatedAt: new Date() }).where(eq(emailCampaigns.id, id));
    return Response.json({ ok: false, error: "Campaign delivery stopped. Review the delivery status before retrying." }, { status: 500 });
  }
}
