import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { ADMIN_RESOURCES } from "@/lib/admin-config";
import { getCustomerReplies, getEditValues, getFormOptions, listResourceRows, type AdminRow } from "@/lib/admin-queries";
import { ResourceForm } from "@/components/admin/resource-form";
import { CustomerReplyPanel } from "@/components/admin/customer-reply-panel";
import { DeleteButton } from "@/components/admin/fields";
import { deleteResourceAction } from "@/app/control-room/actions";
import { formatDate, ORDER_STATUS_LABELS } from "@/lib/utils";
import { formatMoney, type MoneyConfig } from "@/lib/money";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

type PageProps = {
  params: Promise<{ resource: string }>;
  searchParams: Promise<{ q?: string; edit?: string; new?: string; saved?: string; deleted?: string; error?: string; replied?: string }>;
};

export default async function AdminResourcePage({ params, searchParams }: PageProps) {
  const { resource } = await params;
  const config = ADMIN_RESOURCES[resource];
  if (!config) notFound();

  const { q = "", edit, new: isNew, saved, deleted, error, replied } = await searchParams;
  const [rows, options, editValues, settings, replies] = await Promise.all([
    listResourceRows(resource, q),
    getFormOptions(),
    edit ? getEditValues(resource, edit) : Promise.resolve(null),
    getSettings(),
    edit && (resource === "messages" || resource === "service-requests")
      ? getCustomerReplies(resource, edit)
      : Promise.resolve([]),
  ]);

  const showForm = Boolean(isNew || edit);
  const values = editValues ?? { isPublished: "on", isActive: "on", rating: "5", stock: "0", price: "0" };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Manage</p>
          <h1 className="display-sm mt-2 text-3xl md:text-4xl">{config.label}</h1>
          <p className="mt-1.5 max-w-xl text-xs text-muted">{config.description}</p>
        </div>
        {config.canCreate ? (
          <Link href={`/control-room/${resource}?new=1`} className="btn btn-primary btn-sm">
            <Plus className="h-3.5 w-3.5" /> New {config.singular.toLowerCase()}
          </Link>
        ) : null}
      </div>

      {saved ? <p className="rounded-xl border border-success/40 bg-success/10 px-4 py-2.5 text-xs text-success">Changes saved and published.</p> : null}
      {deleted ? <p className="rounded-xl border border-warning/40 bg-warning/10 px-4 py-2.5 text-xs text-warning">Record deleted.</p> : null}
      {error ? <p className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">{error}</p> : null}

      <form action={`/control-room/${resource}`} className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder={`Search ${config.label.toLowerCase()}…`} className="input w-full pl-9 sm:w-72" />
        </div>
        <button type="submit" className="btn btn-outline btn-sm">Search</button>
        {q ? <Link href={`/control-room/${resource}`} className="text-[11px] text-muted hover:text-ink">Clear</Link> : null}
        <span className="ml-auto text-[11px] text-muted">{rows.length} record{rows.length === 1 ? "" : "s"}</span>
      </form>

      {showForm ? <ResourceForm resource={config} values={values} options={options} /> : null}
      {edit && editValues && (resource === "messages" || resource === "service-requests") ? (
        <CustomerReplyPanel
          resource={resource}
          id={edit}
          email={editValues.email ?? ""}
          name={editValues.name ?? ""}
          replies={replies}
          sent={replied === "1"}
        />
      ) : null}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2/60 text-[10px] uppercase tracking-[0.12em] text-muted">
              <tr>
                {config.columns.map((column) => (
                  <th key={column.name} className="whitespace-nowrap px-3 py-2.5">{column.label}</th>
                ))}
                <th className="px-3 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row: AdminRow) => (
                <tr key={String(row.id)} className="align-middle hover:bg-surface-2/30">
                  {config.columns.map((column) => {
                    const value = row[column.name];
                    return (
                      <td key={column.name} className="max-w-[260px] px-3 py-2.5">
                        {renderCell(column.type, value, settings.brand)}
                      </td>
                    );
                  })}
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-end gap-2">
                      {resource === "messages" || resource === "service-requests" ? (
                        <Link
                          href={`/control-room/quotes/new?sourceType=${resource}&sourceId=${String(row.id)}`}
                          className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
                        >
                          Quote
                        </Link>
                      ) : null}
                      <Link
                        href={`/control-room/${resource}?edit=${String(row.id)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                        className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
                      >
                        Edit
                      </Link>
                      {config.canDelete ? (
                        <DeleteButton
                          action={deleteResourceAction}
                          resource={resource}
                          id={String(row.id)}
                          confirmText={`Delete this ${config.singular.toLowerCase()} permanently? This cannot be undone.`}
                          label=""
                        />
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {!rows.length ? (
                <tr>
                  <td colSpan={config.columns.length + 1} className="px-4 py-12 text-center text-muted">
                    Nothing here yet. {config.canCreate ? "Use the button above to add your first record." : ""}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {config.canDelete ? (
        <p className="text-[11px] text-muted">
          Deletion is permanent. Associated images are removed automatically; order history keeps its price snapshot even if a product is deleted.
        </p>
      ) : null}
    </div>
  );
}

function renderCell(type: string | undefined, value: unknown, money: Partial<MoneyConfig>) {
  if (value === null || value === undefined || value === "") return <span className="text-muted">·</span>;
  if (type === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={String(value)} alt="" className="h-9 w-12 rounded-md border border-line object-cover" />
    );
  }
  if (type === "money") return <span>{formatMoney(Number(value), money)}</span>;
  if (type === "bool") return <span className={`badge ${value ? "badge-success" : "badge-neutral"}`}>{value ? "Yes" : "No"}</span>;
  if (type === "date") return <span className="text-muted">{formatDate(value as string)}</span>;
  if (type === "badge") return <span className="badge badge-info">{ORDER_STATUS_LABELS[String(value)] ?? String(value)}</span>;
  return <span className="line-clamp-2">{String(value)}</span>;
}
