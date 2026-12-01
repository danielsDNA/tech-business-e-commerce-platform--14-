import Image from "next/image";
import {
  Boxes,
  Bug,
  Compass,
  Hammer,
  MessagesSquare,
  Rocket,
} from "lucide-react";
import { getSettings } from "@/lib/settings";

/** Icons match the six stages in the approved process reference. */
const ICONS = [MessagesSquare, Boxes, Compass, Hammer, Bug, Rocket];

/**
 * "How we work": dark hub with red arc segments on the left and red pill
 * stages hung off a curved connector on the right. Stages come from the
 * admin homepage settings so the owner can rename or reorder them.
 */
export async function ProcessRadial() {
  const settings = await getSettings();
  const steps = settings.home.processSteps.filter((step) => step.title).slice(0, 6);
  const { brand, hero } = settings;

  return (
    <div className="process-radial">
      <div className="process-hub">
        <span className="process-hub__ring" aria-hidden="true" />
        <span className="relative px-7">
          <span className="block text-[10px] uppercase tracking-[0.32em] text-white/60">our</span>
          <span className="mt-1 block font-display text-[13px] font-semibold uppercase tracking-[0.18em] text-white">
            {brand.name}
          </span>
          <span className="mt-1 block font-display text-3xl font-bold uppercase leading-none tracking-tight text-white">
            PROCESS
          </span>
          <span className="mx-auto mt-2 block h-px w-14 bg-white/35" />
          <span className="mt-2 block text-[9px] uppercase tracking-[0.26em] text-muted">{brand.tagline}</span>
        </span>
        {hero.portrait ? (
          <Image
            src={hero.portrait}
            alt=""
            width={64}
            height={64}
            className="pointer-events-none absolute -bottom-1 -right-1 hidden h-14 w-14 rounded-full border-2 border-brand-red object-cover sm:block"
          />
        ) : null}
      </div>

      <ol className="process-steps">
        {steps.map((step, index) => {
          const Icon = ICONS[index % ICONS.length];
          return (
            <li
              key={`${step.title}-${index}`}
              className="process-step"
              style={{ marginLeft: `${index % 2 === 0 ? 0 : 1.4}rem` }}
            >
              <span className="process-step__icon">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
              </span>
              <span className="min-w-0">
                <span className="process-step__text block">{step.title}</span>
                <span className="process-step__note block">{step.body}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
