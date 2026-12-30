import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import "@fontsource/lato/latin-400.css";
import "@fontsource/lato/latin-700.css";
import "@fontsource/playfair-display-sc/latin-400.css";
import "@fontsource/playfair-display-sc/latin-700.css";
import "./globals.css";
import { StoreProvider } from "@/context/store";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer, MobileMenu, QuickViewModal, SearchModal, Toast } from "@/components/Overlays";
import { SITE_ICON } from "@/lib/images";
import { getCatalog } from "@/lib/queries";

export const metadata: Metadata = {
  title: {
    default: "Bewelz | Artificial Jewellery in Pakistan",
    template: "%s | Bewelz",
  },
  description:
    "Shop elegant, affordable artificial jewellery online in Pakistan. Rings, earrings, necklaces, bracelets and bangles for every occasion.",
  icons: { icon: SITE_ICON },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const isAdmin = (await headers()).get("x-bewelz-shell") === "admin";

  if (isAdmin) {
    return (
      <html lang="en">
        <body className="min-h-screen bg-[#eef3f9] font-sans text-ink antialiased">{children}</body>
      </html>
    );
  }

  const { products, collections } = await getCatalog();

  return (
    <html lang="en">
      <body className="storefront min-h-screen bg-white font-sans text-noir antialiased">
        <StoreProvider products={products} collections={collections}>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <SearchModal />
          <QuickViewModal />
          <MobileMenu />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}
