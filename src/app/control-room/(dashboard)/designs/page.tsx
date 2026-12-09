import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { designTemplates } from "@/db/schema";
import { DesignEditor } from "@/components/admin/design-editor";
import { DESIGN_THEMES, defaultDesign, designConfigSchema, isDesignTheme, isDesignType, type DesignType } from "@/lib/designs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

const TYPES: { id: DesignType; label: string }[] = [
  { id: "quote", label: "Quotations" },
  { id: "certificate", label: "Certificates" },
  { id: "campaign", label: "Email campaigns" },
];

export default async function DesignStudioPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; theme?: string; template?: string; saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const typeValue = params.type ?? "";
  const type: DesignType = isDesignType(typeValue) ? typeValue : "quote";
  const templates = await db
    .select({ id: designTemplates.id, name: designTemplates.name, theme: designTemplates.theme, design: designTemplates.design })
    .from(designTemplates)
    .where(eq(designTemplates.type, type))
    .orderBy(asc(designTemplates.name));
  const selected = templates.find((template) => template.id === params.template);
  const selectedTheme = selected?.theme ?? params.theme ?? "modern-corporate";
  const theme = isDesignTheme(selectedTheme) ? selectedTheme : "modern-corporate";
  const storedDesign = selected ? designConfigSchema.safeParse(selected.design) : null;
  const initialDesign = storedDesign?.success ? storedDesign.data : defaultDesign(type, theme);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {TYPES.map((item) => (
          <Link
            key={item.id}
            href={`/control-room/designs?type=${item.id}`}
            className={`chip ${type === item.id ? "chip-active" : ""}`}
          >
            {item.label}
          </Link>
        ))}
      </div>
      {params.error ? <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">{params.error}</p> : null}
      <DesignEditor
        type={type}
        initialTheme={theme}
        initialDesign={initialDesign}
        initialName={selected?.name ?? DESIGN_THEMES.find((item) => item.id === theme)?.name ?? "New template"}
        templateId={selected?.id ?? ""}
        templates={templates.map(({ id, name, theme: itemTheme }) => ({ id, name, theme: itemTheme }))}
        saved={params.saved === "1"}
      />
    </div>
  );
}
