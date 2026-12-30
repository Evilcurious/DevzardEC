// The ".ts" extension lets scripts/replace-catalogue.mjs load this file directly in Node.
import { CATEGORY_BANNERS, STORY_IMAGE, media } from "./images.ts";

/** Slugs match the addresses used on bewelz.com, including their original spelling. */
export const collectionSeed = [
  {
    slug: "bracelets",
    name: "Bracelets",
    description: "Delicate chains and statement cuffs for every day and every occasion.",
    image: media("2026/06/WhatsApp-Image-2026-06-17-at-10.21.13-PM-1.webp"),
  },
  {
    slug: "earings",
    name: "Earrings",
    description: "Lightweight, elegant earrings to finish any look.",
    image: media("2026/06/WhatsApp-Image-2026-06-17-at-10.21.13-PM-2.webp"),
  },
  {
    slug: "necklace",
    name: "Necklaces",
    description: "Classic and modern necklaces for casual wear and celebrations.",
    image: media("2026/06/WhatsApp-Image-2026-06-17-at-10.21.14-PM.webp"),
  },
  {
    slug: "pandent",
    name: "Pendants",
    description: "Pendants chosen to add a little shine to every moment.",
    image: STORY_IMAGE,
  },
  {
    slug: "rings",
    name: "Rings",
    description: "Stylish rings, from everyday essentials to statement pieces.",
    image: media("2026/06/WhatsApp-Image-2026-06-17-at-10.21.14-PM-1.webp"),
  },
  {
    slug: "bangles",
    name: "Bangles",
    description: "Bangles for weddings, festivals and special days.",
    image: media("2026/06/WhatsApp-Image-2026-06-17-at-10.21.13-PM.webp"),
  },
];

export const productSeed = [
  {
    slug: "golden-circle-earings",
    name: "Golden Circle Earrings",
    description: `Elevate your style with our Elegant Golden Circle Earrings. Featuring a timeless circular design with a luxurious golden finish, these earrings add sophistication and charm to any outfit, making them perfect for both everyday wear and special occasions.

Designed with a sleek and modern circular shape, these stunning earrings offer the perfect balance of simplicity and sophistication.

Crafted with attention to detail and finished in a radiant gold tone, they effortlessly complement both casual and formal attire. Whether you’re heading to work, attending a party or simply enhancing your daily look, these versatile earrings are the perfect accessory.

Key Features:
- Elegant and timeless circular design
- Luxurious gold-tone finish
- Lightweight and comfortable for all-day wear
- Perfect for casual, formal, and festive occasions
- Durable craftsmanship for long-lasting shine
- An ideal gift for birthdays, anniversaries, weddings, and special occasions

Specifications:
- Design: Circle shape
- Color: Gold
- Style: Elegant, minimalist, fashion
- Occasion: Daily wear, parties, weddings, office, special events`,
    pricePkr: 3000,
    compareAtPkr: 4000,
    category: "Earrings",
    collectionSlug: "earings",
    images: [media("2026/06/WhatsApp-Image-2026-06-22-at-2.04.28-PM-1.webp")],
    isBestSeller: true,
    isNew: true,
    isSale: true,
    inStock: true,
  },
  {
    slug: "purple-flower-shapped-earings",
    name: "Purple Flower Shaped Earrings",
    description: `Bloom with elegance and charm with our Purple Flower Shaped Earrings. Designed to add a vibrant and feminine touch to your look, these stunning floral earrings are perfect for both everyday wear and special occasions.

Bring the beauty of nature to your jewelry collection. Featuring a delicate flower-inspired design in a gorgeous purple hue, these earrings are crafted to make a stylish statement while adding a touch of sophistication to any outfit.

Lightweight and comfortable, they are ideal for all-day wear and make a thoughtful gift for someone special.

Features:
- Beautiful purple flower-inspired design
- Lightweight and comfortable for extended wear
- Adds a feminine and elegant touch to any outfit
- Suitable for casual, formal, and festive occasions
- Perfect gift for birthdays, anniversaries, and special celebrations

Specifications:
- Design: Flower shape
- Color: Purple
- Style: Elegant, fashionable
- Occasion: Daily wear, parties, weddings, festivals, special events`,
    pricePkr: 2000,
    compareAtPkr: 4000,
    category: "Earrings",
    collectionSlug: "earings",
    images: [media("2026/06/1a368a57-de85-4048-b82c-d3e4f4bcfd81.webp")],
    isBestSeller: true,
    isNew: true,
    isSale: true,
    inStock: true,
  },
  {
    slug: "swan-shaped-earings",
    name: "Swan Shaped Earrings",
    description: `Shop elegant Swan Shaped Earrings featuring a graceful and timeless design. Perfect for everyday wear, parties, and special occasions. A stylish gift for loved ones.

Add a touch of grace and sophistication to your style. Featuring a beautiful swan-inspired design, these earrings symbolize beauty, love, and elegance, making them the perfect accessory for any occasion.

Lightweight and comfortable to wear, these swan-shaped earrings make a thoughtful gift for birthdays, anniversaries, Valentine’s Day, or any special occasion.

Features:
- Beautiful and elegant swan-inspired design
- Lightweight and comfortable for all-day wear
- Perfect for casual, formal, and party wear
- Premium-quality craftsmanship for lasting shine
- Ideal gift for birthdays, anniversaries, weddings, and special occasions

Specifications:
- Design: Swan shape
- Style: Fashion, elegant
- Occasion: Daily wear, parties, weddings, special events`,
    pricePkr: 2000,
    compareAtPkr: 5000,
    category: "Earrings",
    collectionSlug: "earings",
    images: [media("2026/06/WhatsApp-Image-2026-06-22-at-2.04.28-PM.webp")],
    isBestSeller: true,
    isNew: true,
    isSale: true,
    inStock: true,
  },
  {
    slug: "green-crystal-butterfly-adjustable-ring",
    name: "Green Ring",
    description: `Green crystal butterfly ring with an adjustable band.

Features:
- Easy return and exchange
- Hypoallergenic
- Tarnish-free
- No green marks
- Lightweight`,
    pricePkr: 1000,
    compareAtPkr: 2000,
    category: "Rings",
    collectionSlug: "rings",
    images: [
      media("2026/04/Green-Crystal-Butterfly-Adjustable-Ring.webp"),
      media("2026/04/Green-Crystal-Butterfly-Adjustable-Ring-2.webp"),
      media("2026/04/Green-Crystal-Butterfly-Adjustable-Ring-3.webp"),
    ],
    isBestSeller: true,
    isNew: true,
    isSale: true,
    inStock: true,
  },
];

export const reviewSeed = [
  {
    name: "JAli",
    quote: "It was the best ever experience",
    rating: 5,
    productName: "Bewelz",
    image: CATEGORY_BANNERS.earings[3],
    verified: false,
  },
  {
    name: "Mehak Irfan",
    quote: "Everything was perfect",
    rating: 5,
    productName: "Bewelz",
    image: CATEGORY_BANNERS.necklace[0],
    verified: false,
  },
  {
    name: "Esha",
    quote: "I experienced the best",
    rating: 5,
    productName: "Bewelz",
    image: CATEGORY_BANNERS.rings[4],
    verified: false,
  },
];
