'use server';

import { auth } from '@/auth';
import { headers } from 'next/headers';


/**
 * Security Guards — doble verificación server-side para acciones privilegiadas.
 *
 * Por qué doble verificación:
 * - El middleware.ts protege las rutas a nivel de navegación.
 * - Pero las Server Actions son endpoints HTTP indePendientes — cualquiera
 *   puede llamarlas directamente sin pasar por el middleware.
 * - Por eso CADA action que modifica datos admin debe verificar aquí también.
 */

type AuthGuardResult =
  | { ok: true; userId: string; role: string }
  | { ok: false; message: string };

/**
 * Verifica que el usuario esté autenticado.
 * Usar en cualquier Server Action que requiera sesión activa.
 */
export async function requireAuth(): Promise<AuthGuardResult> {
  // Security C3: CSRF protection — validar origin vs host
  const headersList = headers();
  const origin = headersList.get('origin');
  const host = headersList.get('host') || headersList.get('x-forwarded-host');

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return { ok: false, message: 'Origen de la solicitud no válido (CSRF protection)' };
      }
    } catch {
      return { ok: false, message: 'Fallo al verificar el origen' };
    }
  }

  const session = await auth();


  if (!session?.user) {
    return { ok: false, message: 'No autenticado' };
  }

  const userId = (session.user as any).id as string | undefined;
  const role = (session.user as any).role as string | undefined;

  if (!userId) {
    return { ok: false, message: 'Sesión inválida: ID de usuario no encontrado' };
  }

  return { ok: true, userId, role: role ?? 'user' };
}

/**
 * Verifica que el usuario esté autenticado Y tenga rol 'admin'.
 * Usar en TODAS las Server Actions de administración.
 *
 * Uso:
 * ```ts
 * const guard = await requireAdmin();
 * if (!guard.ok) return guard;
 * ```
 */
export async function requireAdmin(): Promise<AuthGuardResult> {
  const authResult = await requireAuth();

  if (!authResult.ok) return authResult;

  if (authResult.role !== 'admin') {
    return { ok: false, message: 'Acceso denegado: se requieren permisos de administrador' };
  }

  return authResult;
}

/**
 * Verifica que el usuario tenga rol 'admin' o 'employee'.
 * Usar en Server Actions accesibles por ambos roles.
 */
export async function requireAdminOrEmployee(): Promise<AuthGuardResult> {
  const authResult = await requireAuth();

  if (!authResult.ok) return authResult;

  if (authResult.role !== 'admin' && authResult.role !== 'employee') {
    return { ok: false, message: 'Acceso denegado: se requieren permisos de administrador o empleado' };
  }

  return authResult;
}
