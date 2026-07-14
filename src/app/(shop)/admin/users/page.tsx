import { auth } from "@/auth";
import { getPaginatedUsers } from "@/actions";
import { Pagination, Title, BreadcrumbAdmin } from "@/components";
import { redirect } from "next/navigation";
import { UsersTable } from './ui/UsersTable';
import { Suspense } from "react";
import { TableSkeleton } from "@/components/ui/skeletons/TableSkeleton";

interface Props {
  searchParams: {
    page?: string;
  }
}

export default async function UsersPage({ searchParams }: Props) {
  const session = await auth();
  if (session?.user.role !== "admin") redirect("/admin/unauthorized");

  const page = searchParams.page ? parseInt(searchParams.page) : 1;

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Gestión de usuarios" }]} />
      <Title title="Gestión de Usuarios" subtitle="Administra los roles y perfiles de acceso" />

      <Suspense fallback={<TableSkeleton />}>
        <UsersTableContent page={page} />
      </Suspense>
    </div>
  );
}

async function UsersTableContent({ page }: { page: number }) {
  const { ok, users = [], totalPages = 1 } = await getPaginatedUsers({ page });

  if (!ok) {
    redirect("/auth/login");
  }

  return (
    <div className="mb-10">
      <UsersTable users={ users } />

      <div className="mt-8 flex justify-center">
        <Pagination totalPages={ totalPages } />
      </div>
    </div>
  );
}
