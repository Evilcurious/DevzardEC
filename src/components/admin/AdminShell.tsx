"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Star,
  Store,
  X,
} from "lucide-react";
import { logoutAdmin } from "@/lib/admin-actions";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/stores", label: "Stores", icon: Store },
  { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function pageTitle(pathname: string) {
  if (pathname === "/admin") return "Dashboard";
  if (pathname.startsWith("/admin/products/new")) return "New product";
  if (pathname.match(/^\/admin\/products\/\d+/)) return "Edit product";
  if (pathname.startsWith("/admin/products")) return "Products";
  if (pathname.startsWith("/admin/collections/new")) return "New collection";
  if (pathname.match(/^\/admin\/collections\/\d+/)) return "Edit collection";
  if (pathname.startsWith("/admin/collections")) return "Collections";
  if (pathname.match(/^\/admin\/orders\/\d+/)) return "Order detail";
  if (pathname.startsWith("/admin/orders")) return "Orders";
  if (pathname.startsWith("/admin/reviews/new")) return "New review";
  if (pathname.match(/^\/admin\/reviews\/\d+/)) return "Edit review";
  if (pathname.startsWith("/admin/reviews")) return "Reviews";
  if (pathname.startsWith("/admin/stores/new")) return "New store";
  if (pathname.match(/^\/admin\/stores\/\d+/)) return "Edit store";
  if (pathname.startsWith("/admin/stores")) return "Stores";
  if (pathname.startsWith("/admin/subscribers")) return "Subscribers";
  if (pathname.match(/^\/admin\/messages\/\d+/)) return "Message";
  if (pathname.startsWith("/admin/messages")) return "Messages";
  if (pathname.startsWith("/admin/settings")) return "Settings";
  return "Admin";
}

export function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const pathname = usePathname();
  const title = pageTitle(pathname);
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy text-white transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" className="font-display text-xl tracking-[0.2em]">
            BEWELZ
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="px-3 py-4">
          {NAV.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`mb-1 flex items-center gap-3 rounded-md px-3 py-2 text-sm ${
                  active ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <form action={logoutAdmin} className="absolute bottom-4 left-0 w-full px-3">
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </form>
      </aside>

      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-navy/40 lg:hidden"
          aria-label="Close sidebar"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button type="button" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5 text-navy" />
            </button>
            <h1 className="text-lg font-medium text-navy">{title}</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xs tracking-wider text-blue" target="_blank">
              View storefront
            </Link>
            <span className="rounded-full bg-ice px-3 py-1 text-xs text-navy">{email}</span>
          </div>
        </header>
        <div className="p-4 md:p-8">{children}</div>
      </div>
    </div>
  );
}

export function AdminNotice({ saved, deleted }: { saved?: boolean; deleted?: boolean }) {
  if (saved) {
    return <p className="mb-4 rounded-md border border-mist bg-white px-4 py-3 text-sm text-navy">Saved successfully.</p>;
  }
  if (deleted) {
    return <p className="mb-4 rounded-md border border-mist bg-white px-4 py-3 text-sm text-navy">Deleted.</p>;
  }
  return null;
}

export function DeleteButton({ action, label = "Delete" }: { action: () => Promise<void>; label?: string }) {
  return (
    <form
      action={async () => {
        if (!confirm("Delete this record? This cannot be undone.")) return;
        await action();
      }}
    >
      <button type="submit" className="text-sm text-red-700 hover:underline">
        {label}
      </button>
    </form>
  );
}
