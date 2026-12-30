import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { summary } from "@/lib/description";
import { getCatalog, getProductBySlug } from "@/lib/queries";
import { ProductDetail } from "@/components/ProductDetail";
import { ProductGrid } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  return product ? { title: product.name, description: summary(product.description) } : { title: "Not found" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const { products } = await getCatalog();
  const related = products
    .filter((p) => p.slug !== product.slug)
    .sort(
      (a, b) =>
        Number(b.collectionSlug === product.collectionSlug) - Number(a.collectionSlug === product.collectionSlug),
    )
    .slice(0, 4);

  return (
    <>
      <ProductDetail product={product} />
      {related.length > 0 ? <ProductGrid title="Related Products" products={related} /> : null}
    </>
  );
}
