export const revalidate = 0;

import { getHomeBanners } from '@/actions';
import { getSectionVisibility } from '@/actions/system-setting/get-section-visibility';
import { BreadcrumbAdmin, Title } from '@/components';
import { SectionVisibilityToggle } from '@/components/admin/SectionVisibilityToggle';
import { SYSTEM_SETTING_KEYS } from '@/lib/settings/system-settings';
import { HomeBannersManager } from './ui/HomeBannersManager';

export default async function HomeBannersPage() {
  const [banners, bannersVisible, recentlyViewedVisible] = await Promise.all([
    getHomeBanners(),
    getSectionVisibility(SYSTEM_SETTING_KEYS.sectionBannersVisible),
    getSectionVisibility(SYSTEM_SETTING_KEYS.sectionRecentlyViewedVisible),
  ]);

  return (
    <div className="animate-fade-in pb-10">
      <BreadcrumbAdmin items={[{ label: 'Banners de home' }]} />
      <Title
        title="Banners de Home"
        subtitle="Administra las imágenes principales del carrusel de inicio"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SectionVisibilityToggle
          settingKey={SYSTEM_SETTING_KEYS.sectionBannersVisible}
          initialVisible={bannersVisible}
          label="Carrusel de banners"
          description="Visible en la página de inicio"
        />
        <SectionVisibilityToggle
          settingKey={SYSTEM_SETTING_KEYS.sectionRecentlyViewedVisible}
          initialVisible={recentlyViewedVisible}
          label="Últimas vistas"
          description="Productos vistos recientemente"
        />
      </div>

      <HomeBannersManager
        banners={banners.map((banner) => ({
          id: banner.id,
          imageUrl: banner.imageUrl,
          mobileImageUrl: banner.mobileImageUrl,
          linkUrl: banner.linkUrl,
          altText: banner.altText,
          order: banner.order,
          isActive: banner.isActive,
          createdAt: banner.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
