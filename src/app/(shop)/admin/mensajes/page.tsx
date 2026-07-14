import { getContactMessages } from "@/actions";
import { BreadcrumbAdmin, Title } from "@/components";
import { AdminMessagesClient } from "./ui/AdminMessagesClient";

export default async function AdminMensajesPage() {
  const response = await getContactMessages();

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Mensajes de clientes" }]} />
      <Title
        title="Mensajes de Clientes"
        subtitle="Consulta solicitudes recibidas desde el formulario de contacto"
      />
      <AdminMessagesClient messages={response.messages} />
    </div>
  );
}

