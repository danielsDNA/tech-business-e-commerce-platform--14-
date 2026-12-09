"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toJpeg, toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { ImageField } from "@/components/admin/fields";
import { DesignPreview } from "@/components/admin/design-preview";
import { saveDesignTemplateAction } from "@/app/control-room/actions";
import { DESIGN_THEMES, defaultDesign, type DesignConfig, type DesignTheme, type DesignType } from "@/lib/designs";

export type SavedDesignTemplate = {
  id: string;
  name: string;
  theme: string;
};

export function DesignEditor({
  type,
  initialTheme,
  initialDesign,
  initialName,
  templateId,
  templates,
  saved,
}: {
  type: DesignType;
  initialTheme: DesignTheme;
  initialDesign: DesignConfig;
  initialName: string;
  templateId: string;
  templates: SavedDesignTemplate[];
  saved: boolean;
}) {
  const [theme, setTheme] = useState<DesignTheme>(initialTheme);
  const [design, setDesign] = useState(initialDesign);
  const [name, setName] = useState(initialName);
  const [exportMessage, setExportMessage] = useState("");
  const [exporting, setExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  function update<K extends keyof DesignConfig>(key: K, value: DesignConfig[K]) {
    setDesign((current) => ({ ...current, [key]: value }));
  }

  function chooseTheme(value: string) {
    const selected = DESIGN_THEMES.find((item) => item.id === value);
    if (!selected) return;
    setTheme(selected.id);
    setDesign(defaultDesign(type, selected.id));
    setName(selected.name);
  }

  async function exportAs(format: "png" | "jpg" | "pdf") {
    const node = previewRef.current;
    if (!node) return;
    setExporting(true);
    setExportMessage("");
    try {
      const options = { pixelRatio: 3, cacheBust: true, backgroundColor: design.backgroundColor };
      const image = format === "jpg" ? await toJpeg(node, { ...options, quality: 0.96 }) : await toPng(node, options);
      if (format === "pdf") {
        const pdf = new jsPDF("portrait", "mm", "a4");
        const width = pdf.internal.pageSize.getWidth();
        const height = pdf.internal.pageSize.getHeight();
        const imageHeight = (node.scrollHeight / node.scrollWidth) * width;
        const scale = Math.min(1, height / imageHeight);
        const drawnWidth = width * scale;
        const drawnHeight = imageHeight * scale;
        pdf.addImage(image, "PNG", (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
        pdf.save(`${name.trim().replace(/[^a-z0-9]+/gi, "-").toLowerCase() || type}-design.pdf`);
      } else {
        const link = document.createElement("a");
        link.download = `${name.trim().replace(/[^a-z0-9]+/gi, "-").toLowerCase() || type}-design.${format}`;
        link.href = image;
        link.click();
      }
      setExportMessage(`${format.toUpperCase()} export ready.`);
    } catch (error) {
      console.error("Design export failed:", error instanceof Error ? error.message : "Unknown error");
      setExportMessage("Export failed. Check image URLs and try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Design studio</p>
          <h1 className="display-sm mt-2 text-3xl">Editable {type === "quote" ? "quotation" : type === "certificate" ? "certificate" : "email campaign"} themes</h1>
          <p className="mt-1.5 max-w-2xl text-xs text-muted">Customize the design, preview it live, save it for reuse, or export a high-resolution copy.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={exporting} onClick={() => void exportAs("png")} className="btn btn-outline btn-sm">PNG</button>
          <button type="button" disabled={exporting} onClick={() => void exportAs("jpg")} className="btn btn-outline btn-sm">JPG</button>
          <button type="button" disabled={exporting} onClick={() => void exportAs("pdf")} className="btn btn-primary btn-sm">Download PDF</button>
        </div>
      </div>

      {saved ? <p className="rounded-xl border border-success/40 bg-success/10 px-4 py-2.5 text-xs text-success">Design template saved.</p> : null}
      {exportMessage ? <p role="status" className="text-xs text-muted">{exportMessage}</p> : null}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(320px,0.8fr)_minmax(480px,1.2fr)]">
        <form action={saveDesignTemplateAction} className="card space-y-4 p-5">
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="templateId" value={templateId} />
          <input type="hidden" name="theme" value={theme} />
          <input type="hidden" name="design" value={JSON.stringify(design)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="label">Reusable template name</span>
              <input name="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} className="input" />
            </label>
            <label className="sm:col-span-2">
              <span className="label">Theme collection</span>
              <select value={theme} onChange={(event) => chooseTheme(event.target.value)} className="select">
                {DESIGN_THEMES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label>
              <span className="label">Title</span>
              <input value={design.title} onChange={(event) => update("title", event.target.value)} className="input" maxLength={120} />
            </label>
            <label>
              <span className="label">Subtitle</span>
              <input value={design.subtitle} onChange={(event) => update("subtitle", event.target.value)} className="input" maxLength={200} />
            </label>
            <label className="sm:col-span-2">
              <span className="label">Body copy</span>
              <textarea value={design.body} onChange={(event) => update("body", event.target.value)} className="textarea" rows={3} maxLength={1200} />
            </label>
            <label>
              <span className="label">Footer</span>
              <input value={design.footer} onChange={(event) => update("footer", event.target.value)} className="input" maxLength={300} />
            </label>
            <label>
              <span className="label">Button / call to action</span>
              <input value={design.ctaLabel} onChange={(event) => update("ctaLabel", event.target.value)} className="input" maxLength={80} />
            </label>
            <label>
              <span className="label">Font</span>
              <select value={design.fontFamily} onChange={(event) => update("fontFamily", event.target.value as DesignConfig["fontFamily"])} className="select">
                {["Arial", "Georgia", "Trebuchet MS", "Times New Roman"].map((font) => <option key={font} value={font}>{font}</option>)}
              </select>
            </label>
            <label>
              <span className="label">Layout</span>
              <select value={design.layout} onChange={(event) => update("layout", event.target.value as DesignConfig["layout"])} className="select">
                <option value="centered">Centered</option><option value="split">Modern split</option><option value="framed">Framed</option>
              </select>
            </label>
            <label>
              <span className="label">Border style</span>
              <select value={design.borderStyle} onChange={(event) => update("borderStyle", event.target.value as DesignConfig["borderStyle"])} className="select">
                <option value="solid">Solid</option><option value="double">Double</option><option value="dashed">Dashed</option>
              </select>
            </label>
            {([
              ["backgroundColor", "Background"],
              ["textColor", "Text"],
              ["accentColor", "Accent"],
              ["borderColor", "Border"],
            ] as const).map(([field, label]) => (
              <label key={field}>
                <span className="label">{label} colour</span>
                <input type="color" value={design[field]} onChange={(event) => update(field, event.target.value)} className="h-10 w-full cursor-pointer rounded-lg border border-line bg-surface p-1" />
              </label>
            ))}
            <div className="sm:col-span-2">
              <ImageField key={`logo-${design.logoUrl}`} name="logoUrl" label="Logo" defaultValue={design.logoUrl} onValueChange={(value) => update("logoUrl", value)} />
            </div>
            <div className="sm:col-span-2">
              <ImageField key={`background-${design.backgroundImage}`} name="backgroundImage" label="Background image" defaultValue={design.backgroundImage} onValueChange={(value) => update("backgroundImage", value)} />
            </div>
            {templates.length ? (
              <label className="sm:col-span-2">
                <span className="label">Load a saved template</span>
                <select value="" onChange={(event) => {
                  if (event.target.value) router.push(`/control-room/designs?type=${type}&template=${encodeURIComponent(event.target.value)}`);
                }} className="select">
                  <option value="">Choose a saved {type} template</option>
                  {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
                </select>
              </label>
            ) : null}
          </div>
          <div className="border-t border-line pt-4">
            <button type="submit" className="btn btn-primary btn-sm">Save reusable template</button>
          </div>
        </form>

        <section className="card overflow-hidden p-3 md:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg">Live preview</h2>
            <span className="badge badge-info">{DESIGN_THEMES.find((item) => item.id === theme)?.name}</span>
          </div>
          <div className="max-h-[78vh] overflow-auto rounded-xl bg-surface-2 p-2 md:p-4">
            <div ref={previewRef} className="mx-auto max-w-[640px] shadow-xl">
              <DesignPreview design={design} type={type} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
