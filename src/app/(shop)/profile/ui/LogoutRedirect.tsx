'use client';

import { useEffect } from 'react';
import { signOut } from 'next-auth/react';

/**
 * Security: Force client-side logout.
 * Si detectamos en el server que la cookie es fantasma 
 * (no hace match con DB), no podemos borrar cookies desde un Server Component en Next.
 * Retornamos este Client Component que simplemente limpia el Auth state en cliente
 * y lo redirecciona.
 */
export function LogoutRedirect() {
  useEffect(() => {
    signOut({ callbackUrl: '/auth/login', redirect: true });
  }, []);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-50">
      <div className="text-slate-500 animate-pulse text-sm font-semibold">
        Sincronizando sesión protegida...
      </div>
    </div>
  );
}
