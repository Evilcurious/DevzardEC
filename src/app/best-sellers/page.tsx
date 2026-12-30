import { ProductGrid } from "@/components/ProductCard";
import { PageHero } from "@/components/PageHero";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Our Most Loved Pieces" };

export default async function BestSellersPage() {
  const products = (await getProducts()).filter((p) => p.isBestSeller);
  return (
    <>
      <PageHero title="Our Most Loved Pieces" />
      <ProductGrid title="Select Your Favourite" products={products} />
    </>
  );
}
