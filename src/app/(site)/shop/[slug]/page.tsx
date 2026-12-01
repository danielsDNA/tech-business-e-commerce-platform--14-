import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { getProductBySlug } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { QuantityPicker } from "@/components/site/add-to-cart";
import { ProductCard } from "@/components/site/product-card";
import { discountPercent, effectivePrice, whatsappLink } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { WhatsAppGlyph } from "@/components/brand/social-icons";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) return { title: "Product not found" };
  return {
    title: `${data.product.name} · ${formatMoney(effectivePrice(data.product), (await getSettings()).brand)}`,
    description: data.product.shortDescription || data.product.description.slice(0, 155),
    openGraph: {
      title: data.product.name,
      description: data.product.shortDescription,
      images: data.product.imageUrl ? [{ url: data.product.imageUrl }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const [data, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);
  if (!data) notFound();

  const { product, images, related } = data;
  const price = effectivePrice(product);
  const off = discountPercent(product);
  const inStock = product.stock > 0;
  const gallery = [product.imageUrl, ...images.map((image) => image.url)].filter(Boolean).slice(0, 4);

  const cartPayload = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price,
    image: product.imageUrl,
    sku: product.sku,
    stock: product.stock,
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.description,
    sku: product.sku,
    image: gallery,
    brand: { "@type": "Brand", name: settings.brand.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "UGX",
      price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${settings.seo.siteUrl}/shop/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="shell py-8 md:py-12">
        <nav className="flex flex-wrap items-center gap-2 text-[11px] text-muted" aria-label="Breadcrumb">
          <Link href="/shop" className="inline-flex items-center gap-1.5 hover:text-ink"><ArrowLeft className="h-3.5 w-3.5" /> Store</Link>
          <span>/</span>
          <span>{product.categoryName ?? "Products"}</span>
          <span>/</span>
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="overflow-hidden edge-half-lg border border-line bg-surface-2">
              {gallery[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={gallery[0]} alt={product.name} className="aspect-square w-full object-cover" />
              ) : (
                <div className="grid aspect-square place-items-center text-xs uppercase tracking-widest text-muted">No image</div>
              )}
            </div>
            {gallery.length > 1 ? (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {gallery.slice(1).map((image, index) => (
                  <div key={`${image}-${index}`} className="overflow-hidden rounded-xl border border-line bg-surface-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt={`${product.name} view ${index + 2}`} loading="lazy" className="aspect-square w-full object-cover" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`badge ${inStock ? "badge-success" : "badge-danger"}`}>{inStock ? `${product.stock} in stock` : "Out of stock"}</span>
              <span className="badge">SKU {product.sku}</span>
              {product.categoryName ? <span className="badge badge-info">{product.categoryName}</span> : null}
            </div>
            <h1 className="display-sm mt-4 text-balance">{product.name}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">{product.shortDescription}</p>

            <div className="mt-6 flex flex-wrap items-end gap-3 border-y border-line py-5">
              <p className="font-display text-3xl tracking-tight">{formatMoney(price, settings.brand)}</p>
              {off > 0 ? (
                <>
                  <p className="text-sm text-muted line-through">{formatMoney(product.price, settings.brand)}</p>
                  <span className="badge badge-info">Save {off}%</span>
                </>
              ) : null}
            </div>

            <div className="mt-6">
              <QuantityPicker product={cartPayload} />
              <a
                href={whatsappLink(
                  settings.brand.whatsapp,
                  `Hello ${settings.brand.name}, I would like to order:\n\n• ${product.name} (SKU ${product.sku}) · ${formatMoney(price, settings.brand)}\n\nPlease confirm availability and delivery.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline mt-3 w-full"
              >
                <WhatsAppGlyph className="h-4 w-4 text-[#25D366]" /> Order via WhatsApp
              </a>
            </div>

            <ul className="mt-6 grid gap-3 text-xs text-muted">
              <li className="flex items-center gap-2.5"><Truck className="h-4 w-4 text-accent" /> Delivery {formatMoney(settings.brand.deliveryFee, settings.brand)} in Kampala · nationwide courier</li>
              <li className="flex items-center gap-2.5"><ShieldCheck className="h-4 w-4 text-accent" /> Genuine stock · warranty support · tested before dispatch</li>
              <li className="flex items-center gap-2.5"><PackageCheck className="h-4 w-4 text-accent" /> Free delivery above {formatMoney(settings.brand.freeDeliveryFrom, settings.brand)}</li>
            </ul>

            {product.features.length ? (
              <div className="mt-6 grid gap-2">
                {product.features.map((feature) => (
                  <p key={feature} className="flex items-start gap-2.5 text-sm text-ink/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {feature}
                  </p>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="card p-6 md:p-8">
            <h2 className="font-display text-xl">Product details</h2>
            <div className="prose-rich mt-3 text-sm">
              {(product.description || product.shortDescription).split(/\n{2,}/).map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="card h-fit p-6">
            <p className="eyebrow">Need advice?</p>
            <p className="mt-2 text-sm text-muted">Not sure this model suits your site? Send us your requirements and we will recommend the right specification.</p>
            <Link href="/contact" className="btn btn-outline btn-sm mt-4 w-full">Ask an engineer</Link>
          </div>
        </div>

        {related.length ? (
          <section className="mt-16">
            <h2 className="display-sm">Related equipment</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-3 xl:gap-5">
              {related.map((item, index) => (
                <ProductCard key={item.id} product={item} index={index} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
