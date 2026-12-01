import { ChevronRight } from "lucide-react";

export type ValueItem = { title: string; body: string };

/**
 * Core values as alternating light/dark banners with a gold chevron, matching
 * the approved banner reference.
 */
export function ValueBanners({ values }: { values: ValueItem[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {values.map((value, index) => (
        <article
          key={`${value.title}-${index}`}
          className={`value-banner ${index % 2 === 1 ? "value-banner--dark" : ""}`}
        >
          <span className="value-banner__num">{String(index + 1).padStart(2, "0")}</span>
          <div className="min-w-0">
            <h3 className="value-banner__title">{value.title}</h3>
            <p className="value-banner__body">{value.body}</p>
          </div>
          <ChevronRight className="value-banner__chevron" strokeWidth={2.4} aria-hidden="true" />
        </article>
      ))}
    </div>
  );
}
