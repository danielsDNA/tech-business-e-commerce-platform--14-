import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award, BadgeCheck, BookOpen, Briefcase, Compass, GraduationCap, Target } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { Counter, Reveal, Stagger } from "@/components/motion";
import { PageHero } from "@/components/site/ui";
import { CtaButton } from "@/components/ui/cta-button";
import { AboutInfographic } from "@/components/site/about-infographic";
import { ValueBanners } from "@/components/site/value-banners";
import { FrameButton } from "@/components/ui/frame-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About DanielsMrP Tech-Knowledge",
  description:
    "DanielsMrP Tech-Knowledge is a Ugandan technology studio and IT store: networking, security, software engineering and support with documented handover.",
};

export default async function AboutPage() {
  const settings = await getSettings();
  const { about, home, brand } = settings;

  return (
    <>
      <PageHero eyebrow={about.eyebrow} title={about.title} intro={about.intro} />

      <section className="shell py-10 md:py-14">
        <Reveal>
          <AboutInfographic settings={settings} />
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <Reveal>
            <p className="eyebrow">Our story</p>
            <div className="prose-rich mt-4 text-sm md:text-base">
              {about.story.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.06} className="grid gap-4">
            <div className="card p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface-2 text-brand-cyan"><Target className="h-4 w-4" /></span>
              <h2 className="mt-4 font-display text-lg">Mission</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{about.mission}</p>
            </div>
            <div className="card p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface-2 text-brand-cyan"><Compass className="h-4 w-4" /></span>
              <h2 className="mt-4 font-display text-lg">Vision</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{about.vision}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-line bg-surface/20 py-14 md:py-18">
        <div className="shell">
          <Reveal className="text-center">
            <p className="eyebrow">Core values</p>
            <h2 className="display-sm mx-auto mt-3 max-w-2xl text-balance">What we stand for on every site</h2>
          </Reveal>
          <Reveal delay={0.05} className="mt-9">
            <ValueBanners values={about.values} />
          </Reveal>
        </div>
      </section>

      <section id="credentials" className="scroll-mt-24 border-y border-line bg-surface/25 py-14">
        <div className="shell grid grid-cols-2 gap-8 md:grid-cols-4">
          {home.stats.map((stat) => (
            <Reveal key={stat.label}>
              <p className="font-display text-4xl tracking-tight md:text-5xl"><Counter value={stat.value} suffix={stat.suffix ?? ""} /></p>
              <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-muted">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="shell grid gap-6 py-14 lg:grid-cols-3">
        <Reveal className="card p-6">
          <p className="eyebrow flex items-center gap-1.5"><Briefcase className="h-3 w-3" /> Experience</p>
          <ul className="mt-4 space-y-4">
            {about.experience.map((entry) => (
              <li key={entry.title} className="border-l border-line pl-3">
                <p className="text-sm text-ink">{entry.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{entry.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="card p-6" delay={0.06}>
          <p className="eyebrow flex items-center gap-1.5"><GraduationCap className="h-3 w-3" /> Education</p>
          <ul className="mt-4 space-y-3">
            {about.education.map((entry) => (
              <li key={entry} className="flex items-start gap-2 text-xs leading-relaxed text-muted">
                <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-cyan" /> {entry}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="card p-6" delay={0.12}>
          <p className="eyebrow flex items-center gap-1.5"><Award className="h-3 w-3" /> Certifications & training</p>
          <ul className="mt-4 space-y-3">
            {about.certifications.map((entry) => (
              <li key={entry} className="flex items-start gap-2 text-xs leading-relaxed text-muted">
                <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" /> {entry}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="shell pb-20">
        <div className="card relative overflow-hidden p-8 md:p-12">
          <div className="glow-orb -right-10 top-0 h-56 w-56 opacity-60" />
          <div className="relative grid gap-6 md:grid-cols-[1.3fr_0.7fr] md:items-center">
            <div>
              <h2 className="display-sm text-balance">Ready to work with a team that documents everything?</h2>
              <p className="mt-3 max-w-xl text-sm text-muted">
                Book a consultation and receive a clear scope, transparent quotation and delivery plan.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <CtaButton href="/contact">Start a conversation</CtaButton>
              <FrameButton href="/portfolio" trailing={<ArrowUpRight className="h-3.5 w-3.5" />}>See our work</FrameButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
