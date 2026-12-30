"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/context/store";
import { CURRENCIES, CURRENCY_LIST } from "@/lib/currency";
import { NAV, SITE } from "@/lib/site";
import { Wordmark } from "./Logo";

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-amber px-1 text-[10px] font-bold text-noir">
      {count}
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const {
    cartCount,
    wishlist,
    setCartOpen,
    setSearchOpen,
    setMenuOpen,
    cartPulse,
    currency,
    setCurrency,
    currencyOpen,
    setCurrencyOpen,
    formatPrice,
  } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const overHero = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setCurrencyOpen(false);
  }, [pathname, setMenuOpen, setSearchOpen, setCurrencyOpen]);

  const iconButton = "relative h-11 w-11 place-items-center";

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-noir px-4 py-2 text-center text-sm text-white">
        <p>
          Free home delivery <span className="hidden min-[480px]:inline">on jewellery </span>above{" "}
          {formatPrice(SITE.freeDeliveryAbovePkr)}
        </p>
        <Link href="/shipping" className="font-bold underline underline-offset-4 hover:text-amber">
          Learn more
        </Link>
      </div>

      <header
        className={`glass sticky top-0 z-50 h-[76px] ${pathname === "/" ? "-mb-[76px]" : ""} ${
          overHero ? "glass-dark text-white" : "text-noir"
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 md:px-8">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className={`${iconButton} -ml-3 grid lg:hidden`}
          >
            <Menu className="h-6 w-6" />
          </button>

          <Link href="/" aria-label="Bewelz home" className="flex h-11 items-center">
            <Wordmark />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="border-b-2 border-transparent py-1 text-[15px] transition-colors hover:border-gold aria-[current=page]:border-gold"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="-mr-3 flex items-center">
            <div className="relative hidden xl:block">
              <button
                type="button"
                onClick={() => setCurrencyOpen(!currencyOpen)}
                aria-expanded={currencyOpen}
                aria-label="Select currency"
                className="h-11 px-2 text-sm"
              >
                {CURRENCIES[currency].code}
              </button>
              {currencyOpen ? (
                <div className="absolute right-0 top-full w-48 border border-edge bg-white py-2 text-noir shadow-xl">
                  {CURRENCY_LIST.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCurrency(c.code)}
                      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-cream ${
                        c.code === currency ? "font-bold" : ""
                      }`}
                    >
                      <span>{c.flag}</span>
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className={`${iconButton} hidden sm:grid`}
            >
              <Search className="h-5 w-5" />
            </button>
            <Link href="/account" aria-label="My account" className={`${iconButton} hidden sm:grid`}>
              <User className="h-5 w-5" />
            </Link>
            <Link href="/wishlist" aria-label="Wishlist" className={`${iconButton} hidden sm:grid`}>
              <Heart className="h-5 w-5" />
              <CountBadge count={wishlist.length} />
            </Link>
            <button
              type="button"
              aria-label="Open cart"
              onClick={() => setCartOpen(true)}
              className={`${iconButton} grid ${cartPulse ? "cart-bounce" : ""}`}
            >
              <ShoppingBag className="h-5 w-5" />
              <CountBadge count={cartCount} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
