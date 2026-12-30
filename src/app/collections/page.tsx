import { CollectionGrid } from "@/components/HomeSections";
import { PageHero } from "@/components/PageHero";
import { getCatalog } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Collections" };

export default async function CollectionsPage() {
  const { collections } = await getCatalog();
  return (
    <>
      <PageHero title="Explore Our Collection" />
      <section className="mx-auto max-w-[1207px] px-4 py-14 md:px-8">
        <CollectionGrid collections={collections} />
      </section>
    </>
  );
}
