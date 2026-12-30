"use client";

import { useState } from "react";
import { SITE, SOCIAL_LINKS } from "@/lib/site";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [loading, setLoading] = useState(false);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    setLoading(true);
    setStatus("idle");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          subject: form.get("subject"),
          message: form.get("message"),
        }),
      });
      if (!res.ok) throw new Error("fail");
      formElement.reset();
      setStatus("ok");
    } catch {
      setStatus("err");
    } finally {
      setLoading(false);
    }
  }

  const label = "eyebrow mb-2 block text-stone";

  return (
    <>
      <section className="mx-auto grid max-w-[1207px] px-4 pb-20 pt-14 md:px-8 lg:grid-cols-2 lg:pb-24 lg:pt-16">
        <div className="lg:pr-16">
          <h1 className="font-display text-4xl md:text-5xl">Get In Touch</h1>
          <p className="mt-6 max-w-md leading-relaxed text-stone">
            Embrace the allure of timeless fashion with our collection of modern classics. From essential basics to
            statement pieces, redefine elegance with a contemporary touch.
          </p>
          <dl className="mt-10 grid gap-8 sm:grid-cols-2">
            <div>
              <dt className={label}>Visit us</dt>
              <dd>{SITE.city}</dd>
            </div>
            {SITE.phone ? (
              <div>
                <dt className={label}>Call us</dt>
                <dd>
                  <a href={`tel:${SITE.phone.replace(/[^+\d]/g, "")}`} className="hover:text-bronze">
                    {SITE.phone}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className={label}>Email us</dt>
              <dd>
                <a href={`mailto:${SITE.email}`} className="hover:text-bronze">
                  {SITE.email}
                </a>
              </dd>
            </div>
            {SOCIAL_LINKS.length > 0 ? (
              <div>
                <dt className={label}>Follow us</dt>
                <dd className="flex flex-wrap gap-4">
                  {SOCIAL_LINKS.map(([name, url]) => (
                    <a key={name} href={url} target="_blank" rel="noreferrer" className="hover:text-bronze">
                      {name}
                    </a>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <form onSubmit={send} className="mt-14 space-y-5 border-edge lg:mt-0 lg:border-l lg:pl-16">
          <h2 className="font-display text-2xl">Contact Us</h2>
          <label className="block">
            <span className={label}>Name</span>
            <input name="name" required autoComplete="name" className="entry" />
          </label>
          <label className="block">
            <span className={label}>Email</span>
            <input name="email" type="email" required autoComplete="email" className="entry" />
          </label>
          <label className="block">
            <span className={label}>Subject</span>
            <input name="subject" required className="entry" />
          </label>
          <label className="block">
            <span className={label}>Message</span>
            <textarea name="message" required className="entry h-[175px]" />
          </label>
          <button type="submit" disabled={loading} className="pill">
            {loading ? "Sending…" : "Send message"}
          </button>
          <p role="status">
            {status === "ok" ? "Your message was sent. We will reply by email." : null}
            {status === "err" ? `Your message was not sent. Please try again or email ${SITE.email}.` : null}
          </p>
        </form>
      </section>
      <iframe
        title="Map of Lahore, Pakistan"
        src="https://www.google.com/maps?q=Lahore,Pakistan&z=11&output=embed"
        loading="lazy"
        className="block h-[420px] w-full border-0"
      />
    </>
  );
}
