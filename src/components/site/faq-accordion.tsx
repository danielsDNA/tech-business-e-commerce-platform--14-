"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

export type FaqItem = { id: string; question: string; answer: string; category: string };

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((item) => item.category)))], [items]);
  const filtered = items.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || `${item.question} ${item.answer}`.toLowerCase().includes(term);
    return matchesCategory && matchesQuery;
  });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search questions"
            aria-label="Search frequently asked questions"
            className="input pl-9"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`chip ${category === item ? "chip-active" : ""}`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 divide-y divide-line border-y border-line">
        {filtered.map((item) => {
          const expanded = open === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : item.id)}
                aria-expanded={expanded}
                className="flex w-full items-start justify-between gap-4 py-4 text-left"
              >
                <span className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-[0.16em] text-muted">{item.category}</span>
                  <span className={`mt-1 block font-display text-base tracking-tight ${expanded ? "text-brand-red" : "text-ink"}`}>
                    {item.question}
                  </span>
                </span>
                <ChevronDown className={`mt-1 h-4 w-4 shrink-0 transition-transform duration-300 ${expanded ? "rotate-180 text-brand-red" : "text-muted"}`} />
              </button>
              <div className={`grid transition-all duration-300 ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                  <p className="whitespace-pre-line pb-5 pr-8 text-sm leading-relaxed text-muted">{item.answer}</p>
                </div>
              </div>
            </div>
          );
        })}
        {!filtered.length ? (
          <p className="py-12 text-center text-sm text-muted">No answer matches that search. Try another word, or ask the chat assistant.</p>
        ) : null}
      </div>
    </div>
  );
}
