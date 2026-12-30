import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

export function PolicyPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 leading-relaxed text-stone md:py-20 [&_a]:text-noir [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-noir [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-4 [&_strong]:text-noir [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="mb-8 text-balance font-display text-4xl text-noir md:text-5xl">{title}</h1>
      {children}
    </article>
  );
}

export function SupportEmail() {
  return <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>;
}
