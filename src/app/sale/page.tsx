import { ProductGrid } from "@/components/ProductCard";
import { PageHero } from "@/components/PageHero";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sales Collection" };

export default async function SalePage() {
  const products = (await getProducts()).filter((p) => p.isSale);
  return (
    <>
      <PageHero title="Sales Collection" />
      <ProductGrid title="Select Your Favourite" products={products} />
    </>
  );
}
