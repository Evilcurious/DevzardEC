import { PageHero } from "@/components/PageHero";

export const metadata = { title: "Size Guide" };

export default function SizeGuidePage() {
  return (
    <>
      <PageHero title="Size Guide" copy="How to measure for rings, bangles and bracelets." />
      <section className="mx-auto max-w-3xl overflow-x-auto px-4 py-12">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="border-b border-edge font-bold">
            <tr>
              <th className="py-3">Ring size</th>
              <th>Inner diameter</th>
              <th>Circumference</th>
            </tr>
          </thead>
          <tbody className="text-noir">
            {[
              ["10", "15.9 mm", "50 mm"],
              ["12", "16.5 mm", "52 mm"],
              ["14", "17.2 mm", "54 mm"],
              ["16", "17.8 mm", "56 mm"],
              ["18", "18.5 mm", "58 mm"],
            ].map((row) => (
              <tr key={row[0]} className="border-b border-edge">
                {row.map((c) => (
                  <td key={c} className="py-3">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-sm text-stone">
          Bangles: measure the widest part of your hand with fingers together. Bracelets: add 1.5 cm to wrist circumference for a classic sit.
        </p>
      </section>
    </>
  );
}
