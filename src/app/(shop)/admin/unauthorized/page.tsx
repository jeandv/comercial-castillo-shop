import Link from "next/link";
import { IoLockClosedOutline } from "react-icons/io5";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
        <IoLockClosedOutline size={40} className="text-slate-400" />
      </div>

      <h1 className="mb-2 text-2xl font-bold text-slate-900">
        Acceso restringido
      </h1>

      <p className="mb-8 max-w-sm text-sm text-slate-500">
        No tenés el rol requerido para ver esta sección. Solo los administradores pueden acceder aquí.
      </p>

      <Link
        href="/admin"
        className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-700"
      >
        Volver al panel
      </Link>
    </div>
  );
}
