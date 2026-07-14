import { auth } from "@/auth";
import { getContactSettings, getUserAddress } from "@/actions";
import { CheckoutBreadcrumb, Title } from "@/components";
import type { Address } from "@/interfaces";

import { PlaceOrder } from "./ui/PlaceOrder";

export default async function CheckoutPage() {
  const session = await auth();

  let dbAddress: Address | null = null;
  const settings = await getContactSettings();
  const whatsappPhone = settings.contactWhatsappPhone ?? "584122901679";

  if (session?.user?.id) {
    const raw = await getUserAddress(session.user.id);

    if (raw) {
      dbAddress = {
        firstName: raw.firstName,
        lastName: raw.lastName,
        address: raw.address,
        address2: raw.address2,
        postalCode: raw.postalCode,
        city: raw.city,
        country: raw.country,
        phone: raw.phone,
        mrwOffice: raw.mrwOffice,
        cedula: raw.cedula,
        shippingMethod: raw.shippingMethod as any,
      };
    }
  }

  return (
    <div className="motion-reveal pb-20">
      <div className="space-y-6">
        <div>
          <CheckoutBreadcrumb />
          <Title
            title="Revisar Orden"
            subtitle="Verifica tus datos, elige como pagar y confirma tu compra"
          />
        </div>

        <PlaceOrder dbAddress={dbAddress} whatsappPhone={whatsappPhone} />
      </div>
    </div>
  );
}
