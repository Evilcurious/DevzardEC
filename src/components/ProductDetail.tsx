"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShieldCheck, Truck, Undo2 } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "@/context/store";
import { discountPercent } from "@/lib/currency";
import { parseDescription, summary } from "@/lib/description";
import { SITE } from "@/lib/site";
import { Price } from "./Price";
import { Quantity } from "./Quantity";

export function ProductDetail({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, formatPrice } = useStore();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState<"description" | "reviews">("description");
  const loved = isWishlisted(product.slug);
  const onSale = product.isSale || discountPercent(product.pricePkr, product.compareAtPkr);

  function add() {
    addToCart(
      { slug: product.slug, name: product.name, pricePkr: product.pricePkr, image: product.images[0] },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <>
      <section className="mx-auto grid max-w-[1207px] gap-10 px-4 py-10 md:grid-cols-2 md:px-8 md:py-16 lg:gap-16">
        <div>
          <div className="relative bg-cream">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.images[active]} alt={product.name} className="aspect-square w-full object-cover" />
            {onSale ? (
              <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-1.5 text-sm font-bold">Sale</span>
            ) : null}
          </div>
          {product.images.length > 1 ? (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={active === i}
                  onClick={() => setActive(i)}
                  className="h-20 w-20 border-2 border-transparent bg-cream aria-pressed:border-noir"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <Link href={`/collections/${product.collectionSlug}`} className="text-stone hover:text-bronze">
            {product.category}
          </Link>
          <h1 className="mt-2 text-balance font-display text-3xl leading-tight md:text-5xl">{product.name}</h1>
          <div className="mt-5">
            <Price pricePkr={product.pricePkr} compareAtPkr={product.compareAtPkr} large />
          </div>
          <p className="mt-6 max-w-lg leading-relaxed text-stone">{summary(product.description)}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Quantity value={qty} onChange={(n) => setQty(Math.max(1, n))} />
            <button type="button" className="pill pill-cart min-w-[140px] flex-1" onClick={add}>
              {added ? "Added" : "Add to cart"}
            </button>
            <button
              type="button"
              aria-label={loved ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={loved}
              onClick={() => toggleWishlist(product.slug)}
              className="grid h-11 w-11 place-items-center rounded-full border border-[#c9c5bd] hover:border-noir"
            >
              <Heart className={`h-[18px] w-[18px] ${loved ? "fill-gold text-gold" : ""}`} />
            </button>
          </div>

          <ul className="mt-10 space-y-3 border-t border-edge pt-6 text-[15px] text-stone">
            <li className="flex items-center gap-3">
              <Truck aria-hidden className="h-5 w-5 text-gold" /> Free delivery above{" "}
              {formatPrice(SITE.freeDeliveryAbovePkr)}
            </li>
            <li className="flex items-center gap-3">
              <Undo2 aria-hidden className="h-5 w-5 text-gold" /> Request a return within 3 days of delivery
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck aria-hidden className="h-5 w-5 text-gold" /> Safe checkout
            </li>
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-[1207px] px-4 pb-8 md:px-8">
        <div role="tablist" aria-label="Product information" className="flex gap-8 border-b border-edge">
          {(["description", "reviews"] as const).map((name) => (
            <button
              key={name}
              id={`tab-${name}`}
              type="button"
              role="tab"
              aria-selected={tab === name}
              aria-controls={`panel-${name}`}
              onClick={() => setTab(name)}
              className="-mb-px border-b-2 border-transparent py-3 text-stone aria-selected:border-noir aria-selected:font-bold aria-selected:text-noir"
            >
              {name === "description" ? "Description" : "Reviews (0)"}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="max-w-3xl py-8 leading-relaxed">
          {tab === "reviews" ? (
            <p className="text-stone">There are no reviews yet.</p>
          ) : (
            parseDescription(product.description).map((block, i) => {
              if (block.type === "heading") {
                return (
                  <h2 key={i} className="mb-3 mt-7 text-lg font-bold">
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "list") {
                return (
                  <ul key={i} className="list-disc space-y-1.5 pl-5 text-stone">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                );
              }
              return (
                <p key={i} className="mb-4 text-stone">
                  {block.text}
                </p>
              );
            })
          )}
        </div>
      </section>
    </>
  );
}
