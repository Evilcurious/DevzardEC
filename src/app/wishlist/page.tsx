"use client";

import Link from "next/link";
import { useStore } from "@/context/store";
import { ProductCard } from "@/components/ProductCard";
import { PageHero } from "@/components/PageHero";

export default function WishlistPage() {
  const { wishlist, products } = useStore();
  const items = products.filter((p) => wishlist.includes(p.slug));

  return (
    <>
      <PageHero title="Wishlist" />
      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-stone">Your wishlist is empty.</p>
          <Link href="/shop" className="pill mt-6">
            Go to shop
          </Link>
        </div>
      ) : (
        <section className="mx-auto max-w-[1207px] px-4 py-12 md:px-8">
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
