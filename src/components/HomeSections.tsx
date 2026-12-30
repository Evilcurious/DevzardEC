"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gem,
  PackageCheck,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/store";
import { SITE } from "@/lib/site";
import type { Collection, Review } from "@/lib/types";
import { CATEGORY_BANNERS, HERO_IMAGE, STORY_IMAGE } from "@/lib/images";

const HERO_SLIDES = [HERO_IMAGE, CATEGORY_BANNERS.rings[0], CATEGORY_BANNERS.earings[1], STORY_IMAGE];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const getReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getServerReducedMotion = () => false;

export function Hero() {
  const { formatPrice } = useStore();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getServerReducedMotion);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(id);
  }, [reducedMotion, paused]);

  const go = (dir: number) => setIndex((i) => (i + dir + HERO_SLIDES.length) % HERO_SLIDES.length);
  const arrow =
    "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/40 text-white/85 transition hover:bg-white/10 focus-visible:opacity-100 md:grid md:opacity-0 md:group-hover:opacity-100";

  return (
    <section
      className="group relative flex min-h-[450px] items-center justify-center overflow-hidden bg-umber px-4 pb-20 pt-28 text-center text-white md:min-h-[496px] lg:min-h-[96vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {HERO_SLIDES.map((src, i) => (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden={i !== index}
          fetchPriority={i === 0 ? "high" : "low"}
          loading={i === 0 ? undefined : "lazy"}
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            opacity: i === index ? 1 : 0,
            transform: i === index ? "scale(1.06)" : "scale(1)",
            transition: "opacity 1s ease, transform 6s ease",
          }}
        />
      ))}
      <div className="absolute inset-0 bg-umber/60" />
      <button type="button" aria-label="Previous slide" onClick={() => go(-1)} className={`${arrow} left-5`}>
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button type="button" aria-label="Next slide" onClick={() => go(1)} className={`${arrow} right-5`}>
        <ChevronRight className="h-5 w-5" />
      </button>
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2.5">
        {HERO_SLIDES.map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => setIndex(i)}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              i === index ? "w-8 bg-gold" : "w-2.5 bg-white/40 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
      <div className="relative max-w-[800px]">
        <p className="eyebrow text-amber">Welcome to Bewelz</p>
        <h1 className="mt-5 text-balance font-display text-4xl leading-tight md:text-6xl lg:text-7xl">
          Best Products for Every Occasion
        </h1>
        <div aria-hidden className="mt-6 flex items-center justify-center gap-3">
          <span className="h-px w-14 bg-gold" />
          <span className="h-2 w-2 rotate-45 bg-gold" />
          <span className="h-px w-14 bg-gold" />
        </div>
        <Link href="/shop" className="pill pill-white mt-8">
          Shop now
        </Link>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm text-white/85">
          <li className="flex items-center gap-2">
            <Truck aria-hidden className="h-4 w-4 shrink-0 text-amber" />
            Free delivery above {formatPrice(SITE.freeDeliveryAbovePkr)}
          </li>
          <li className="flex items-center gap-2">
            <RotateCcw aria-hidden className="h-4 w-4 shrink-0 text-amber" />
            Easy returns within 3 days
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck aria-hidden className="h-4 w-4 shrink-0 text-amber" />
            Hypoallergenic &amp; tarnish-free
          </li>
        </ul>
      </div>
    </section>
  );
}

