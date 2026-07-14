import type { NextAuthConfig } from 'next-auth';

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: '/auth/login',
    newUser: '/auth/new-account',
  },

  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user?.id;
      const userRole = (auth?.user as any)?.role as string | undefined;
      const { pathname } = nextUrl;

      // Security: rutas /admin/* requieren rol admin o employee
      if (pathname.startsWith('/admin')) {
        if (!isLoggedIn) return Response.redirect(new URL('/auth/login', nextUrl));
        if (userRole === 'admin') return true;
        if (userRole === 'employee') {
          const employeeRestrictedPaths = ['/admin/exchange-rate', '/admin/earnings', '/admin/users'];
          if (employeeRestrictedPaths.some(p => pathname.startsWith(p))) {
            return Response.redirect(new URL('/admin/unauthorized', nextUrl));
          }
          return true;
        }
        return Response.redirect(new URL('/', nextUrl));
      }

      // Security: rutas de perfil y checkout requieren autenticación
      if (pathname.startsWith('/profile') || pathname.startsWith('/checkout')) {
        if (!isLoggedIn) return Response.redirect(new URL('/auth/login', nextUrl));
        return true;
      }

      // Security: si ya está logueado, no mostrar páginas de auth
      if (pathname.startsWith('/auth') && isLoggedIn) {
        return Response.redirect(new URL('/', nextUrl));
      }

      return true;
    },

    jwt({ token, user, trigger, session: updatedSession }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.data = user; 
      }

      if (trigger === 'update' && updatedSession?.name) {
        token.name = updatedSession.name;
        if (token.data) (token.data as any).name = updatedSession.name;
      }

      return token;
    },

    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? (token.sub as string) ?? (token.data as any)?.id;
        (session.user as any).role = token.role ?? (token.data as any)?.role ?? 'user';
      }
      return session;
    },
  },
  providers: [], // Los proveedores con lógica pesada se configuran en auth.ts
};