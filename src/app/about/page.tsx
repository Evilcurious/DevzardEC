import Link from "next/link";
import { ABOUT_CAROUSEL, ABOUT_TILES } from "@/lib/images";

export const metadata = { title: "About" };

const REASONS = [
  "Carefully curated, stylish collections",
  "Affordable luxury for everyday wear",
  "Quality you can trust",
  "Customer-first shopping experience",
];

export default function AboutPage() {
  return (
    <>
      <h1 className="px-4 py-12 text-center font-display text-4xl md:py-16 md:text-6xl">About Bewelz</h1>

      <div className="overflow-hidden" aria-hidden>
        <div className="marquee-track flex">
          {[...ABOUT_CAROUSEL, ...ABOUT_CAROUSEL].map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" className="mr-2.5 h-[259px] w-[345px] shrink-0 bg-cream object-cover" />
          ))}
        </div>
      </div>

      <section className="mx-auto grid max-w-[1207px] gap-10 px-4 py-16 md:px-8 lg:grid-cols-[1.4fr_1fr] lg:gap-20 lg:py-24">
        <div>
          <h2 className="heading">Crafting Elegance, Defining You</h2>
          <p className="mt-6 max-w-[65ch] leading-relaxed text-stone">
            At Bewelz, we believe that jewelry is more than just an accessory. It’s a reflection of your personality,
            your story, and your timeless style. Every piece we offer is thoughtfully selected to bring out elegance,
            confidence, and individuality in every moment of your life.
          </p>
          <p className="mt-4 max-w-[65ch] leading-relaxed text-stone">
            We are passionate about delivering high quality, trend-forward jewelry that blends modern design with
            classic beauty. Whether it’s a statement necklace, a delicate bracelet, or everyday essentials, our
            collections are curated to suit every occasion from casual wear to special celebrations.
          </p>
        </div>
        <div className="bg-cream p-8">
          <h2 className="font-display text-2xl">Why Choose Us</h2>
          <ul className="mt-5 divide-y divide-edge">
            {REASONS.map((r) => (
              <li key={r} className="py-3.5">
                {r}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-umber text-white">
        <div className="mx-auto grid max-w-[1207px] gap-12 px-4 py-16 md:grid-cols-2 md:px-8 lg:gap-20 lg:py-24">
          <div>
            <h2 className="heading">Our Story</h2>
            <p className="mt-6 leading-relaxed text-white/90">
              Bewelz was born from a passion for elegance and a vision to make high-quality, stylish jewelry
              accessible to everyone. We believe that every piece you wear should tell a story: your story. From
              everyday essentials to statement pieces, our collections are carefully curated to bring out the best in
              you, no matter the occasion.
            </p>
          </div>
          <div>
            <h2 className="heading">Our Mission</h2>
            <p className="mt-6 leading-relaxed text-white/90">
              Our mission is to empower individuals through jewelry that enhances confidence and celebrates personal
              style. We aim to deliver timeless designs that make every moment feel special.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1207px] px-4 py-16 md:px-8 lg:py-24">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="heading">Explore our latest collection</h2>
          <Link href="/shop" className="pill">
            Buy now
          </Link>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:flex lg:h-[460px]">
          {ABOUT_TILES.map((tile) => (
            <Link
              key={tile.href}
              href={tile.href}
              className="relative block h-64 overflow-hidden bg-umber text-white transition-[flex-grow] duration-500 motion-reduce:transition-none lg:h-full lg:flex-1 lg:hover:flex-[2.2] lg:focus-visible:flex-[2.2]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tile.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent to-60%" />
              <span className="absolute inset-x-0 bottom-0 p-6">
                <span className="block font-display text-2xl">{tile.title}</span>
                <span className="mt-2 inline-block font-bold underline underline-offset-4">Shop now</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
