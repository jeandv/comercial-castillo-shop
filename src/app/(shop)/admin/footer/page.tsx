export const revalidate = 0;

import { getFooterAdminData } from "@/actions";
import { getSectionVisibility } from "@/actions/system-setting/get-section-visibility";
import { BreadcrumbAdmin, Title } from "@/components";
import { SectionVisibilityToggle } from "@/components/admin/SectionVisibilityToggle";
import { SYSTEM_SETTING_KEYS } from "@/lib/settings/system-settings";
import { AdminFooterClient } from "./ui/AdminFooterClient";

export default async function AdminFooterPage() {
  const [data, footerVisible] = await Promise.all([
    getFooterAdminData(),
    getSectionVisibility(SYSTEM_SETTING_KEYS.sectionFooterVisible),
  ]);

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Footer" }]} />
      <Title
        title="Footer"
        subtitle="Administra secciones, enlaces, redes sociales y datos visibles en el pie de página"
      />

      <SectionVisibilityToggle
        settingKey={SYSTEM_SETTING_KEYS.sectionFooterVisible}
        initialVisible={footerVisible}
        label="Footer del sitio"
        description="Oculta o muestra el pie de página completo en todas las páginas"
      />

      <AdminFooterClient
        settings={data.settings}
        sections={data.sections.map((section) => ({
          ...section,
          createdAt: section.createdAt.toISOString(),
          updatedAt: section.updatedAt.toISOString(),
          links: section.links.map((link) => ({
            ...link,
            createdAt: link.createdAt.toISOString(),
            updatedAt: link.updatedAt.toISOString(),
          })),
        }))}
        socialLinks={data.socialLinks.map((link) => ({
          ...link,
          createdAt: link.createdAt.toISOString(),
          updatedAt: link.updatedAt.toISOString(),
          iconUrl: link.iconUrl,
          cloudinaryPublicId: link.cloudinaryPublicId,
        }))}
        categories={data.categories}
        brands={data.brands}
        legalPages={data.legalPages}
        socialPlatformLabels={data.socialPlatformLabels}
      />
    </div>
  );
}
