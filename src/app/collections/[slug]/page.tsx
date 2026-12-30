import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORY_BANNERS } from "@/lib/images";
import { getCatalog, getCollectionBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollectionBySlug((await params).slug);
  return { title: collection?.name ?? "Not found" };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();
  const { products } = await getCatalog();
  const inCollection = products.filter((p) => p.collectionSlug === slug);
  const banners = CATEGORY_BANNERS[slug] ?? [];

  return (
    <>
      <div className="px-4 pb-10 pt-12 text-center md:pt-16">
        <h1 className="heading">Discover our Collection of {collection.name}</h1>
        <div aria-hidden className="mx-auto mt-6 h-px w-40 bg-gold" />
      </div>

      {banners.length > 0 ? (
        <div className="relative">
          <div className="no-scrollbar flex snap-x overflow-x-auto">
            {banners.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt=""
                className="h-[283px] w-[70vw] shrink-0 snap-center bg-cream object-cover sm:w-[40vw] lg:h-[360px] lg:w-1/5"
              />
            ))}
          </div>
          {["top-0", "bottom-0 rotate-180"].map((position) => (
            <svg
              key={position}
              aria-hidden
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
              className={`pointer-events-none absolute inset-x-0 -my-px h-6 w-full fill-white md:h-10 ${position}`}
            >
              <path d="M0 0h100v0Q50 20 0 0Z" />
            </svg>
          ))}
        </div>
      ) : null}

      <section className="mx-auto max-w-[1600px] px-4 py-12 md:px-8 lg:py-16">
        {inCollection.length === 0 ? (
          <div className="mb-10 text-center">
            <h2 className="heading">Select Your Favourite</h2>
            <p className="mt-3 text-stone">
              We have no {collection.name.toLowerCase()} in stock right now. Here is what you can shop today.
            </p>
          </div>
        ) : null}
        <div className="grid grid-cols-2 gap-[15px] md:grid-cols-3 md:gap-5 lg:grid-cols-4 lg:gap-[25px]">
          {(inCollection.length > 0 ? inCollection : products).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </>
  );
}
