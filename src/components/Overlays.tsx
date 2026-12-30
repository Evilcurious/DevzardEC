"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Search, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/store";
import { CURRENCY_LIST } from "@/lib/currency";
import { summary } from "@/lib/description";
import { NAV } from "@/lib/site";
import { Wordmark } from "./Logo";
import { FreeDeliveryHint } from "./FreeDeliveryHint";
import { Price } from "./Price";
import { Quantity } from "./Quantity";
import type { Product } from "@/lib/types";

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cart,
    updateQty,
    removeFromCart,
    cartCount,
    cartSubtotalPkr,
    formatPrice,
  } = useStore();

  return (
    <AnimatePresence>
      {cartOpen ? (
        <>
          <motion.button
            type="button"
            aria-label="Close cart"
            className="fixed inset-0 z-[70] bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            className="fixed right-0 top-0 z-[80] flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-edge px-6 py-5">
              <div>
                <p className="font-display text-2xl">Your Cart</p>
                <p className="text-sm text-stone">{cartCount === 1 ? "1 item" : `${cartCount} items`}</p>
              </div>
              <button type="button" onClick={() => setCartOpen(false)} aria-label="Close" className="-mr-3 grid h-11 w-11 place-items-center">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="mx-auto mb-4 h-8 w-8 text-stone" />
                  <p className="text-stone">Your cart is currently empty.</p>
                  <Link href="/shop" onClick={() => setCartOpen(false)} className="pill mt-6">
                    Return to shop
                  </Link>
                </div>
              ) : (
                <ul className="space-y-5">
                  {cart.map((item) => (
                    <li key={item.slug} className="flex gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.image} alt="" className="h-24 w-24 bg-cream object-cover" />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="font-medium text-noir"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 text-sm text-stone">{formatPrice(item.pricePkr)}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <Quantity value={item.quantity} onChange={(n) => updateQty(item.slug, n)} />
                          <button
                            type="button"
                            className="py-2 text-sm text-stone underline underline-offset-4"
                            onClick={() => removeFromCart(item.slug)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {cart.length > 0 ? (
              <div className="border-t border-edge px-6 py-5">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-stone">Subtotal</span>
                  <span className="font-medium text-noir">{formatPrice(cartSubtotalPkr)}</span>
                </div>
                <div className="mb-4">
                  <FreeDeliveryHint />
                </div>
                <Link href="/checkout" onClick={() => setCartOpen(false)} className="pill w-full">
                  Checkout
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="mt-4 block text-center underline underline-offset-4"
                >
                  View cart
                </Link>
              </div>
            ) : null}
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export function SearchModal() {
  const { searchOpen, setSearchOpen, products, collections } = useStore();
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!searchOpen) setQ("");
  }, [searchOpen]);

  const matches = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return { products: products.slice(0, 6), collections: collections.slice(0, 4) };
    return {
      products: products.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query),
      ),
      collections: collections.filter(
        (c) => c.name.toLowerCase().includes(query) || c.description.toLowerCase().includes(query),
      ),
    };
  }, [q, products, collections]);

  return (
    <AnimatePresence>
      {searchOpen ? (
        <>
          <motion.button
            type="button"
            aria-label="Close"
            className="fixed inset-0 z-[70] bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
          />
          <motion.div
            className="fixed inset-x-0 top-0 z-[80] bg-white shadow-xl"
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mx-auto max-w-4xl px-4 py-8 md:px-8">
              <div className="flex items-center gap-3 border-b border-edge pb-3">
                <Search className="h-5 w-5 text-stone" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search products"
                  aria-label="Search products"
                  className="w-full bg-transparent py-2 text-lg outline-none placeholder:text-stone"
                />
                <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="-mr-3 grid h-11 w-11 place-items-center">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6 grid gap-8 md:grid-cols-3">
                <div>
                  <p className="mb-3 font-bold">Categories</p>
                  <ul className="space-y-2">
                    {matches.collections.map((c) => (
                      <li key={c.slug}>
                        <Link
                          href={`/collections/${c.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="text-noir hover:text-bronze"
                        >
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="md:col-span-2">
                  <p className="mb-3 font-bold">Products</p>
                  {matches.products.length === 0 ? (
                    <p className="text-sm text-stone">No products match your search.</p>
                  ) : (
                    <ul className="space-y-3">
                      {matches.products.slice(0, 6).map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={`/products/${p.slug}`}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-3 hover:bg-cream"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.images[0]} alt="" className="h-16 w-16 bg-cream object-cover" />
                            <span>
                              <span className="block text-noir">{p.name}</span>
                              <span className="text-xs text-stone">{p.category}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export function QuickViewModal() {
  const { quickViewSlug, setQuickViewSlug, products, addToCart, toggleWishlist, isWishlisted } =
    useStore();
  const product = products.find((p) => p.slug === quickViewSlug) ?? null;
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [img, setImg] = useState(0);

  useEffect(() => {
    setQty(1);
    setAdded(false);
    setImg(0);
  }, [quickViewSlug]);

  if (!product) return null;

  function add(p: Product) {
    addToCart(
      { slug: p.slug, name: p.name, pricePkr: p.pricePkr, image: p.images[0] },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <AnimatePresence>
      {quickViewSlug ? (
        <>
          <motion.button
            type="button"
            aria-label="Close"
            className="fixed inset-0 z-[70] bg-black/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewSlug(null)}
          />
          <motion.div
            className="pointer-events-none fixed inset-0 z-[80] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="pointer-events-auto max-h-[90vh] w-full max-w-4xl overflow-hidden bg-white shadow-2xl">
            <div className="grid max-h-[90vh] overflow-y-auto md:grid-cols-2">
              <div className="bg-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.images[img]} alt={product.name} className="h-72 w-full object-cover md:h-full" />
              </div>
              <div className="relative p-6 md:p-10">
                <button
                  type="button"
                  className="absolute right-4 top-4"
                  onClick={() => setQuickViewSlug(null)}
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
                <p className="text-stone">{product.category}</p>
                <h3 className="font-display mt-2 text-3xl text-noir">{product.name}</h3>
                <div className="mt-3">
                  <Price pricePkr={product.pricePkr} compareAtPkr={product.compareAtPkr} large />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-stone">{summary(product.description)}</p>
                <div className={`mt-5 flex gap-2 ${product.images.length > 1 ? "" : "hidden"}`}>
                  {product.images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setImg(i)}
                      className={`h-14 w-14 overflow-hidden border-2 ${img === i ? "border-noir" : "border-transparent"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Quantity value={qty} onChange={(n) => setQty(Math.max(1, n))} />
                  <button type="button" className="pill pill-cart flex-1" onClick={() => add(product)}>
                    {added ? "Added" : "Add to cart"}
                  </button>
                  <button
                    type="button"
                    aria-label="Wishlist"
                    onClick={() => toggleWishlist(product.slug)}
                    className="grid h-11 w-11 place-items-center rounded-full border border-[#c9c5bd]"
                  >
                    <Heart
                      className={`h-4 w-4 ${isWishlisted(product.slug) ? "fill-gold text-gold" : ""}`}
                    />
                  </button>
                </div>
                <Link
                  href={`/products/${product.slug}`}
                  onClick={() => setQuickViewSlug(null)}
                  className="mt-6 inline-block font-bold underline underline-offset-4"
                >
                  View full details
                </Link>
              </div>
            </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export function MobileMenu() {
  const { menuOpen, setMenuOpen, currency, setCurrency, setSearchOpen } = useStore();

  return (
    <AnimatePresence>
      {menuOpen ? (
        <>
          <motion.button
            type="button"
            aria-label="Close"
            className="fixed inset-0 z-[70] bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMenuOpen(false)}
          />
          <motion.aside
            className="fixed left-0 top-0 z-[80] flex h-full w-[86%] max-w-sm flex-col bg-white"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-edge px-5 py-5">
              <Wordmark />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="-mr-3 grid h-11 w-11 place-items-center">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-6">
              {[...NAV, { href: "/account", label: "My account" }, { href: "/wishlist", label: "Wishlist" }].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-edge py-3.5"
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                className="mt-6 flex min-h-11 items-center gap-2"
                onClick={() => {
                  setMenuOpen(false);
                  setSearchOpen(true);
                }}
              >
                <Search className="h-4 w-4" /> Search
              </button>
              <p className="mt-8 font-bold">Currency</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {CURRENCY_LIST.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCurrency(c.code)}
                    className={`min-h-11 border px-2 text-sm ${
                      currency === c.code ? "border-noir bg-noir text-white" : "border-edge"
                    }`}
                  >
                    {c.flag} {c.code}
                  </button>
                ))}
              </div>
            </nav>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export function Toast() {
  const { toast, cartOpen, setCartOpen } = useStore();

  return (
    <AnimatePresence>
      {toast && !cartOpen ? (
        <motion.div
          className="fixed bottom-5 right-5 z-[90] flex w-[min(92vw,360px)] items-center gap-3 border border-edge bg-white p-4 shadow-xl"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 40, opacity: 0 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={toast.image} alt="" className="h-14 w-14 bg-cream object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-stone">Added to your cart</p>
            <p className="truncate font-bold">{toast.name}</p>
          </div>
          <button type="button" className="shrink-0 text-sm font-bold underline underline-offset-4" onClick={() => setCartOpen(true)}>
            View cart
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
