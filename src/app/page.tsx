import {
  BestProducts,
  BrandStory,
  ExploreCollection,
  Hero,
  Testimonials,
  WhyChooseUs,
} from "@/components/HomeSections";
import { ProductGrid } from "@/components/ProductCard";
import { discountPercent } from "@/lib/currency";
import { getCatalog } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { products, collections, reviews } = await getCatalog();
  // With a small catalogue the four homepage grids would repeat the same
  // products; only show products that have not appeared higher up yet.
  // Sections come back on their own when new products are added.
  const seen = new Set<string>();
  const unseen = (list: typeof products) =>
    list.filter((prod) => {
      if (seen.has(prod.slug)) return false;
      seen.add(prod.slug);
      return true;
    });
  const latest = unseen(products.filter((p) => p.isNew).slice(0, 4));
  const loved = unseen(products.filter((p) => p.isBestSeller).slice(0, 4));
  const sale = products.filter((p) => p.isSale);
  const biggestDiscounts = [...sale].sort(
    (a, b) =>
      (discountPercent(b.pricePkr, b.compareAtPkr) ?? 0) - (discountPercent(a.pricePkr, a.compareAtPkr) ?? 0),
  );
  const discounts = unseen(biggestDiscounts.slice(0, 4));
  const saleFresh = unseen(sale.slice(0, 4));

  return (
    <>
      <Hero />
      <ExploreCollection collections={collections} />
      {latest.length > 0 ? <ProductGrid title="Latest Collections" products={latest} href="/new-arrivals" /> : null}
      {loved.length > 0 ? (
        <ProductGrid title="Our Most Loved Pieces" products={loved} href="/best-sellers" />
      ) : null}
      <BrandStory />
      {discounts.length > 0 ? (
        <ProductGrid title="Exclusive Price Privileges" products={discounts} href="/sale" />
      ) : null}
      {saleFresh.length > 0 ? <ProductGrid title="Sales Collection" products={saleFresh} href="/sale" /> : null}
      <WhyChooseUs />
      <BestProducts />
      <Testimonials reviews={reviews} />
    </>
  );
}
