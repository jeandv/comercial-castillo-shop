export const revalidate = 0;

import { redirect } from "next/navigation";
import { getPaginatedCategories } from "@/actions";
import { getSectionVisibility } from "@/actions/system-setting/get-section-visibility";
import { Title, BreadcrumbAdmin } from "@/components";
import { SectionVisibilityToggle } from "@/components/admin/SectionVisibilityToggle";
import { SYSTEM_SETTING_KEYS } from "@/lib/settings/system-settings";
import { CategoriesTable } from "./ui/CategoriesTable";

interface Props {
  searchParams: {
    page?: string;
  };
}

export default async function CategoriesPage({ searchParams }: Props) {
  const page = searchParams.page ? parseInt(searchParams.page) : 1;

  const [initialData, categoriesVisible] = await Promise.all([
    getPaginatedCategories({ page }),
    getSectionVisibility(SYSTEM_SETTING_KEYS.sectionCategoriesVisible),
  ]);

  if (!initialData.ok) {
    redirect("/auth/login");
  }

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Gestión de categorías" }]} />
      <Title
        title="Gestión de Categorías"
        subtitle="Administra las clasificaciones de tus productos"
      />

      <SectionVisibilityToggle
        settingKey={SYSTEM_SETTING_KEYS.sectionCategoriesVisible}
        initialVisible={categoriesVisible}
        label="Sección Categorías en home"
        description="Controla si la grilla de categorías aparece en la página de inicio"
      />

      <CategoriesTable initialData={initialData} page={page} />
    </div>
  );
}
