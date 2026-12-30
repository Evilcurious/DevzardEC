"use client";

import Link from "next/link";
import { useStore } from "@/context/store";
import { PageHero } from "@/components/PageHero";
import { Quantity } from "@/components/Quantity";
import { FreeDeliveryHint } from "@/components/FreeDeliveryHint";

export default function CartPage() {
  const { cart, updateQty, removeFromCart, cartSubtotalPkr, formatPrice } = useStore();

  return (
    <>
      <PageHero title="Cart" />
      <section className="mx-auto max-w-5xl px-4 py-12 md:px-8">
        {cart.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-stone">Your cart is currently empty.</p>
            <Link href="/shop" className="pill mt-6">
              Return to shop
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
            <ul>
              {cart.map((item) => (
                <li key={item.slug} className="flex gap-4 border-b border-edge py-6 first:pt-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt="" className="h-24 w-24 shrink-0 bg-cream object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-4">
                      <Link href={`/products/${item.slug}`} className="font-bold hover:text-bronze">
                        {item.name}
                      </Link>
                      <p className="shrink-0 font-bold">{formatPrice(item.pricePkr * item.quantity)}</p>
                    </div>
                    <p className="mt-1 text-sm text-stone">{formatPrice(item.pricePkr)} each</p>
                    <div className="mt-3 flex items-center gap-5">
                      <Quantity value={item.quantity} onChange={(n) => updateQty(item.slug, n)} />
                      <button
                        type="button"
                        className="py-2 text-sm text-stone underline underline-offset-4 hover:text-noir"
                        onClick={() => removeFromCart(item.slug)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="h-fit bg-cream p-7">
              <h2 className="font-display text-2xl">Cart Totals</h2>
              <p className="mt-5 flex justify-between text-lg">
                <span>Subtotal</span>
                <span className="font-bold">{formatPrice(cartSubtotalPkr)}</span>
              </p>
              <div className="mt-3">
                <FreeDeliveryHint />
              </div>
              <Link href="/checkout" className="pill mt-6 w-full">
                Proceed to checkout
              </Link>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
