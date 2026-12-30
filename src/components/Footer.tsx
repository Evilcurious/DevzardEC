"use client";

import { useState } from "react";
import Link from "next/link";
import { SITE, SOCIAL_LINKS } from "@/lib/site";
import { Logo } from "./Logo";

const COLS = [
  {
    title: "Shop",
    links: [
      { href: "/collections/rings", label: "Rings" },
      { href: "/collections/necklace", label: "Necklaces" },
      { href: "/collections/earings", label: "Earrings" },
      { href: "/collections/bracelets", label: "Bracelets" },
      { href: "/collections/bangles", label: "Bangles" },
    ],
  },
  {
    title: "Information",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/shipping", label: "Shipping policy" },
      { href: "/returns", label: "Refunds and returns" },
      { href: "/privacy-policy", label: "Privacy policy" },
    ],
  },
];

const MESSAGES = {
  ok: "Thanks, you are subscribed.",
  dup: "You are already subscribed.",
  err: "That did not work. Please try again.",
};

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | keyof typeof MESSAGES>("idle");
  const [loading, setLoading] = useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus("idle");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.status === 409) setStatus("dup");
      else if (!res.ok) setStatus("err");
      else {
        setStatus("ok");
        setEmail("");
      }
    } catch {
      setStatus("err");
    } finally {
      setLoading(false);
    }
  }

  return (
    <footer className="bg-noir text-white">
      <div className="mx-auto grid max-w-[1207px] gap-12 px-4 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.4fr] md:px-8">
        <div>
          <Logo white className="h-14" />
          <p className="mt-4 text-white/75">{SITE.tagline}</p>
          <p className="mt-6 text-sm leading-7 text-white/75">
            {SITE.city}
            <br />
            <a href={`mailto:${SITE.email}`} className="hover:text-amber">
              {SITE.email}
            </a>
          </p>
          {SOCIAL_LINKS.length > 0 ? (
            <p className="mt-4 flex flex-wrap gap-4 text-sm">
              {SOCIAL_LINKS.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer" className="hover:text-amber">
                  {name}
                </a>
              ))}
            </p>
          ) : null}
        </div>
        {COLS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="font-display text-lg">{col.title}</h2>
            <ul className="mt-4 space-y-3">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[15px] text-white/75 hover:text-amber">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="font-display text-lg">Newsletter</h2>
          <p className="mt-4 text-[15px] text-white/75">New pieces and offers, straight to your inbox.</p>
          <form onSubmit={subscribe} className="mt-5 space-y-3">
            <input
              type="email"
              required
              aria-label="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="h-12 w-full border border-white/40 bg-transparent px-4 placeholder:text-white/60"
            />
            <button type="submit" disabled={loading} className="pill pill-white">
              {loading ? "Subscribing…" : "Subscribe"}
            </button>
          </form>
          <p role="status" className="mt-3 text-sm text-white/85">
            {status === "idle" ? "" : MESSAGES[status]}
          </p>
        </div>
      </div>
      <p className="border-t border-white/15 px-4 py-6 text-center text-sm text-white/70">
        © {new Date().getFullYear()} Bewelz. All rights reserved.
      </p>
    </footer>
  );
}
