"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "@/context/store";
import { discountPercent } from "@/lib/currency";
import { Price } from "./Price";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewSlug } = useStore();
  const [added, setAdded] = useState(false);
  const loved = isWishlisted(product.slug);
  const onSale = product.isSale || discountPercent(product.pricePkr, product.compareAtPkr);
  const [image, hoverImage] = product.images;

  function handleAdd() {
    addToCart({
      slug: product.slug,
      name: product.name,
      pricePkr: product.pricePkr,
      image,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article className="group flex flex-col border border-edge bg-white text-center shadow-[0_1px_3px_rgba(51,44,28,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-20px_rgba(51,44,28,0.4)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative overflow-hidden bg-cream">
        <Link href={`/products/${product.slug}`} className="block aspect-square">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={product.name} loading="lazy" className="img-zoom h-full w-full object-cover" />
          {hoverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={hoverImage}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          ) : null}
        </Link>
        {onSale ? (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-noir shadow-sm">
            Sale
          </span>
        ) : null}
        <div className="absolute right-2 top-2 flex flex-col gap-2">
          <button
            type="button"
            aria-label={`${loved ? "Remove from" : "Add to"} wishlist: ${product.name}`}
            aria-pressed={loved}
            onClick={() => toggleWishlist(product.slug)}
            className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-[0_2px_8px_rgba(51,44,28,0.2)] transition-colors hover:text-bronze"
          >
            <Heart className={`h-[18px] w-[18px] ${loved ? "fill-gold text-gold" : ""}`} />
          </button>
          <button
            type="button"
            aria-label={`Quick view: ${product.name}`}
            onClick={() => setQuickViewSlug(product.slug)}
            className="grid h-10 w-10 place-items-center rounded-full bg-white shadow-[0_2px_8px_rgba(51,44,28,0.2)] transition-opacity hover:text-bronze focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
          >
            <Eye className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center px-3 pb-5 pt-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-bronze">{product.category}</p>
        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 flex min-h-10 items-center justify-center text-base font-bold leading-snug hover:text-bronze md:min-h-[2.6rem] md:text-lg"
        >
          {product.name}
        </Link>
        <div className="mb-4 mt-2 [&>span]:justify-center">
          <Price pricePkr={product.pricePkr} compareAtPkr={product.compareAtPkr} />
        </div>
        <span aria-hidden className="mb-4 mt-auto h-px w-8 self-center bg-gold/70" />
        <button type="button" onClick={handleAdd} className="pill pill-cart px-5">
          {added ? "Added" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({
  title,
  products,
  href,
  className = "",
}: {
  title: string;
  products: Product[];
  href?: string;
  className?: string;
}) {
  return (
    <section className={`mx-auto max-w-[1207px] px-4 py-12 md:px-8 lg:py-16 ${className}`}>
      <div className="mb-9 flex items-center max-[359px]:flex-wrap justify-between gap-4">
        <div className="min-w-0">
          <h2 className="heading">{title}</h2>
          <div aria-hidden className="mt-3 h-0.5 w-10 bg-gold" />
        </div>
        {href ? (
          <Link href={href} className="pill shrink-0">
            Shop now
          </Link>
        ) : null}
      </div>
      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      ) : (
        <p className="text-stone">There is nothing here yet. Please check back soon.</p>
      )}
    </section>
  );
}
