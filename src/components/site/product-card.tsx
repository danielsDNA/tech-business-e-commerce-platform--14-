import { BlobProductCard } from "@/components/site/blob-product-card";
import type { ProductWithCategory } from "@/lib/queries";

/** Store card, based on the animated blob card design. */
export async function ProductCard({ product, index = 0 }: { product: ProductWithCategory; index?: number }) {
  return <BlobProductCard product={product} index={index} />;
}
