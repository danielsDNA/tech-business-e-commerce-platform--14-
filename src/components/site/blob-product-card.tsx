/**
 * From Uiverse.io by dylanharriscameron - https://uiverse.io/dylanharriscameron/stupid-mole-90
 * MIT License, Copyright (c) dylanharriscameron (Dylan)
 *
 * Adapted into the store card: the animated blob and glass panel are preserved,
 * the fixed pixel size becomes fluid, and the catalogue content sits above the
 * glass layer. Colours come from design tokens so light mode stays readable.
 *
 * One card design is shared by the homepage, the store listing and related
 * products so the catalogue always looks the same.
 */
import Link from "next/link";
import { ArrowUpRight, Eye, Zap } from "lucide-react";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { discountPercent, effectivePrice } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/settings";
import type { ProductWithCategory } from "@/lib/queries";

const BLOBS = ["", "uv-card__blob--amber", "uv-card__blob--green", "uv-card__blob--red", "uv-card__blob--cyan"];

export async function BlobProductCard({ product, index = 0 }: { product: ProductWithCategory; index?: number }) {
  const settings = await getSettings();
  const money = settings.brand;
  const price = effectivePrice(product);
  const off = discountPercent(product);
  const inStock = product.stock > 0;
  const blobClass = BLOBS[index % BLOBS.length];

  const payload = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price,
    image: product.imageUrl,
    sku: product.sku,
    stock: product.stock,
  };

  return (
    <article className="uv-card group h-full">
      <span className={`uv-card__blob ${blobClass}`} aria-hidden="true" />
      <span className="uv-card__bg" aria-hidden="true" />
      <div className="uv-card__body">
        <Link href={`/shop/${product.slug}`} className="zoom-media relative block aspect-[4/3] overflow-hidden bg-surface-2">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center text-xs uppercase tracking-widest text-muted">No image</span>
          )}
          <span className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <span className={`pc-badge ${inStock ? "pc-badge--stock" : "pc-badge--out"}`}>
              <span className="pc-badge__dot" aria-hidden="true" />
              {inStock ? "In stock" : "Out of stock"}
            </span>
            {off > 0 ? <span className="pc-badge pc-badge--off">-{off}%</span> : null}
          </span>
        </Link>

        <div className="flex flex-1 flex-col p-4">
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted">{product.categoryName ?? "Technology"}</p>
          <h3 className="mt-1.5 font-display text-[15px] leading-snug tracking-tight">
            <Link href={`/shop/${product.slug}`} className="text-ink transition-colors hover:text-brand-lime">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{product.shortDescription}</p>

          <div className="mt-auto pt-4">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-display text-base font-semibold tracking-tight text-ink">{formatMoney(price, money)}</p>
                {off > 0 ? <p className="text-[11px] text-muted line-through">{formatMoney(product.price, money)}</p> : null}
              </div>
              <p className="text-[10px] text-muted">SKU {product.sku}</p>
            </div>

            <div className="mt-3 grid grid-cols-[1fr_1fr] gap-1.5">
              <AddToCartButton compact product={payload} label="Add to cart" />
              <Link
                href={`/checkout?buy=${product.slug}`}
                className={inStock ? "pc-action pc-action--buy" : "pc-action pc-action--disabled"}
                aria-disabled={!inStock}
                title={inStock ? `Buy ${product.name} now` : "Out of stock"}
              >
                <Zap className="h-3.5 w-3.5" /> Buy now
              </Link>
              <Link href={`/shop/${product.slug}`} className="pc-action pc-action--view col-span-2" aria-label={`View ${product.name}`}>
                <Eye className="h-3.5 w-3.5" /> View product
                <ArrowUpRight className="ml-auto h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Compact fallback used where a full card is too heavy. */
export function ProductCardSkeleton() {
  return (
    <div className="uv-card">
      <span className="uv-card__bg" aria-hidden="true" />
      <div className="uv-card__body p-4">
        <div className="sk-block aspect-[4/3] w-full" />
        <div className="mt-3 space-y-2">
          <div className="sk-line w-1/3" />
          <div className="sk-line w-4/5" />
          <div className="sk-line w-2/3" />
          <div className="sk-block mt-3 h-9 w-full" />
        </div>
      </div>
    </div>
  );
}

