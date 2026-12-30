/** Business details shown across the storefront. Blank values are hidden until filled in. */
export const SITE = {
  tagline: "To make you beautiful",
  city: "Lahore, Pakistan",
  email: "info@bewelz.com",
  supportEmail: "support@bewelz.com",
  phone: "",
  freeDeliveryAbovePkr: 2999,
  social: {
    Instagram: "",
    Pinterest: "",
    Facebook: "",
    YouTube: "",
  },
};

export const SOCIAL_LINKS = Object.entries(SITE.social).filter(([, url]) => url);

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/collections/rings", label: "Rings" },
  { href: "/collections/necklace", label: "Necklaces" },
  { href: "/collections/earings", label: "Earrings" },
  { href: "/collections/bracelets", label: "Bracelets" },
  { href: "/collections/bangles", label: "Bangles" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
