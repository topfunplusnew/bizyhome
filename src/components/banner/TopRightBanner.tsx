'use client';

import React, { useState, useEffect } from 'react';
import { Banner } from '@/types/banner';
import { BannerService } from '@/services/bannerService';

interface TopRightBannerProps {
  banners: Banner[];
  className?: string;
}

export default function TopRightBanner({ banners, className = '' }: TopRightBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible] = useState(true);

  const currentBanner = banners[currentIndex];
  const shouldCarousel = banners.length > 1;
  const interval = BannerService.getCarouselInterval(banners);

  // 轮播逻辑
  useEffect(() => {
    if (!shouldCarousel || !interval) return;

    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % banners.length);
    }, interval);

    return () => clearInterval(timer);
  }, [shouldCarousel, interval, banners.length]);

  // 处理关闭
  // const handleClose = () => {
  //   setIsVisible(false);
  // };

  // 处理banner点击
  const handleBannerClick = () => {
    BannerService.handleBannerClick(currentBanner);
  };

  if (!currentBanner || !isVisible) return null;

  return (
    <div className={`hidden lg:block ${className}`}>
      <div className="relative rounded-lg shadow-lg overflow-hidden w-auto h-auto">
        {/* 关闭按钮 */}

        {/* Banner图片 */}
        <div className="cursor-pointer" onClick={handleBannerClick}>
          <img
            src={currentBanner.image_url}
            alt={currentBanner.title}
            className="w-full h-auto"
            loading="lazy"
          />
        </div>

        {/* 轮播指示器 */}
        {shouldCarousel && (
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                }`}
              />
            ))}
          </div>
        )}

        {/* 左右切换按钮（仅多条时显示） */}
        {shouldCarousel && (
          <>
            <button
              onClick={() => setCurrentIndex(prev => (prev - 1 + banners.length) % banners.length)}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-black bg-opacity-20 hover:bg-opacity-40 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              onClick={() => setCurrentIndex(prev => (prev + 1) % banners.length)}
              className="absolute right-8 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-black bg-opacity-20 hover:bg-opacity-40 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
