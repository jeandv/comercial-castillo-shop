import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { BreadcrumbAdmin, Title } from "@/components";
import {
  getExchangeRateDisplayState,
  getExchangeRatePreviewQuotes,
} from "@/lib/exchange/rates";

import { ExchangeRateSettingsForm } from "./ui/ExchangeRateSettingsForm";

export default async function ExchangeRateAdminPage() {
  const session = await auth();
  if (session?.user.role !== "admin") redirect("/admin/unauthorized");

  const [exchangeState, previewQuotes] = await Promise.all([
    getExchangeRateDisplayState(),
    getExchangeRatePreviewQuotes(),
  ]);

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Bolívares y tasa" }]} />
      <Title
        title="Bolívares y tasa"
        subtitle="Controla la referencia en Bs. que se muestra en la tienda"
      />

      <ExchangeRateSettingsForm
        initialState={exchangeState}
        previewQuotes={previewQuotes}
      />
    </div>
  );
}
