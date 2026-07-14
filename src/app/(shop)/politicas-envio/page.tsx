import type { Metadata } from "next";

import { getLegalPageBySlug } from "@/actions";
import { PublicLegalPage } from "../legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPageBySlug("politicas-envio", true);
  return {
    title: page?.metaTitle ?? "Políticas de envío | JeandvShop",
    description: page?.metaDescription ?? "Consulta los tiempos y condiciones de envío.",
  };
}

export default function PoliticasEnvioPage() {
  return <PublicLegalPage slug="politicas-envio" />;
}
