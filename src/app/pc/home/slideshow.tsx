'use client';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { BannerService, useBannerStore } from '@/services/bannerService';
import Image from 'next/image';
export default function Slideshow() {
  const { homeTopBanners } = useBannerStore();
  const isLoop = Boolean(homeTopBanners.length > 3);
  return (
    <>
      {homeTopBanners.length > 0 && (
        <Swiper
          modules={[Navigation, Pagination]}
          loop={isLoop}
          centeredSlides={isLoop}
          slidesPerView={isLoop ? 1.4 : homeTopBanners.length}
          spaceBetween={16}
          navigation={isLoop}
          pagination={
            isLoop
              ? {
                  clickable: true,
                }
              : false
          }
          autoplay={{
            delay: BannerService.getCarouselInterval(homeTopBanners),
          }}
          className="w-full h-[200px] mt-[42px]"
        >
          {homeTopBanners.map(banner => {
            return (
              <SwiperSlide key={banner.id}>
                <div
                  className="h-[200px] cursor-pointer"
                  onClick={() => BannerService.handleBannerClick(banner)}
                >
                  <Image
                    src={banner.image_url}
                    alt={banner.image_url}
                    fill
                    style={{ objectFit: 'cover' }}
                    className="rounded-2xl overflow-hidden"
                  ></Image>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      )}

      <style jsx global>
        {`

          /* 导航背景 */
          .swiper-button-prev,
          .swiper-button-next {
            background: #F1F5F9;
            width: 38px;
            height: 38px;
            border-radius: 20px;
            border: 1px solid #334155
            transition: all 0.3s ease;
          }
          .swiper-button-prev {
            left: var(--swiper-navigation-sides-offset, 120px);
          }
          .swiper-button-next {
            right: var(--swiper-navigation-sides-offset, 120px);
          }

          /* 导航箭头 */
          .swiper-button-prev:after,
          .swiper-button-next:after {
            color: #64748b;
            font-size: 13px;
            font-weight: bold;
          }
          /* 分页 */
          .swiper-horizontal > .swiper-pagination-bullets .swiper-pagination-bullet, .swiper-pagination-horizontal.swiper-pagination-bullets .swiper-pagination-bullet  {
            margin: 0 var(--swiper-pagination-bullet-horizontal-gap, 2.5px);
          }
          .swiper-slide-prev,
          .swiper-slide-next {
            opacity: 0.4;
            position: relative;
          }
         
          .swiper-pagination-bullet {
            width: 6px;
            height: 6px;
            background: #94A3B8;
            border-radius: 9px;
          }

          .swiper-pagination-bullet-active {
            width: 6px;
            height: 6px;
            background: #F8FAFC;
            border-radius: 9px;
          }
        `}
      </style>
    </>
  );
}
