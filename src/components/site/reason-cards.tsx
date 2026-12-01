import Link from "next/link";
import { ArrowRight, HeartHandshake, MonitorSmartphone, Users } from "lucide-react";

const ICONS = [HeartHandshake, Users, MonitorSmartphone];
const ACCENTS = ["var(--brand-blue)", "var(--brand-green)", "var(--brand-cyan)"];

export type ReasonCard = { title: string; body: string; href: string };

/** Why-choose-us cards in the bracket-corner style from the approved reference. */
export function ReasonCards({ cards }: { cards: ReasonCard[] }) {
  if (!cards.length) return null;
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card, index) => {
        const Icon = ICONS[index % ICONS.length];
        return (
          <article
            key={`${card.title}-${index}`}
            className="bracket-card group flex flex-col"
            style={{ ["--bracket-color" as string]: ACCENTS[index % ACCENTS.length] }}
          >
            <span className="bracket-card__icon">
              <Icon className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <h3 className="mt-5 font-display text-lg leading-snug tracking-tight text-ink">{card.title}</h3>
            <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">{card.body}</p>
            <Link
              href={card.href || "/contact"}
              className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-medium text-ink transition-colors hover:text-brand-cyan"
            >
              Read more
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </article>
        );
      })}
    </div>
  );
}
