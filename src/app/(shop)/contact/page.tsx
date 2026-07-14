import type { Metadata } from "next";

import { getContactSettings } from "@/actions";
import { Title } from "@/components";
import { ContactForm } from "./ui/ContactForm";

export const metadata: Metadata = {
  title: "Contacto | JeandvShop",
  description:
    "Escríbenos para resolver dudas sobre productos, compras, envíos y soporte.",
};

export default async function ContactPage() {
  const settings = await getContactSettings();

  return (
    <>
      <Title title="Contacto" subtitle="Estamos cerca para ayudarte" />
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <ContactForm />
        <aside className="h-fit rounded-md border border-slate-100 bg-white p-6 shadow-premium">
          <h2 className="text-lg font-extrabold text-slate-900">
            Atención directa
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            También puedes contactarnos por WhatsApp para recibir una respuesta
            más directa.
          </p>
          {settings.whatsappUrl && (
            <a
              href={settings.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-5 inline-flex w-full items-center justify-center"
            >
              Contactar vía WhatsApp
            </a>
          )}
          <div className="mt-6 rounded-md bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Correo
            </p>
            <p className="mt-1 break-all text-sm font-bold text-slate-700">
              {settings.contactEmail}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
