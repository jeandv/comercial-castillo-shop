import { getActiveHomeBanners } from '@/actions';
import { HomeBannerCarousel } from './HomeBannerCarousel';

export const HomeBannerCarouselAsync = async () => {
  const banners = await getActiveHomeBanners();

  if (banners.length === 0) return null;

  return (
    <HomeBannerCarousel
      banners={banners.map((banner) => ({
        id: banner.id,
        imageUrl: banner.imageUrl,
        mobileImageUrl: banner.mobileImageUrl,
        linkUrl: banner.linkUrl,
        altText: banner.altText,
      }))}
    />
  );
};
