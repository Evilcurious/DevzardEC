import Link from "next/link";

export default function NotFound() {
  return (
    <section className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <h1 className="font-display text-4xl">This page could not be found</h1>
        <p className="mt-3 text-stone">The product or page may have moved.</p>
        <Link href="/shop" className="pill mt-8">
          Return to shop
        </Link>
      </div>
    </section>
  );
}
