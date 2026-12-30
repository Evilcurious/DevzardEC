"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/store";
import { PageHero } from "@/components/PageHero";
import { SITE } from "@/lib/site";

export default function CheckoutPage() {
  const { cart, cartSubtotalPkr, formatPrice, currency, clearCart } = useStore();
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);

  async function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cart.length === 0) return;
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          phone: form.get("phone"),
          address: form.get("address"),
          city: form.get("city"),
          currency,
          subtotalPkr: cartSubtotalPkr,
          items: cart,
        }),
      });
      const data = (await res.json()) as { id?: number };
      if (!res.ok) throw new Error("fail");
      setOrderId(data.id ?? null);
      setStatus("ok");
      clearCart();
    } catch {
      setStatus("err");
    } finally {
      setLoading(false);
    }
  }

  if (status === "ok") {
    return (
      <>
        <PageHero title="Thank You" copy="Your order has been received." />
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <p className="text-stone">{orderId ? `Your order number is ${orderId}. ` : ""}We will contact you to confirm delivery.</p>
          <Link href="/shop" className="pill mt-8">
            Continue shopping
          </Link>
        </div>
      </>
    );
  }

  if (cart.length === 0) {
    return (
      <>
        <PageHero title="Checkout" />
        <div className="py-16 text-center">
          <p className="text-stone">Your cart is currently empty.</p>
          <button type="button" className="pill mt-6" onClick={() => router.push("/shop")}>
            Return to shop
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHero title="Checkout" />
      <section className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2 md:px-8">
        <form onSubmit={placeOrder} className="space-y-4">
          <input name="name" required placeholder="Full name" aria-label="Full name" autoComplete="name" className="entry" />
          <input name="email" type="email" required placeholder="Email" aria-label="Email" autoComplete="email" className="entry" />
          <input name="phone" required placeholder="Phone" aria-label="Phone" autoComplete="tel" className="entry" />
          <input name="address" required placeholder="Address" aria-label="Address" autoComplete="street-address" className="entry" />
          <input name="city" required placeholder="City" aria-label="City" autoComplete="address-level2" className="entry" />
          <fieldset className="border border-edge p-4">
            <legend className="px-2 font-bold">Payment</legend>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" name="pay" defaultChecked /> Cash on delivery
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="radio" name="pay" /> Card on delivery
            </label>
          </fieldset>
          {status === "err" ? <p className="text-red-800" role="alert">Your order was not placed. Please try again.</p> : null}
          <button type="submit" disabled={loading} className="pill w-full">
            {loading ? "Placing order…" : "Place order"}
          </button>
        </form>
        <aside className="h-fit border border-edge p-6">
          <h2 className="font-display text-2xl">Your Order</h2>
          <ul className="mt-4 space-y-3">
            {cart.map((item) => (
              <li key={item.slug} className="flex justify-between gap-3 text-sm">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatPrice(item.pricePkr * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex justify-between border-t border-edge pt-4 font-medium text-noir">
            <span>Subtotal</span>
            <span>{formatPrice(cartSubtotalPkr)}</span>
          </div>
          <p className="mt-3 text-sm text-stone">
            {cartSubtotalPkr > SITE.freeDeliveryAbovePkr
              ? "Free home delivery."
              : `Delivery charge not included. Orders above ${formatPrice(SITE.freeDeliveryAbovePkr)} are delivered free.`}
          </p>
        </aside>
      </section>
    </>
  );
}
