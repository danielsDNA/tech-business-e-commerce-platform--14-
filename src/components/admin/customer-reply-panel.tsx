import { sendCustomerReplyAction } from "@/app/control-room/actions";

type CustomerReply = {
  subject: string;
  body: string;
  recipientEmail: string;
  sentAt: Date;
};

export function CustomerReplyPanel({
  resource,
  id,
  email,
  name,
  replies,
  sent,
}: {
  resource: "messages" | "service-requests";
  id: string;
  email: string;
  name: string;
  replies: CustomerReply[];
  sent: boolean;
}) {
  return (
    <section className="card space-y-4 p-5">
      <div>
        <p className="eyebrow">Client response</p>
        <h2 className="font-display text-xl">Reply by email</h2>
        <p className="mt-1 text-xs text-muted">
          To: {email || "No email address on this record"}
        </p>
      </div>
      {sent ? <p role="status" className="rounded-xl border border-success/40 bg-success/10 px-4 py-2.5 text-xs text-success">Reply sent and saved to history.</p> : null}
      <form action={sendCustomerReplyAction} className="space-y-3">
        <input type="hidden" name="resource" value={resource} />
        <input type="hidden" name="id" value={id} />
        <label>
          <span className="label">Subject</span>
          <input name="subject" required maxLength={160} defaultValue={`Re: ${name ? `${name} — ` : ""}${resource === "messages" ? "your inquiry" : "your service request"}`} className="input" />
        </label>
        <label>
          <span className="label">Message</span>
          <textarea name="body" required maxLength={5000} rows={5} className="textarea" placeholder="Write a helpful response to the client…" />
        </label>
        <button type="submit" disabled={!email} className="btn btn-primary btn-sm">Send reply</button>
      </form>
      {replies.length ? (
        <div className="space-y-2 border-t border-line pt-4">
          <h3 className="text-xs font-semibold">Sent replies</h3>
          {replies.map((reply, index) => (
            <article key={`${reply.sentAt.toISOString()}-${index}`} className="rounded-xl border border-line bg-surface-2/50 p-3">
              <p className="flex flex-wrap justify-between gap-2 text-[11px] font-semibold">
                <span>{reply.subject}</span>
                <time className="text-muted">{reply.sentAt.toLocaleString()}</time>
              </p>
              <p className="mt-1 text-[10px] text-muted">To {reply.recipientEmail}</p>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted">{reply.body}</p>
            </article>
          ))}
        </div>
      ) : <p className="border-t border-line pt-3 text-[11px] text-muted">No replies have been sent yet.</p>}
    </section>
  );
}
