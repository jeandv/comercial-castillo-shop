import { redirect } from "next/navigation";

export default function CartPage() {
  // Redirect to home and trigger cart drawer opening via query param
  redirect("/?cart=open");
}
