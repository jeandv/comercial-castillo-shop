import { getContactSettings, getFaqCategories, getLegalPages } from "@/actions";
import { getSectionVisibility } from "@/actions/system-setting/get-section-visibility";
import { BreadcrumbAdmin, Title } from "@/components";
import { SectionVisibilityToggle } from "@/components/admin/SectionVisibilityToggle";
import { LEGAL_PAGES } from "@/lib/legal/legal-pages";
import { SYSTEM_SETTING_KEYS } from "@/lib/settings/system-settings";
import { AdminLegalesClient } from "./ui/AdminLegalesClient";

export default async function AdminLegalesPage() {
  const [legalPages, faqCategories, contactSettings, legalesVisible] = await Promise.all([
    getLegalPages(),
    getFaqCategories(false),
    getContactSettings(),
    getSectionVisibility(SYSTEM_SETTING_KEYS.sectionLegalesVisible),
  ]);

  const mergedLegalPages = LEGAL_PAGES.map((page) => {
    const dbPage = legalPages.find((item) => item.slug === page.slug);
    return {
      id: dbPage?.id,
      slug: page.slug,
      title: dbPage?.title ?? page.title,
      content: dbPage?.content ?? "",
      metaTitle: dbPage?.metaTitle ?? page.metaTitle,
      metaDescription: dbPage?.metaDescription ?? page.metaDescription,
      isPublished: dbPage?.isPublished ?? true,
    };
  });

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: "Legales y FAQ" }]} />
      <Title
        title="Legales y FAQ"
        subtitle="Administra políticas, preguntas frecuentes y canales de contacto"
      />

      <SectionVisibilityToggle
        settingKey={SYSTEM_SETTING_KEYS.sectionLegalesVisible}
        initialVisible={legalesVisible}
        label="Sección Legal"
        description="Oculta o muestra las páginas de políticas y sus links en el footer"
      />

      <AdminLegalesClient
        legalPages={mergedLegalPages}
        faqCategories={faqCategories}
        contactSettings={contactSettings}
      />
    </div>
  );
}
