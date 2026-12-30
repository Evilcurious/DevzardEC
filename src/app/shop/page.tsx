import { PageHero } from "@/components/PageHero";
import { ShopBrowser } from "@/components/ShopBrowser";
import { getCatalog } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shop" };

export default async function ShopPage() {
  const { products, collections } = await getCatalog();
  return (
    <>
      <PageHero title="Shop Now" />
      <ShopBrowser products={products} collections={collections} />
    </>
  );
}
