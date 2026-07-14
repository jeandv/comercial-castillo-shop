import Link from "next/link";

import { auth } from "@/auth";
import { getUserAddress } from "@/actions";

/**
 * CheckoutButton — async Server Component
 *
 * Resolves the correct checkout destination at render time (SSR / streaming):
 *  - Authenticated + complete address in DB → /checkout        "Ir a Checkout"
 *  - Authenticated + no address            → /checkout/address "Ir a agregar mis datos"
 *  - Not authenticated                     → /checkout/address "Ir a agregar mis datos"
 *    (middleware intercepts and redirects to /auth/login)
 *
 * Wrapped in <Suspense> by the parent so the rest of the cart page
 * renders immediately while this component resolves.
 */
export const CheckoutButton = async () => {
  const session = await auth();

  let href: string = "/checkout/address";
  let label: string = "Agregar mi dirección";

  if (session?.user?.id) {
    const savedAddress = await getUserAddress(session.user.id);

    if (savedAddress) {
      href = "/checkout";
      label = "Ir a checkout";
    }
  }

  return (
    <Link
      href={href}
      className="w-full flex btn-primary justify-center py-4 shadow-primary-200 hover:shadow-primary-300"
    >
      {label}
    </Link>
  );
};
