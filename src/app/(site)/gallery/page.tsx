import type { Metadata } from "next";
import { PageHero } from "@/components/site/ui";
import { Stagger } from "@/components/motion";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Photo gallery · field work and installations",
  description:
    "Photographs from DanielsMrP installations: structured cabling, CCTV commissioning, server rooms, MikroTik configuration and workbench repairs.",
};

export default async function GalleryPage() {
  const settings = await getSettings();
  const { gallery } = settings;

  return (
    <>
      <PageHero eyebrow={gallery.eyebrow} title={gallery.title} intro={gallery.intro} />
      <section className="shell py-12">
        <Stagger className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4" selector="figure">
          {gallery.images.map((image, index) => (
            <figure key={`${image.url}-${index}`} className="group relative overflow-hidden edge-half border border-line bg-surface-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.caption || `Field work ${index + 1}`}
                loading="lazy"
                className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              {image.caption ? (
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-3 pt-8 text-[12px] font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  {image.caption}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </Stagger>
        {!gallery.images.length ? (
          <p className="card p-10 text-center text-sm text-muted">Photos are being added. Check back soon.</p>
        ) : null}
      </section>
    </>
  );
}
