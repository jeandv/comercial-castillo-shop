export const revalidate = 0;

import { getPaginatedBrands } from '@/actions';
import { getSectionVisibility } from '@/actions/system-setting/get-section-visibility';
import { Pagination, Title, BreadcrumbAdmin } from '@/components';
import { SectionVisibilityToggle } from '@/components/admin/SectionVisibilityToggle';
import { SYSTEM_SETTING_KEYS } from '@/lib/settings/system-settings';
import { BrandsTableClient } from './ui/BrandsTableClient';

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function BrandsPage({ searchParams }: Props) {
  const resolvedParams = await searchParams;
  const page = resolvedParams.page ? parseInt(resolvedParams.page) : 1;

  const [{ brands, totalPages }, brandsVisible] = await Promise.all([
    getPaginatedBrands({ page }),
    getSectionVisibility(SYSTEM_SETTING_KEYS.sectionBrandsVisible),
  ]);

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Gestión de marcas" }]} />
      <Title title="Gestión de Marcas" subtitle="Administra las marcas de tu catálogo" />

      <SectionVisibilityToggle
        settingKey={SYSTEM_SETTING_KEYS.sectionBrandsVisible}
        initialVisible={brandsVisible}
        label="Sección Marcas en home"
        description="Controla si la grilla de marcas aparece en la página de inicio"
      />

      <BrandsTableClient brands={brands as any} />

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination totalPages={totalPages} />
        </div>
      )}
    </div>
  );
}
