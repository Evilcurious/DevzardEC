"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import type { Collection, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

const SORTS = {
  latest: "Latest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name: A to Z",
};

type Sort = keyof typeof SORTS;

const compare: Record<Sort, (a: Product, b: Product) => number> = {
  latest: () => 0,
  "price-asc": (a, b) => a.pricePkr - b.pricePkr,
  "price-desc": (a, b) => b.pricePkr - a.pricePkr,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function ShopBrowser({ products, collections }: { products: Product[]; collections: Collection[] }) {
  const [sort, setSort] = useState<Sort>("latest");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const visible = products
    .filter((p) => p.pricePkr >= Number(min || 0) && p.pricePkr <= Number(max || Infinity))
    .sort(compare[sort]);
  const label = "mb-3 block text-[11px] font-bold uppercase tracking-[0.22em] text-bronze";
  const hasFilters = sort !== "latest" || min !== "" || max !== "";
  const resetFilters = () => {
    setSort("latest");
    setMin("");
    setMax("");
  };

  return (
    <section className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 md:px-8 lg:grid-cols-[24%_1fr] lg:py-16">
      <aside className="grid h-fit gap-8 border border-edge bg-cream p-5 sm:grid-cols-2 md:p-6 lg:sticky lg:top-24 lg:block lg:space-y-9">
        <div>
          <label htmlFor="sort" className={label}>
            Sort by
          </label>
          <div className="relative">
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="entry appearance-none pr-11"
            >
              {Object.entries(SORTS).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
            />
          </div>
          <div className="mt-3 flex items-baseline justify-between gap-3">
            <span className="text-xs uppercase tracking-[0.18em] text-stone">Showing</span>
            <span className="text-sm font-bold">
              {visible.length} {visible.length === 1 ? "product" : "products"}
            </span>
          </div>
        </div>
        <fieldset>
          <legend className={label}>Price (PKR)</legend>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={0}
              inputMode="numeric"
              aria-label="Minimum price"
              placeholder="Min"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              className="entry min-w-0 text-center [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:[-webkit-appearance:none] [&::-webkit-outer-spin-button]:[-webkit-appearance:none]"
            />
            <span className="text-stone">to</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              aria-label="Maximum price"
              placeholder="Max"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              className="entry min-w-0 text-center [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:[-webkit-appearance:none] [&::-webkit-outer-spin-button]:[-webkit-appearance:none]"
            />
          </div>
        </fieldset>
        <nav aria-label="Categories" className="sm:col-span-2">
          <p className={label}>Categories</p>
          <ul>
            {collections.map((c) => (
              <li key={c.slug} className="border-b border-edge/70 last:border-b-0">
                <Link
                  href={`/collections/${c.slug}`}
                  className="group flex items-center justify-between py-2.5 text-[#444444] transition-colors hover:text-bronze"
                >
                  <span>{c.name}</span>
                  <span className="rounded-full border border-edge bg-white px-2 py-0.5 text-xs font-bold text-stone transition-colors group-hover:border-gold group-hover:text-bronze">
                    {products.filter((p) => p.collectionSlug === c.slug).length}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {hasFilters ? (
          <button type="button" onClick={resetFilters} className="pill pill-line w-full sm:col-span-2 lg:w-full">
            Reset filters
          </button>
        ) : null}
      </aside>

      <div>
        <div className="mb-8">
          <h2 className="heading">Select Your Favourite</h2>
          <div aria-hidden className="mt-3 h-0.5 w-10 bg-gold" />
        </div>
        {visible.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3 lg:gap-5">
            {visible.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        ) : (
          <div>
            <p className="text-stone">No products match this price range.</p>
            <button
              type="button"
              className="pill pill-line mt-5"
              onClick={resetFilters}
            >
              Clear price filter
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
