import type { NextConfig } from "next";

/** Addresses used by the WordPress site, so existing links keep working. */
const oldPages: [string, string][] = [
  ["/product/:slug", "/products/:slug"],
  ["/product-category/bangles", "/collections/pandent"],
  ["/product-category/women", "/shop"],
  ["/product-category/:slug", "/collections/:slug"],
  ["/rings", "/collections/rings"],
  ["/necklace", "/collections/necklace"],
  ["/earings", "/collections/earings"],
  ["/bracelets", "/collections/bracelets"],
  ["/bangles", "/collections/bangles"],
  ["/shop_page", "/shop"],
  ["/shipping_policy", "/shipping"],
  ["/refund_returns", "/returns"],
  ["/cart-2", "/cart"],
  ["/checkout-2-2", "/checkout"],
  ["/my-account-2", "/account"],
];

const nextConfig: NextConfig = {
  async redirects() {
    return oldPages.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
};

export default nextConfig;
