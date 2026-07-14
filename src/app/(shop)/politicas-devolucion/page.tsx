import type { Metadata } from "next";

import { getLegalPageBySlug } from "@/actions";
import { PublicLegalPage } from "../legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLegalPageBySlug("politicas-devolucion", true);
  return {
    title: page?.metaTitle ?? "Políticas de devolución | JeandvShop",
    description: page?.metaDescription ?? "Revisa condiciones para cambios, garantías y devoluciones.",
  };
}

export default function PoliticasDevolucionPage() {
  return <PublicLegalPage slug="politicas-devolucion" />;
}
