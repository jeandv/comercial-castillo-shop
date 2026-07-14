"use client";

import { useState, type FormEvent } from "react";

/**
 * Editorial newsletter band (Nomen Nescio inspired).
 * Presentational only — captures the email locally and shows a thank-you.
 * Wire to a real subscribe action when the backend endpoint exists.
 */
export const NewsletterEditorial = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <section className="-mx-4 mb-12 bg-neutral-950 py-20 sm:-mx-10 sm:py-24">
      <div className="mx-auto max-w-2xl px-6 text-center">
        <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.35em] text-white/50">
          Newsletter
        </p>
        <h2 className="text-2xl font-light tracking-tight text-white sm:text-4xl">
          Sumate a la lista
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm font-light text-white/60">
          Lanzamientos, reposiciones y acceso anticipado. Sin ruido.
        </p>

        {submitted ? (
          <p className="mt-8 text-sm font-light tracking-wide text-white">
            Gracias. Te escribimos pronto.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tu@email.com"
              className="min-w-0 flex-1 border border-white/20 bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none"
            />
            <button
              type="submit"
              className="bg-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-900 transition-colors hover:bg-neutral-200"
            >
              Suscribirme
            </button>
          </form>
        )}
      </div>
    </section>
  );
};
