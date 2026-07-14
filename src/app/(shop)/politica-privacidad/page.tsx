import type { Metadata } from "next";

import { getLegalPageBySlug } from "@/actions";
import { PublicLegalPage } from "../legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPageBySlug("politica-privacidad", true);
  return {
    title: page?.metaTitle ?? "Política de privacidad | JeandvShop",
    description: page?.metaDescription ?? "Informacion sobre el tratamiento de datos personales.",
  };
}

export default function PoliticaPrivacidadPage() {
  return <PublicLegalPage slug="politica-privacidad" />;
}
