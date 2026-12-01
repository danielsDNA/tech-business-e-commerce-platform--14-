import type { Metadata } from "next";
import { PageHero } from "@/components/site/ui";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { getFaqs } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/utils";
import { WhatsAppGlyph } from "@/components/brand/social-icons";
import { CtaButton } from "@/components/ui/cta-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ · pricing, delivery, installation & training",
  description:
    "Answers about DanielsMrP pricing, quotations, delivery in Uganda, installation, warranties, training and how to place an order.",
};

export default async function FaqPage() {
  const [items, settings] = await Promise.all([getFaqs(), getSettings()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        eyebrow="FAQ"
        title={<>Straight answers, <span className="serif-accent text-brand-red">no runaround</span>.</>}
        intro="Pricing, delivery, installation, training and after sales. If your question is not here, the chat assistant and WhatsApp are both one tap away."
        meta={
          <a
            href={whatsappLink(settings.brand.whatsapp, `Hello ${settings.brand.name}, I have a question.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            <WhatsAppGlyph className="h-4 w-4 text-[#25D366]" /> WhatsApp instead
          </a>
        }
      />

      <section className="shell grid gap-10 py-12 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <FaqAccordion items={items.map((item) => ({ id: item.id, question: item.question, answer: item.answer, category: item.category }))} />
        <aside className="card p-6 lg:sticky lg:top-24">
          <p className="eyebrow">Still stuck?</p>
          <h2 className="mt-2 font-display text-xl">Ask a person</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Send your question with a few details about your site or order and we will reply with a clear answer.
          </p>
          <div className="mt-4 grid gap-2">
            <CtaButton href="/contact">Request a quotation</CtaButton>
            <a href={`mailto:${settings.brand.email}`} className="btn btn-outline btn-sm">{settings.brand.email}</a>
            <a href={`tel:${settings.brand.phone.replace(/\s/g, "")}`} className="btn btn-ghost btn-sm">{settings.brand.phone}</a>
          </div>
        </aside>
      </section>
    </>
  );
}
