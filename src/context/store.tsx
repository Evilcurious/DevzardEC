"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, Collection, CurrencyCode, Product } from "@/lib/types";
import { CURRENCIES, formatMoney } from "@/lib/currency";

type ToastState = { name: string; image: string } | null;

type StoreContextValue = {
  products: Product[];
  collections: Collection[];
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountPkr: number) => string;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQty: (slug: string, quantity: number) => void;
  removeFromCart: (slug: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotalPkr: number;
  wishlist: string[];
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  currencyOpen: boolean;
  setCurrencyOpen: (open: boolean) => void;
  quickViewSlug: string | null;
  setQuickViewSlug: (slug: string | null) => void;
  toast: ToastState;
  cartPulse: boolean;
  accountName: string | null;
  setAccountName: (name: string | null) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({
  products,
  collections,
  children,
}: {
  products: Product[];
  collections: Collection[];
  children: ReactNode;
}) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("PKR");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const [cartPulse, setCartPulse] = useState(false);
  const [accountName, setAccountNameState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCurrencyState(readJson<CurrencyCode>("bewelz-currency", "PKR"));
    setCart(readJson<CartItem[]>("bewelz-cart", []));
    setWishlist(readJson<string[]>("bewelz-wishlist", []));
    setAccountNameState(readJson<string | null>("bewelz-account", null));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("bewelz-currency", JSON.stringify(currency));
  }, [currency, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("bewelz-cart", JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("bewelz-wishlist", JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("bewelz-account", JSON.stringify(accountName));
  }, [accountName, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    setCurrencyOpen(false);
  }, []);

  const formatPrice = useCallback(
    (amountPkr: number) => formatMoney(amountPkr, CURRENCIES[currency]),
    [currency],
  );

  const addToCart = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.slug === item.slug);
      if (existing) {
        return prev.map((p) =>
          p.slug === item.slug ? { ...p, quantity: p.quantity + quantity } : p,
        );
      }
      return [...prev, { ...item, quantity }];
    });
    setCartPulse(true);
    setTimeout(() => setCartPulse(false), 500);
    setToast({ name: item.name, image: item.image });
  }, []);

  const updateQty = useCallback((slug: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((p) => p.slug !== slug);
      return prev.map((p) => (p.slug === slug ? { ...p, quantity } : p));
    });
  }, []);

  const removeFromCart = useCallback((slug: string) => {
    setCart((prev) => prev.filter((p) => p.slug !== slug));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((slug: string) => {
    setWishlist((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }, []);

  const isWishlisted = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((n, i) => n + i.quantity, 0), [cart]);
  const cartSubtotalPkr = useMemo(
    () => cart.reduce((n, i) => n + i.pricePkr * i.quantity, 0),
    [cart],
  );

  const setAccountName = useCallback((name: string | null) => {
    setAccountNameState(name);
  }, []);

  const value: StoreContextValue = {
    products,
    collections,
    currency,
    setCurrency,
    formatPrice,
    cart,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotalPkr,
    wishlist,
    toggleWishlist,
    isWishlisted,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    menuOpen,
    setMenuOpen,
    currencyOpen,
    setCurrencyOpen,
    quickViewSlug,
    setQuickViewSlug,
    toast,
    cartPulse,
    accountName,
    setAccountName,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
