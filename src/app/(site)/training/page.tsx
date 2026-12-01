import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, GraduationCap, Layers, MapPin, Signal, Users } from "lucide-react";
import { PageHero } from "@/components/site/ui";
import { TrainingForm } from "@/components/site/training-form";
import { getTrainingCourses } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { formatMoney } from "@/lib/money";
import { formatDate, whatsappLink } from "@/lib/utils";
import { WhatsAppGlyph } from "@/components/brand/social-icons";
import { CtaButton } from "@/components/ui/cta-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "IT training & online studies",
  description:
    "Join DanielsMrP technology classes: online, physical and hybrid training in networking, CCTV, web development, graphics design and IT support. Registration is open for the next intake.",
};

const MODE_LABEL: Record<string, string> = {
  online: "Online",
  physical: "On site",
  hybrid: "Hybrid",
  self_paced: "Self paced",
};

export default async function TrainingPage() {
  const [courses, settings] = await Promise.all([getTrainingCourses(), getSettings()]);
  const open = courses.filter((course) => course.isRegistrationOpen);
  const closed = courses.filter((course) => !course.isRegistrationOpen);

  return (
    <>
      <PageHero
        eyebrow="Training & online studies"
        title={<>Practical skills, taught by people who <span className="serif-accent text-brand-red">do the work</span>.</>}
        intro="Networking, CCTV, web development, graphics design and IT support. Join a scheduled intake online or on site, or ask for a self paced option for your team."
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge badge-info">{open.length} intake{open.length === 1 ? "" : "s"} open</span>
            <a
              href={whatsappLink(settings.brand.whatsapp, `Hello ${settings.brand.name}, I would like details about your training classes.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm"
            >
              <WhatsAppGlyph className="h-4 w-4 text-[#25D366]" /> Ask about classes
            </a>
          </div>
        }
      />

      <section className="shell grid gap-10 py-12 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <div className="space-y-5">
          {open.length ? (
            open.map((course) => (
              <article key={course.id} className="card overflow-hidden">
                <div className="grid gap-5 p-5 sm:grid-cols-[180px_1fr]">
                  <div className="overflow-hidden edge-half border border-line bg-surface-2">
                    {course.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={course.imageUrl} alt={course.title} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full min-h-32 place-items-center text-[10px] uppercase tracking-widest text-muted">Training</div>
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="badge badge-success">Registration open</span>
                      <span className="badge">{MODE_LABEL[course.mode] ?? course.mode}</span>
                      <span className="badge">{course.level}</span>
                    </div>
                    <h2 className="mt-2 font-display text-xl tracking-tight md:text-2xl">{course.title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{course.summary}</p>
                    <dl className="mt-3 grid gap-1.5 text-[11px] text-muted sm:grid-cols-2">
                      <div className="flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5 text-brand-cyan" /> Starts {formatDate(course.startsOn)}</div>
                      <div className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5 text-brand-cyan" /> {course.duration || "Schedule on request"}</div>
                      <div className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-brand-cyan" /> {course.seats > 0 ? `${course.seats} seats` : "Seats by arrangement"}</div>
                      <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-brand-cyan" /> {MODE_LABEL[course.mode] ?? course.mode}</div>
                    </dl>
                    {course.highlights.length ? (
                      <ul className="mt-3 grid gap-1 sm:grid-cols-2">
                        {course.highlights.slice(0, 6).map((highlight) => (
                          <li key={highlight} className="flex items-start gap-1.5 text-[11.5px] text-ink/85">
                            <Signal className="mt-0.5 h-3 w-3 shrink-0 text-brand-green" /> {highlight}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span className="font-display text-base text-ink">
                        {course.fee > 0 ? formatMoney(course.fee, settings.brand) : "Fee on request"}
                      </span>
                      <Link href="#register" className="cta-red cta-red--sm">Reserve a seat</Link>
                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="card p-10 text-center">
              <GraduationCap className="mx-auto h-8 w-8 text-brand-cyan" />
              <h2 className="mt-3 font-display text-xl">The next intake is being planned</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Send us your details and we will notify you first when registration opens. Corporate and one to one classes can
                start immediately.
              </p>
              <div className="mt-4 flex justify-center"><CtaButton href="#register">Get notified</CtaButton></div>
            </div>
          )}

          {closed.length ? (
            <div>
              <h2 className="eyebrow mt-8">Previously run</h2>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {closed.map((course) => (
                  <li key={course.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                    <span className="text-ink/85">{course.title}</span>
                    <span className="text-[11px] text-muted">{MODE_LABEL[course.mode] ?? course.mode} · {course.duration}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <aside id="register" className="scroll-mt-24 lg:sticky lg:top-24">
          <div className="card p-5 md:p-6">
            <p className="eyebrow">Registration</p>
            <h2 className="mt-2 font-display text-xl">Reserve your seat</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Classes are small so everyone gets lab time. Fill this in and we will confirm your place and payment details on
              WhatsApp.
            </p>
            <div className="mt-5">
              <TrainingForm courses={courses.map((course) => ({ id: course.id, title: course.title }))} />
            </div>
          </div>
          <div className="card mt-4 p-5">
            <p className="eyebrow">Related services</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link href="/services/graphics-design-branding" className="hover:text-brand-cyan">Graphics design & branding</Link></li>
              <li><Link href="/services/website-design-development" className="hover:text-brand-cyan">Website design & development</Link></li>
              <li><Link href="/services/networking-wifi-installation" className="hover:text-brand-cyan">Networking & WiFi</Link></li>
              <li><Link href="/services/cctv-security-camera-installation" className="hover:text-brand-cyan">CCTV & security</Link></li>
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}
