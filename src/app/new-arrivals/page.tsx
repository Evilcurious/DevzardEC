import { ProductGrid } from "@/components/ProductCard";
import { PageHero } from "@/components/PageHero";
import { getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Latest Collections" };

export default async function NewArrivalsPage() {
  const products = (await getProducts()).filter((p) => p.isNew);
  return (
    <>
      <PageHero title="Latest Collections" />
      <ProductGrid title="Select Your Favourite" products={products} />
    </>
  );
}
