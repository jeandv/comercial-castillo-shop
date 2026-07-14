import type { Metadata } from "next";

import { getFaqCategories } from "@/actions";
import { FaqAccordion } from "./ui/FaqAccordion";
import { Title } from "@/components";

export const metadata: Metadata = {
  title: "FAQ | JeandvShop",
  description: "Preguntas frecuentes sobre compras, envíos, pagos y soporte.",
};

export default async function FaqPage() {
  const categories = await getFaqCategories(true);

  return (
    <>
      <Title
        title="Preguntas Frecuentes"
        subtitle="Respuestas rápidas para comprar con confianza"
      />
      <FaqAccordion categories={categories} />
    </>
  );
}
