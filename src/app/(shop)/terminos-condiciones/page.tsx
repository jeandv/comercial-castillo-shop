import type { Metadata } from "next";

import { getLegalPageBySlug } from "@/actions";
import { PublicLegalPage } from "../legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPageBySlug("terminos-condiciones", true);
  return {
    title: page?.metaTitle ?? "Términos y condiciones | JeandvShop",
    description: page?.metaDescription ?? "Conoce las condiciones de compra y uso del sitio.",
  };
}

export default function TerminosCondicionesPage() {
  return <PublicLegalPage slug="terminos-condiciones" />;
}
