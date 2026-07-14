/**
 * Editorial manifesto band (Nomen Nescio inspired).
 * Centered statement, monochrome, lots of whitespace. Purely typographic.
 */
export const BrandStatement = () => {
  return (
    <section className="-mx-4 mb-12 border-y border-neutral-200 bg-white py-20 sm:-mx-10 sm:py-28">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.35em] text-neutral-400">
          Nuestra filosofía
        </p>
        <h2 className="text-3xl font-light leading-[1.15] tracking-tight text-neutral-900 sm:text-5xl">
          El minimalismo es la respuesta
        </h2>
        <p className="mx-auto mt-8 max-w-xl text-sm font-light leading-relaxed text-neutral-500 sm:text-base">
          Diseñamos para el uso real: materiales honestos, cortes precisos y una
          paleta que no caduca. Comprá menos, elegí mejor.
        </p>
      </div>
    </section>
  );
};
