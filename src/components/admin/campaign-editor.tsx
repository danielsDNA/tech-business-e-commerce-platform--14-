"use client";

import { useState } from "react";
import { saveCampaignAction } from "@/app/control-room/actions";
import { DesignPreview } from "@/components/admin/design-preview";
import type { DesignConfig } from "@/lib/designs";

export type CampaignTemplate = { id: string; name: string; design: DesignConfig };

export function CampaignEditor({
  initial,
  templates,
}: {
  initial: { id: string; name: string; subject: string; previewText: string; ctaUrl: string; design: DesignConfig };
  templates: CampaignTemplate[];
}) {
  const [design, setDesign] = useState(initial.design);
  const [templateId, setTemplateId] = useState("");
  return (
    <form action={saveCampaignAction} className="space-y-5">
      <input type="hidden" name="campaignId" value={initial.id} />
      <input type="hidden" name="content" value={JSON.stringify({ design, ctaUrl: initial.ctaUrl })} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(320px,0.8fr)_minmax(480px,1.2fr)]">
        <div className="card space-y-4 p-5">
          <label><span className="label">Campaign name</span><input name="name" required maxLength={120} defaultValue={initial.name} className="input" /></label>
          <label><span className="label">Email subject</span><input name="subject" required maxLength={180} defaultValue={initial.subject} className="input" /></label>
          <label><span className="label">Preview text</span><input name="previewText" maxLength={180} defaultValue={initial.previewText} className="input" /></label>
          <label>
            <span className="label">Use a saved email design</span>
            <select name="templateId" value={templateId} onChange={(event) => {
              const next = templates.find((template) => template.id === event.target.value);
              setTemplateId(event.target.value);
              if (next) setDesign(next.design);
            }} className="select">
              <option value="">Keep current design</option>
              {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
            </select>
          </label>
          <label><span className="label">Button destination (optional)</span><input name="ctaUrl" type="text" maxLength={500} defaultValue={initial.ctaUrl} className="input" placeholder="https://example.com/offer or /services" /></label>
          <label><span className="label">Heading</span><input value={design.title} maxLength={120} onChange={(event) => setDesign({ ...design, title: event.target.value })} className="input" /></label>
          <label><span className="label">Intro line</span><input value={design.subtitle} maxLength={200} onChange={(event) => setDesign({ ...design, subtitle: event.target.value })} className="input" /></label>
          <label><span className="label">Email body</span><textarea value={design.body} maxLength={1200} rows={7} onChange={(event) => setDesign({ ...design, body: event.target.value })} className="textarea" /></label>
          <label><span className="label">Button label (optional)</span><input value={design.ctaLabel} maxLength={80} onChange={(event) => setDesign({ ...design, ctaLabel: event.target.value })} className="input" /></label>
          <label><span className="label">Footer message</span><input value={design.footer} maxLength={300} onChange={(event) => setDesign({ ...design, footer: event.target.value })} className="input" /></label>
          <button type="submit" className="btn btn-primary btn-sm">Save campaign draft</button>
        </div>
        <section className="card space-y-3 p-4 md:p-5">
          <h2 className="font-display text-lg">Live email preview</h2>
          <div className="max-h-[75vh] overflow-auto rounded-xl bg-surface-2 p-2 md:p-4">
            <div className="mx-auto max-w-[640px] shadow-xl"><DesignPreview design={design} type="campaign" /></div>
          </div>
        </section>
      </div>
    </form>
  );
}
