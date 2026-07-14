'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Autoplay, EffectFade, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { IoChevronBackOutline, IoChevronForwardOutline } from 'react-icons/io5';

import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './home-banner-carousel.css';

export interface HomeBannerCarouselItem {
  id: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  linkUrl: string;
  altText: string;
}

interface Props {
  banners: HomeBannerCarouselItem[];
}

export const HomeBannerCarousel = ({ banners }: Props) => {
  if (banners.length === 0) return null;

  const renderBanner = (
    banner: HomeBannerCarouselItem,
    priority = false,
  ) => (
    <Link
      href={banner.linkUrl}
      className="group relative block h-full w-full overflow-hidden bg-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
    >
      <Image
        src={banner.mobileImageUrl ?? banner.imageUrl}
        alt={banner.altText}
        fill
        priority={priority}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015] md:hidden"
        sizes="100vw"
      />
      <Image
        src={banner.imageUrl}
        alt={banner.altText}
        fill
        priority={priority}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015] hidden md:block"
        sizes="100vw"
      />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/12 via-transparent to-transparent" />
    </Link>
  );

  if (banners.length === 1) {
    return (
      <section className="mb-10 md:mb-12 full-bleed">
        <div className="home-banner-frame">
          {renderBanner(banners[0], true)}
        </div>
      </section>
    );
  }

  return (
    <section className="mb-10 md:mb-12 full-bleed">
      <Swiper
        modules={[Autoplay, EffectFade, Navigation, Pagination]}
        effect="fade"
        loop
        pagination={{ clickable: true }}
        navigation={{
          prevEl: '.home-banner-prev',
          nextEl: '.home-banner-next',
        }}
        autoplay={{
          delay: 5200,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        speed={650}
        className="home-banner-frame home-banner-swiper"
      >
        <button
          type="button"
          className="home-banner-nav home-banner-prev"
          aria-label="Banner anterior"
        >
          <IoChevronBackOutline size={22} />
        </button>
        <button
          type="button"
          className="home-banner-nav home-banner-next"
          aria-label="Banner siguiente"
        >
          <IoChevronForwardOutline size={22} />
        </button>

        {banners.map((banner, index) => (
          <SwiperSlide key={banner.id}>
            {renderBanner(banner, index === 0)}
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
};
