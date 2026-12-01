import { ImageField } from "@/components/admin/fields";
import { saveResourceAction } from "@/app/control-room/actions";
import type { AdminField, AdminResource } from "@/lib/admin-config";

export function ResourceForm({
  resource,
  values,
  options,
}: {
  resource: AdminResource;
  values: Record<string, string>;
  options: Record<string, { value: string; label: string }[]>;
}) {
  return (
    <form action={saveResourceAction} className="card p-5">
      <input type="hidden" name="resource" value={resource.key} />
      <input type="hidden" name="id" value={values.id ?? ""} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg">
          {values.id ? `Edit ${resource.singular.toLowerCase()}` : `New ${resource.singular.toLowerCase()}`}
        </h2>
        <a href={`/control-room/${resource.key}`} className="text-[11px] text-muted hover:text-ink">Close form</a>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {resource.fields.map((field) => {
          const fieldOptions = field.name === "categoryId" || field.name === "serviceId"
            ? options[field.name] ?? field.options ?? []
            : field.options;
          return (
            <div key={field.name} className={field.full ? "md:col-span-2" : undefined}>
              <FieldInput field={field} value={values[field.name] ?? ""} options={fieldOptions} />
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <button type="submit" className="btn btn-primary btn-sm">Save changes</button>
        <p className="text-[11px] text-muted">Saved records appear on the public site immediately.</p>
      </div>
    </form>
  );
}

function FieldInput({
  field,
  value,
  options,
}: {
  field: AdminField;
  value: string;
  options?: { value: string; label: string }[];
}) {
  if (field.type === "checkbox") {
    return (
      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line px-3 py-3">
        <input type="checkbox" name={field.name} defaultChecked={value === "on" || value === "true"} className="accent-[var(--accent)]" />
        <span className="text-sm">{field.label}</span>
      </label>
    );
  }

  if (field.type === "image") {
    return <ImageField name={field.name} label={field.label} defaultValue={value} help={field.help} />;
  }

  if (field.type === "textarea" || field.type === "list") {
    return (
      <div>
        <label className="label" htmlFor={`field-${field.name}`}>{field.label}</label>
        <textarea
          id={`field-${field.name}`}
          name={field.name}
          defaultValue={value}
          className="textarea"
          rows={field.type === "list" ? 4 : 6}
          placeholder={field.placeholder}
        />
        {field.help ? <p className="mt-1 text-[11px] text-muted">{field.help}</p> : null}
      </div>
    );
  }

  if (field.type === "select") {
    return (
      <div>
        <label className="label" htmlFor={`field-${field.name}`}>{field.label}</label>
        <select id={`field-${field.name}`} name={field.name} defaultValue={value} className="select" required={field.required}>
          <option value="">· none ·</option>
          {(options ?? []).map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        {field.help ? <p className="mt-1 text-[11px] text-muted">{field.help}</p> : null}
      </div>
    );
  }

  return (
    <div>
      <label className="label" htmlFor={`field-${field.name}`}>{field.label}</label>
      <input
        id={`field-${field.name}`}
        name={field.name}
        type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
        defaultValue={value}
        required={field.required}
        placeholder={field.placeholder}
        className="input"
      />
      {field.help ? <p className="mt-1 text-[11px] text-muted">{field.help}</p> : null}
    </div>
  );
}
