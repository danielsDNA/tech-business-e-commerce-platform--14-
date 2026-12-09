"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CampaignSendButton({ campaignId, recipientCount, disabled, retrying = false }: { campaignId: string; recipientCount: number; disabled: boolean; retrying?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function send() {
    if (!window.confirm(`Send this campaign to ${recipientCount} active subscriber${recipientCount === 1 ? "" : "s"}? This cannot be undone.`)) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/control-room/campaigns/${campaignId}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmed: true }),
      });
      const result = await response.json() as { ok?: boolean; sent?: number; failed?: number; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || "Campaign could not be sent.");
      setMessage(`Sent ${result.sent ?? 0} email${result.sent === 1 ? "" : "s"}${result.failed ? `; ${result.failed} failed` : ""}.`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Campaign could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" disabled={disabled || busy} onClick={() => void send()} className="btn btn-primary btn-sm">
        {busy ? "Sending…" : retrying ? "Retry failed deliveries" : "Review confirmed — send campaign"}
      </button>
      {message ? <p role="status" className="text-xs text-muted">{message}</p> : null}
    </div>
  );
}