export function CollectionGrid({ collections }: { collections: Collection[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
      {collections.map((c) => (
        <Link
          key={c.slug}
          href={`/collections/${c.slug}`}
          className="group relative block aspect-[3/4] overflow-hidden bg-umber shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-16px_rgba(51,44,28,0.55)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.image} alt="" loading="lazy" className="img-zoom absolute inset-0 h-full w-full object-cover" />
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
          />
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100 motion-reduce:transition-none"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-2.5 border border-white/60 opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none"
          />
          <span className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
            <span className="block font-display text-xl leading-tight md:text-[1.35rem]">{c.name}</span>
            <span className="mt-1.5 flex translate-y-1 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white/90 opacity-0 transition duration-300 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none">
              Shop now
              <ArrowRight aria-hidden className="h-3.5 w-3.5" />
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function ExploreCollection({ collections }: { collections: Collection[] }) {
  return (
    <section className="bg-cream">
      <div className="mx-auto max-w-[1207px] px-4 py-14 text-center md:px-8 lg:py-20">
        <p className="eyebrow text-bronze">Shop by category</p>
        <h2 className="heading mt-3">Explore Our Collection</h2>
        <div aria-hidden className="mt-5 flex items-center justify-center gap-3">
          <span className="h-px w-14 bg-gold/80" />
          <span className="h-2 w-2 rotate-45 bg-gold" />
          <span className="h-px w-14 bg-gold/80" />
        </div>
        <p className="mx-auto mt-5 max-w-xl leading-relaxed text-stone">
          Bracelets, earrings, necklaces, pendants, rings and bangles — choose a category and find your next favourite
          piece.
        </p>
        <div className="mt-10 text-left lg:mt-12">
          <CollectionGrid collections={collections} />
        </div>
      </div>
    </section>
  );
}

export function BrandStory() {
  return (
    <section className="relative my-8 bg-umber lg:min-h-[640px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={STORY_IMAGE}
        alt="Rose gold pendant with matching earrings"
        loading="lazy"
        className="h-72 w-full object-cover lg:absolute lg:inset-0 lg:h-full"
      />
      <div className="relative flex items-center bg-umber px-6 py-14 text-white md:px-16 lg:ml-auto lg:min-h-[640px] lg:w-[53%] lg:bg-umber/85 lg:py-[120px]">
        <div className="max-w-lg">
          <p className="eyebrow">Our Story</p>
          <h2 className="heading mt-4">For People Who Love Elegance</h2>
          <p className="mt-6 leading-relaxed text-white/90">
            At Bewelz, we create elegant, affordable jewellery designed to elevate your everyday style. From timeless
            classics to modern trends, our pieces are made to help you shine, celebrate special moments, and express
            your unique personality with confidence.
          </p>
          <Link href="/about" className="pill pill-white mt-8">
            Get more
          </Link>
        </div>
      </div>
    </section>
  );
}

const REASONS = [
  { icon: ShieldCheck, title: "Secure Payment", copy: "Providing seamless and secure payments" },
  { icon: PackageCheck, title: "Delivered With Care", copy: "Delivered with care and love, to match your elegance" },
  { icon: Gem, title: "Elegant Quality", copy: "Elegant quality for elegant faces" },
];

export function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-[1207px] px-4 py-14 md:px-8 lg:py-20">
      <h2 className="heading mb-12 text-center">Why Choose Us</h2>
      <div className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#eae9ec]">
        {REASONS.map((r) => (
          <div key={r.title} className="px-6 text-center">
            <r.icon aria-hidden className="mx-auto h-9 w-9 text-gold" strokeWidth={1.4} />
            <h3 className="mt-4 text-base font-bold uppercase">{r.title}</h3>
            <p className="mt-2 text-[15px] text-stone">{r.copy}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function BestProducts() {
  return (
    <section className="bg-cream px-4 py-14 text-center lg:py-20">
      <h2 className="heading">Bewelz: The Best Products</h2>
      <p className="mx-auto mt-6 max-w-3xl leading-relaxed text-stone">
        Bewelz is your ultimate destination for online artificial jewellery shopping in Pakistan. We understand your
        love for elegant and stylish artificial jewellery, offering a diverse selection of stunning pieces that
        combines the latest trends. Whether you’re enhancing your everyday style or seeking the perfect piece for a
        special event, Bewelz has something for every occasion.
      </p>
    </section>
  );
}

export function Testimonials({ reviews }: { reviews: Review[] }) {
  const [index, setIndex] = useState(0);
  if (reviews.length === 0) return null;
  const go = (dir: number) => setIndex((i) => (i + dir + reviews.length) % reviews.length);
  const review = reviews[index];
  const arrow = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-edge hover:border-noir";

  return (
    <section className="px-4 py-16 text-center lg:py-[104px]">
      <h2 className="heading">What Our Customers Say</h2>
      <div aria-hidden className="mx-auto mt-6 h-0.5 w-10 bg-gold" />
      <div className="mx-auto mt-10 flex max-w-3xl items-center justify-between gap-4">
        <button type="button" aria-label="Previous review" onClick={() => go(-1)} className={arrow}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <figure aria-live="polite" className="min-h-[250px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={review.image} alt="" loading="lazy" className="mx-auto h-24 w-24 rounded-full bg-cream object-cover" />
          <blockquote className="mt-6 text-balance text-xl leading-relaxed md:text-2xl">“{review.quote}”</blockquote>
          <figcaption className="mt-5 font-bold">{review.name}</figcaption>
        </figure>
        <button type="button" aria-label="Next review" onClick={() => go(1)} className={arrow}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-8 flex items-center justify-center gap-2.5">
        {reviews.map((r, i) => (
          <button
            key={r.name}
            type="button"
            aria-label={`Show review ${i + 1} by ${r.name}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => setIndex(i)}
            className={`h-2.5 w-2.5 rounded-full transition-colors ${i === index ? "bg-gold" : "bg-edge hover:bg-stone"}`}
          />
        ))}
      </div>
    </section>
  );
}
