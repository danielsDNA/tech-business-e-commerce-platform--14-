import Link from "next/link";
import {
  Award,
  Briefcase,
  Code2,
  GraduationCap,
  Heart,
  Mail,
  MapPin,
  Network,
  Palette,
  Phone,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { BrandMark } from "@/components/brand/logo";
import type { SiteSettings } from "@/lib/settings";

const HOBBY_ICONS: Record<string, typeof Heart> = {
  training: GraduationCap,
  reading: Code2,
  tinkering: Wrench,
  community: Heart,
  design: Palette,
  network: Network,
};

const CHIP_COLORS = ["var(--brand-blue)", "var(--brand-amber)", "var(--brand-green)", "var(--brand-red)"];

/**
 * Personal infographic: portrait in the centre, labelled colour chips and
 * orbiting nodes for contact, skills, experience and hobbies. All copy comes
 * from the admin About settings.
 */
export function AboutInfographic({ settings }: { settings: SiteSettings }) {
  const { about, brand, social } = settings;
  const contactItems = [
    { Icon: Mail, value: brand.email, href: `mailto:${brand.email}` },
    { Icon: MapPin, value: brand.address, href: brand.mapUrl || undefined },
    { Icon: Phone, value: brand.phone, href: `tel:${brand.phone.replace(/\s/g, "")}` },
    { Icon: Network, value: brand.location, href: social.linkedin || undefined },
  ];
  const years = about.experience.length;

  return (
    <div className="info-hero p-5 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Home">
          <BrandMark className="h-9 w-9" />
          <span>
            <span className="block font-display text-sm font-semibold tracking-tight">{brand.name}</span>
            <span className="block text-[9px] uppercase tracking-[0.2em] text-muted">Personal profile</span>
          </span>
        </Link>
        <Link href="/contact" className="info-chip" style={{ background: "var(--brand-red)" }}>
          <span className="info-chip__icon"><span className="block h-1.5 w-1.5 rounded-full bg-white" /></span>
          Available for projects
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
        {/* left column */}
        <div className="space-y-4">
          {[
            { title: "Profile", Icon: ShieldCheck, body: about.intro },
            { title: "Education", Icon: GraduationCap, body: about.education.join(" · ") },
          ].map((item, index) => (
            <div key={item.title} className="space-y-2">
              <span className="info-chip" style={{ background: CHIP_COLORS[index % CHIP_COLORS.length] }}>
                <span className="info-chip__icon"><item.Icon className="h-3.5 w-3.5" /></span>
                {item.title}
              </span>
              <p className="pl-1 text-[11.5px] leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
          <div className="space-y-2">
            <span className="info-chip" style={{ background: "var(--brand-cyan)" }}>
              <span className="info-chip__icon"><Briefcase className="h-3.5 w-3.5" /></span>
              Experience
            </span>
            <ol id="experience" className="scroll-mt-24 space-y-2 border-l border-line pl-3">
              {about.experience.slice(0, 3).map((entry, index) => (
                <li key={entry.title} className="relative">
                  <span className="absolute -left-[17px] top-1.5 h-2 w-2 rounded-full bg-brand-red" />
                  <p className="text-[11.5px] font-medium text-ink">{entry.title}</p>
                  <p className="text-[10.5px] leading-relaxed text-muted">{entry.body}</p>
                  <p className="text-[10px] text-brand-amber">{2016 + index * 3}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* portrait */}
        <div className="relative mx-auto">
          <div className="absolute -inset-5 -z-10 rounded-full border border-dashed border-line-strong" />
          <span className="orbit-ring" aria-hidden="true" />
          <div className="info-portrait">
            {about.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={about.image} alt={brand.ownerName} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-xs text-muted">Add portrait</div>
            )}
          </div>
          <div className="mt-4 text-center">
            <p className="font-display text-lg font-semibold tracking-tight text-ink">{brand.ownerName}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted">{brand.ownerTitle}</p>
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <a href={`mailto:${brand.email}`} aria-label={`Email ${brand.email}`} className="info-node info-node--blue">
              <Mail className="h-4 w-4" />
            </a>
            <a href={`tel:${brand.phone.replace(/\s/g, "")}`} aria-label={`Call ${brand.phone}`} className="info-node info-node--red">
              <Phone className="h-4 w-4" />
            </a>
            <a href={brand.mapUrl || "/contact"} aria-label="Find us" className="info-node info-node--amber">
              <MapPin className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* right column */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Link href="/contact" className="info-chip w-fit transition-transform hover:-translate-y-0.5" style={{ background: "var(--brand-amber)" }}>
              <span className="info-chip__icon"><Mail className="h-3.5 w-3.5" /></span>
              Contact
            </Link>
            <ul className="space-y-1.5">
              {contactItems.map(({ Icon, value, href }) => (
                <li key={value} className="flex items-start gap-2 text-[11px] text-muted">
                  <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-cyan" />
                  {href ? (
                    <a href={href} className="info-list-link break-words" {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{value}</a>
                  ) : (
                    <span className="break-words">{value}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <Link href="/services" className="info-chip w-fit transition-transform hover:-translate-y-0.5" style={{ background: "var(--brand-blue)" }}>
              <span className="info-chip__icon"><Award className="h-3.5 w-3.5" /></span>
              Skills
            </Link>
            <ul className="space-y-2">
              {about.infoSkills.slice(0, 5).map((skill, index) => (
                <li key={skill.label}>
                  <div className="flex items-center justify-between text-[10.5px] text-muted">
                    <span>{skill.label}</span>
                    <span className="text-ink">{skill.value}%</span>
                  </div>
                  <div className="info-meter mt-1">
                    <span style={{ width: `${skill.value}%`, background: CHIP_COLORS[index % CHIP_COLORS.length] }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <Link href="/training" className="info-chip w-fit transition-transform hover:-translate-y-0.5" style={{ background: "var(--brand-green)" }}>
              <span className="info-chip__icon"><Heart className="h-3.5 w-3.5" /></span>
              Beyond work
            </Link>
            <div className="flex flex-wrap gap-2">
              {about.hobbies.slice(0, 4).map((hobby, index) => {
                const Icon = HOBBY_ICONS[hobby.icon] ?? Heart;
                return (
                  <span key={hobby.label} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[10.5px] text-muted">
                    <Icon className="h-3.5 w-3.5" style={{ color: CHIP_COLORS[index % CHIP_COLORS.length] }} />
                    {hobby.label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-7 border-t border-line pt-3 text-center text-[10px] uppercase tracking-[0.18em] text-muted">
        {years} roles · {about.capabilities.length} capabilities · {about.certifications.length} certifications
      </p>
    </div>
  );
}
