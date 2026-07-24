export const LEGAL_PAGES = [
  {
    slug: "politicas-envio",
    title: "Políticas de envío",
    metaTitle: "Políticas de envío | title",
    metaDescription: "Consulta los tiempos, condiciones y métodos de envío disponibles.",
  },
  {
    slug: "terminos-condiciones",
    title: "Términos y condiciones",
    metaTitle: "Términos y condiciones | title",
    metaDescription: "Conoce las condiciones de compra, uso del sitio y responsabilidades.",
  },
  {
    slug: "politica-privacidad",
    title: "Política de privacidad",
    metaTitle: "Política de privacidad | title",
    metaDescription: "Información sobre el tratamiento y protección de tus datos personales.",
  },
  {
    slug: "politicas-devolucion",
    title: "Políticas de devolución",
    metaTitle: "Políticas de devolución | title",
    metaDescription: "Revisa las condiciones para cambios, garantías y devoluciones.",
  },
] as const;

export type LegalPageSlug = (typeof LEGAL_PAGES)[number]["slug"];

export const LEGAL_PAGE_SLUGS = LEGAL_PAGES.map((page) => page.slug) as [
  LegalPageSlug,
  ...LegalPageSlug[],
];
