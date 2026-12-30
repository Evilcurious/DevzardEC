import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { getCatalog } from "@/lib/queries";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Stores" };

export default async function StoresPage() {
  const { stores } = await getCatalog();

  if (stores.length === 0) {
    return (
      <>
        <PageHero title="Visit Us" copy={SITE.city} />
        <p className="px-4 py-16 text-center">
          <Link href="/contact" className="pill">
            Contact us
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <PageHero title="Visit Us" />
      <section className="mx-auto grid max-w-[1207px] gap-6 px-4 py-14 sm:grid-cols-2 md:px-8 lg:grid-cols-3">
        {stores.map((s) => (
          <article key={s.id} className="border border-edge">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.image} alt="" loading="lazy" className="h-48 w-full bg-cream object-cover" />
            <div className="space-y-2 p-6 text-[15px] text-stone">
              <h2 className="font-display text-xl text-noir">{s.city}</h2>
              <p>{s.address}</p>
              <p>{s.hours}</p>
              <p>{s.phone}</p>
              <a href={s.mapsUrl} target="_blank" rel="noreferrer" className="inline-block pt-2 text-noir underline underline-offset-4">
                Get directions
              </a>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
