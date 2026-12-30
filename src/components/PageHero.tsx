export function PageHero({ title, copy }: { title: string; copy?: string }) {
  return (
    <section className="border-b border-edge bg-cream px-4 py-12 text-center md:py-16">
      <h1 className="font-display text-4xl md:text-5xl">{title}</h1>
      {copy ? <p className="mx-auto mt-4 max-w-xl leading-relaxed text-stone">{copy}</p> : null}
    </section>
  );
}
