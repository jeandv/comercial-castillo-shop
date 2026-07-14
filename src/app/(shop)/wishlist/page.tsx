import { auth } from '@/auth';
import { redirect } from 'next/navigation';

import { Pagination, Title, Breadcrumb } from '@/components';
import { getPaginatedWishlist } from '@/actions';
import { WishlistClient } from './ui/WishlistClient';

export default async function WishlistPage({
  searchParams,
}: {
  searchParams?: { page?: string };
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/auth/login?returnTo=/wishlist');
  }

  const page = searchParams?.page ? parseInt(searchParams.page) : 1;
  const result = await getPaginatedWishlist({ page, take: 9 });

  // Si por cualquier razón la guard falló, enviamos al login
  if (!result.ok) {
    redirect('/auth/login?returnTo=/wishlist');
  }

  return (
    <div className="min-h-screen pt-8 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[
          { label: "Home", href: "/" },
          { label: "Mi cuenta", href: "/profile" },
          { label: "Lista de deseos" },
        ]} />
        <Title title="Lista de deseos" subtitle="Guardá productos para comprarlos después" />
        <div className="mt-8">
          <WishlistClient items={result.items} />
        </div>
        <Pagination totalPages={result.totalPages} />
      </div>
    </div>
  );
}

