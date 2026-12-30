export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  pricePkr: number;
  compareAtPkr: number | null;
  category: string;
  collectionSlug: string;
  images: string[];
  isBestSeller: boolean;
  isNew: boolean;
  isSale: boolean;
  inStock: boolean;
};

export type Collection = {
  id: number;
  slug: string;
  name: string;
  description: string;
  image: string;
};

export type Review = {
  id: number;
  name: string;
  quote: string;
  rating: number;
  productName: string;
  image: string;
  verified: boolean;
};

export type Store = {
  id: number;
  city: string;
  address: string;
  hours: string;
  phone: string;
  image: string;
  mapsUrl: string;
};

export type CartItem = {
  slug: string;
  name: string;
  pricePkr: number;
  image: string;
  quantity: number;
};

export type CurrencyCode =
  | "PKR"
  | "USD"
  | "EUR"
  | "GBP"
  | "CAD"
  | "AED"
  | "AUD"
  | "SAR"
  | "QAR";
