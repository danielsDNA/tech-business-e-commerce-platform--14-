"use client";

import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";

export function ImageField({
  name,
  label,
  defaultValue = "",
  help,
  onValueChange,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  help?: string;
  onValueChange?: (value: string) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function upload(file: File) {
    setPending(true);
    setError(null);
    const body = new FormData();
    body.append("file", file);
    try {
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      setValue(data.url);
      onValueChange?.(data.url);
    } catch {
      setError("Upload failed. Paste an image URL instead.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <label className="label" htmlFor={`field-${name}`}>{label}</label>
      <div className="flex gap-2">
        <input
          id={`field-${name}`}
          name={name}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            onValueChange?.(event.target.value);
          }}
          className="input"
          placeholder="https://… or upload"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn btn-outline btn-sm shrink-0"
          aria-label="Upload image"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif,image/svg+xml"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = "";
          }}
        />
      </div>
      {value ? (
        <div className="mt-2 flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-14 w-20 rounded-lg border border-line object-cover" />
          <button type="button" onClick={() => { setValue(""); onValueChange?.(""); }} className="text-[11px] text-muted hover:text-danger">
            Remove
          </button>
        </div>
      ) : null}
      {help ? <p className="mt-1 text-[11px] text-muted">{help}</p> : null}
      {error ? <p className="mt-1 text-[11px] text-danger">{error}</p> : null}
    </div>
  );
}

export function DeleteButton({
  action,
  confirmText,
  resource,
  id,
  label = "Delete",
}: {
  action: (formData: FormData) => Promise<void>;
  confirmText: string;
  resource: string;
  id: string;
  label?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      <input type="hidden" name="resource" value={resource} />
      <input type="hidden" name="id" value={id} />
      <button type="submit" aria-label={label || "Delete record"} className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[11px] text-muted transition-colors hover:border-danger hover:text-danger">
        <Trash2 className="h-3 w-3" /> {label}
      </button>
    </form>
  );
}

export function ConfirmSubmit({ children, confirmText, className }: { children: React.ReactNode; confirmText: string; className?: string }) {
  return (
    <button
      type="submit"
      className={className ?? "btn btn-primary btn-sm"}
      onClick={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
