import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/ui";
import { getTermsSections } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & conditions",
  description:
    "DanielsMrP Tech-Knowledge terms covering quotations, orders and payment, delivery and installation, warranty, returns and privacy.",
};

export default async function TermsPage() {
  const [sections, settings] = await Promise.all([getTermsSections(), getSettings()]);

  return (
    <>
      <PageHero
        eyebrow="Terms & conditions"
        title={<>Clear terms, written in <span className="serif-accent text-brand-red">plain language</span>.</>}
        intro={`How we quote, deliver, install and support work for ${settings.brand.fullName}. If anything here is unclear, ask us before you order.`}
        meta={<p className="text-xs text-muted">Last updated {formatDate(sections[0]?.updatedAt ?? new Date())}</p>}
      />

      <section className="shell grid gap-10 py-12 lg:grid-cols-[0.3fr_0.7fr] lg:items-start">
        <nav aria-label="Contents" className="card p-5 lg:sticky lg:top-24">
          <p className="eyebrow">Contents</p>
          <ol className="mt-3 space-y-1.5">
            {sections.map((section, index) => (
              <li key={section.id}>
                <a href={`#section-${index + 1}`} className="flex gap-2 text-[12.5px] text-muted transition-colors hover:text-brand-red">
                  <span className="w-4 shrink-0 text-right text-[10px] text-muted/70">{index + 1}</span>
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-8">
          {sections.map((section, index) => (
            <article key={section.id} id={`section-${index + 1}`} className="scroll-mt-24">
              <h2 className="flex items-baseline gap-3 font-display text-xl tracking-tight">
                <span className="font-display text-sm text-brand-red">{String(index + 1).padStart(2, "0")}</span>
                {section.title}
              </h2>
              <div className="prose-rich mt-3 text-sm">
                {section.body.split(/\n{2,}|\n/).filter(Boolean).map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
          {!sections.length ? (
            <p className="card p-8 text-center text-sm text-muted">Terms are being finalised. Please contact us for a copy.</p>
          ) : null}

          <div className="card p-6">
            <p className="font-display text-lg">Questions about these terms?</p>
            <p className="mt-2 text-sm text-muted">Write to us and we will clarify anything before you commit.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/contact" className="cta-red cta-red--sm">Contact us</Link>
              <a href={`mailto:${settings.brand.email}`} className="btn btn-outline btn-sm">{settings.brand.email}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
