/**
 * From Uiverse.io by TimTrayler - https://uiverse.io/TimTrayler/orange-bat-25
 * MIT License, Copyright (c) TimTrayler (Tim Trayler)
 *
 * Adapted to a server-rendered GET form so it performs a real search. The
 * interface colours are token-driven for dark/light mode; the decorative voice
 * glyph from the original is kept but marked as non interactive.
 */
import { cn } from "@/lib/utils";

export function SearchBar({
  action,
  name = "q",
  defaultValue = "",
  placeholder = "Search",
  hiddenFields = {},
  className,
  submitLabel = "Search",
}: {
  action: string;
  name?: string;
  defaultValue?: string;
  placeholder?: string;
  hiddenFields?: Record<string, string>;
  className?: string;
  submitLabel?: string;
}) {
  return (
    <form action={action} role="search" className={cn("uv-searchbar", className)}>
      {Object.entries(hiddenFields)
        .filter(([, value]) => value)
        .map(([key, value]) => (
          <input key={key} type="hidden" name={key} value={value} />
        ))}
      <div className="uv-searchbar__wrapper">
        <div className="uv-searchbar__left">
          <div className="uv-searchbar__icon-wrap">
            <span className="uv-searchbar__icon" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-full w-full">
                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
            </span>
          </div>
        </div>
        <div className="uv-searchbar__center">
          <div className="uv-searchbar__spacer" aria-hidden="true" />
          <input
            type="text"
            className="uv-searchbar__input"
            maxLength={2048}
            name={name}
            autoCapitalize="off"
            autoComplete="off"
            title={placeholder}
            role="combobox"
            placeholder={placeholder}
            defaultValue={defaultValue}
            aria-label={placeholder}
          />
        </div>
        <button type="submit" className="uv-searchbar__cta" aria-label={submitLabel} title={submitLabel}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.2 4.2" />
          </svg>
          <span className="hidden sm:inline">{submitLabel}</span>
        </button>
        {defaultValue ? (
          <a href={action} className="uv-searchbar__clear" aria-label="Clear search" title="Clear search">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </a>
        ) : null}
        <div className="uv-searchbar__right" aria-hidden="true">
          <svg className="uv-searchbar__voice" viewBox="0 0 24 24" focusable="false" aria-hidden="true">
            <path fill="#4285f4" d="m12 15c1.66 0 3-1.31 3-2.97v-7.02c0-1.66-1.34-3.01-3-3.01s-3 1.34-3 3.01v7.02c0 1.66 1.34 2.97 3 2.97z" />
            <path fill="#34a853" d="m11 18.08h2v3.92h-2z" />
            <path fill="#fbbc05" d="m7.05 16.87c-1.27-1.33-2.05-2.83-2.05-4.87h2c0 1.45 0.56 2.42 1.47 3.38v0.32l-1.15 1.18z" />
            <path fill="#ea4335" d="m12 16.93a4.97 5.25 0 0 1 -3.54 -1.55l-1.41 1.49c1.26 1.34 3.02 2.13 4.95 2.13 3.87 0 6.99-2.92 6.99-7h-1.99c0 2.92-2.24 4.93-5 4.93z" />
          </svg>
        </div>
      </div>
    </form>
  );
}
