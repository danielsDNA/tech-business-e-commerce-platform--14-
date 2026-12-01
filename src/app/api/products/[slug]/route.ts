import { getProductBySlug } from "@/lib/queries";
import { effectivePrice } from "@/lib/utils";

/** Returns server-verified pricing for a single product (used by Buy now). */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) {
    return Response.json({ ok: false, error: "Product not found" }, { status: 404 });
  }
  const { product } = data;
  return Response.json({
    ok: true,
    product: {
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: effectivePrice(product),
      imageUrl: product.imageUrl,
      sku: product.sku,
      stock: product.stock,
    },
  });
}
