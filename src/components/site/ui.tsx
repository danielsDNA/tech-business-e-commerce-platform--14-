import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  intro,
  meta,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  meta?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="glow-orb -left-20 top-0 h-64 w-64 opacity-40" />
      <div className="shell relative pb-14 pt-16 md:pb-20 md:pt-24">
        <p className="eyebrow flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {eyebrow}
        </p>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <h1 className="display-sm max-w-3xl text-balance">{title}</h1>
          <div className="max-w-md">
            {intro ? <p className="text-sm leading-relaxed text-muted md:text-base">{intro}</p> : null}
            {meta ? <div className="mt-5">{meta}</div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  intro,
  action,
  className,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  action?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-5 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="display-sm mt-3 text-balance">{title}</h2>
        {intro ? <p className="mt-4 text-sm leading-relaxed text-muted">{intro}</p> : null}
      </div>
      {action ? (
        <Link href={action.href} className="btn btn-outline btn-sm self-start md:self-auto">
          {action.label}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
  icon,
}: {
  title: string;
  body: string;
  action?: { href: string; label: string };
  icon?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface-2 text-muted">
        {icon ?? "◎"}
      </span>
      <h3 className="font-display text-xl">{title}</h3>
      <p className="max-w-sm text-sm text-muted">{body}</p>
      {action ? (
        <Link href={action.href} className="btn btn-outline btn-sm mt-2">
          {action.label} <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow flex items-center gap-2">
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      {children}
    </p>
  );
}
