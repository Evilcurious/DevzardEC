/** Bewelz photos are served from the existing website's media library. */
const MEDIA_BASE = "https://bewelz.com/wp-content/uploads/";

export function media(path: string): string {
  return MEDIA_BASE + path;
}

const banner = (time: string) => media(`2026/09/ChatGPT-Image-Sep-3-2026-${time}-PM.png`);

export const LOGO = media("2026/04/bewelz-transparent-logo.png");
export const SITE_ICON = media("2026/04/cropped-Untitled-design-4-1.webp");
export const HERO_IMAGE = media("2026/04/pexels-photo-31459472-31459472-scaled.jpg");
export const STORY_IMAGE = media("2026/04/pexels-photo-8306527-8306527-scaled.jpg");

/** The five-photo strip at the top of each category page. */
export const CATEGORY_BANNERS: Record<string, string[]> = {
  rings: ["07_00_29", "06_59_10", "06_58_29", "06_58_24", "06_50_34"].map(banner),
  necklace: ["06_19_48", "06_18_03", "06_16_42", "06_16_38", "06_23_52"].map(banner),
  earings: ["05_23_22", "05_32_45", "05_35_22", "05_38_05", "05_40_30"].map(banner),
  bracelets: ["04_53_49", "04_53_45", "04_53_41", "04_53_37", "04_53_30"].map(banner),
  bangles: ["03_52_39", "03_52_44", "03_52_48", "03_52_51", "03_53_21"].map(banner),
};

export const ABOUT_CAROUSEL = [
  banner("04_53_45"),
  banner("03_52_51"),
  banner("03_53_21"),
  HERO_IMAGE,
  banner("03_52_39"),
];

export const ABOUT_TILES = [
  { href: "/collections/rings", title: "Beautiful Rings", image: banner("06_50_34") },
  { href: "/collections/necklace", title: "Elegant Necklaces", image: banner("06_19_48") },
  { href: "/collections/earings", title: "Stunning Earrings", image: banner("05_38_05") },
  { href: "/collections/bracelets", title: "Amazing Bracelets", image: banner("04_53_45") },
];
