'use client';

import Link from 'next/link';
import clsx from 'clsx';
import { usePathname } from 'next/navigation';

import { useCategoriesQuery } from '@/hooks/useCatalogQueries';
import { Skeleton } from '../skeletons/Skeleton';

export const CategoryNavbar = () => {
  const { data: categories = [], isPending } = useCategoriesQuery();
  const pathname = usePathname();

  if (isPending) {
    return (
      <div className="flex space-x-8 py-2 overflow-x-auto no-scrollbar">
        {/* Mock for 'Todos' link */}
        <Skeleton className="h-4 w-16 rounded-full" />

        {/* Mocks for categories */}
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-4 w-20 rounded-full" />
        ))}
      </div>
    );
  }

  return (
    <nav className="motion-reveal flex space-x-8 overflow-x-auto py-2 no-scrollbar scroll-smooth">
      <Link
        href="/"
        className={clsx(
          "whitespace-nowrap border-b-2 pb-1 text-xs font-medium uppercase tracking-widest transition-[color,border-color,transform] duration-150 ease-[var(--ease-out-emil)] hover:text-primary-600 active:scale-[0.98]",
          pathname === '/'
            ? "text-primary-600 border-primary-600"
            : "text-slate-500 border-transparent hover:border-slate-300"
        )}
      >
        Todos
      </Link>

      {categories?.map((category) => (
        <Link
          key={category.id}
          href={`/category/${category.id}`}
          className={clsx(
            "whitespace-nowrap border-b-2 pb-1 text-xs font-medium uppercase tracking-widest transition-[color,border-color,transform] duration-150 ease-[var(--ease-out-emil)] hover:text-primary-600 active:scale-[0.98]",
            pathname === `/category/${category.id}`
              ? "text-primary-600 border-primary-600"
              : "text-slate-500 border-transparent hover:border-slate-300"
          )}
        >
          {category.name}
        </Link>
      ))}
    </nav>
  );
};
