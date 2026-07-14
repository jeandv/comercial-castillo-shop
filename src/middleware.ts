import NextAuth from 'next-auth';
import { authConfig } from './auth.config';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Security VULN-004 + C2: Rate limiting para rutas de autenticación.
 *
 * NOTA PRODUCCIÓN: Este rate limiter en memoria NO funciona con múltiples
 * instancias del servidor (ej: Vercel con edge functions o múltiples workers).
 * Para producción con múltiples instancias, reemplazar con:
 *   import { Ratelimit } from '@upstash/ratelimit';
 *   import { Redis } from '@upstash/redis';
 *
 * Para Vercel/single instance, esta implementación es válida.
 */

// Almacén en memoria: IP → { intentos, resetAt }
// Solo vive mientras el proceso Node está corriendo
const authAttempts = new Map<string, { count: number; resetAt: number }>();

const RATE_LIMIT_MAX = 10;         // máximo intentos
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutos

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = authAttempts.get(ip);

  if (!entry || entry.resetAt < now) {
    // Primera solicitud o ventana expirada — reset
    authAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return { allowed: true, remaining: RATE_LIMIT_MAX - 1 };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, remaining: 0 };
  }

  entry.count++;
  return { allowed: true, remaining: RATE_LIMIT_MAX - entry.count };
}

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;

  // Security: rate limit solo para intentos de POST (login/register).
  // Evita banear requests legítimos de hidratación como GET /api/auth/session
  if (req.method === 'POST' && (pathname.startsWith('/api/auth') || pathname.startsWith('/auth'))) {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      req.headers.get('x-real-ip') ??
      '127.0.0.1';

    const { allowed, remaining } = checkRateLimit(ip);

    if (!allowed) {
      return new NextResponse(
        JSON.stringify({ error: 'Demasiados intentos. Intentá de nuevo en 15 minutos.' }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': '900',
            'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
            'X-RateLimit-Remaining': '0',
          },
        }
      );
    }
  }

  // NextAuth v5 se encarga del resto de la lógica de autorización
  // retornando NextResponse.next() o el redirect según corresponda
});

export const config = {
  // Aplica a todo excepto assets estáticos y rutas internas de Next.js
  matcher: ['/((?!_next/static|_next/image|.*\\.png$|.*\\.jpg$|.*\\.svg$|.*\\.ico$).*)'],
};
