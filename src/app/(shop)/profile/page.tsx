import { auth } from '@/auth';
import { Title, Breadcrumb } from '@/components';
import { redirect } from 'next/navigation';
import { ProfileClient } from './ui/ProfileClient';
import { LogoutRedirect } from './ui/LogoutRedirect';
import { getUserAddress } from '@/actions';
import prisma from '@/lib/prisma';
import { Suspense } from 'react';
import { ProfileSkeleton } from '@/components/ui/skeletons/ProfileSkeleton';

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/auth/login?returnTo=/profile');
  }

  return (
    <div className="min-h-screen pt-8 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[
          { label: "Home", href: "/" },
          { label: "Mi cuenta" },
        ]} />
        <Title title="Mi Cuenta" subtitle="Administrá tu información personal y de envío" />

        <Suspense fallback={<ProfileSkeleton />}>
          <ProfileContent userId={session.user.id} />
        </Suspense>
      </div>
    </div>
  );
}

async function ProfileContent({ userId }: { userId: string }) {
  // Leemos directo de la DB para reflejar cambios inmediatamente
  // (el JWT token cache el nombre y no se actualiza hasta logout)
  const [dbUser, userAddress] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true },
    }),
    getUserAddress(userId),
  ]);

  if (!dbUser) {
    // Security C2/BugFix: Si el user no existe en la DB pero tenía cookie vieja,
    // debemos forzar el sign out para limpiar la cookie.
    return <LogoutRedirect />;
  }

  return (
    <div className="mt-8">
      <ProfileClient
        user={{
          id: dbUser.id,
          name: dbUser.name ?? '',
          email: dbUser.email,
          role: dbUser.role,
        }}
        userAddress={userAddress ?? undefined}
      />
    </div>
  );
}