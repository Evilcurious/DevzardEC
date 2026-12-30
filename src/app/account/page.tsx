"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, LogOut, Mail, ShoppingBag, Store } from "lucide-react";
import { useStore } from "@/context/store";

const TILES = [
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/shop", label: "Shop", icon: Store },
  { href: "/contact", label: "Order help", icon: Mail },
];

export default function AccountPage() {
  const { accountName, setAccountName } = useStore();
  const [name, setName] = useState("");

  return (
    <>
      <section className="flex min-h-[34vh] flex-col items-center justify-center bg-amber px-4 pb-20 pt-12 text-center">
        <h1 className="font-display text-4xl md:text-5xl">{accountName ? `Welcome, ${accountName}` : "My Account"}</h1>
        <p className="mt-3">Personalize, update and stay connected with Bewelz</p>
      </section>

      <div className="mx-auto -mt-12 grid max-w-[1100px] grid-cols-2 gap-4 px-4 lg:grid-cols-4">
        {TILES.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="flex flex-col items-center gap-3 rounded-[10px] bg-white py-7 font-bold shadow-[0_2px_12px_rgba(0,0,0,0.18)] hover:text-bronze"
          >
            <t.icon aria-hidden className="h-7 w-7" strokeWidth={1.5} />
            {t.label}
          </Link>
        ))}
      </div>

      <section className="mx-auto max-w-md px-4 py-16 text-center">
        {accountName ? (
          <button type="button" className="pill pill-line" onClick={() => setAccountName(null)}>
            <LogOut aria-hidden className="h-4 w-4" /> Forget my name
          </button>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setAccountName(name.trim());
            }}
          >
            <h2 className="font-display text-2xl">Welcome</h2>
            <p className="mt-2 text-stone">
              Tell us your name for a personal greeting. Your cart and wishlist are saved on this device.
            </p>
            <input
              className="entry mt-6"
              required
              pattern=".*\S.*"
              aria-label="Your name"
              placeholder="Your name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button type="submit" className="pill mt-4 w-full">
              Save
            </button>
          </form>
        )}
      </section>
    </>
  );
}
