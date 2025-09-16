'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Banner } from '@/types/banner';
import { BannerService } from '@/services/bannerService';
import bannerImage from '@/assets/images/bannerImage.png';
import bannerBackground from '@/assets/images/bannerBackground.png';
import logo from '@/assets/images/logo.png';

interface LoginPopupBannerProps {
  banners: Banner[];
  onClose: () => void;
}

export default function LoginPopupBanner({ banners, onClose }: LoginPopupBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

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
  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300); // 等待动画完成
  };

  // 处理banner点击
  const handleBannerClick = () => {
    BannerService.handleBannerClick(currentBanner);
  };

  if (!currentBanner) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity duration-300 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={handleClose}
      />

      {/* 弹框内容 */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        <div
          className="relative w-[800px] h-[400px] px-6 rounded-lg border-l overflow-visible"
          style={{
            background:
              'linear-gradient(241.1deg, rgba(53, 0, 156, 0.6) 0%, rgba(0, 0, 0, 0.6) 100%)',
          }}
        >
          {/* 右上角装饰图片 */}
          <div className="absolute -top-[96px] -right-[73px] z-20">
            <div className="relative w-[298px] h-[228px]">
              <Image
                src={bannerBackground}
                alt="背景装饰"
                width={298}
                height={228}
                className="absolute inset-0"
              />
              <Image
                src={bannerImage}
                alt="前景装饰"
                width={155}
                height={155}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
              />
            </div>
          </div>

          {/* 关闭按钮 */}
          <button
            onClick={handleClose}
            className="absolute -top-[96px] -right-[20px] z-30 w-8 h-8 bg-black bg-opacity-20 hover:bg-opacity-40 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* 网站Logo */}
          <div className="absolute top-6 left-6 z-30">
            <Image src={logo} alt="网站Logo" width={100} height={100} className="object-contain" />
          </div>

          {/* 弹框内容区域 */}
          <div className="flex flex-col h-[400px] p-6 gap-3 pt-20">
            {/* 标题 */}
            <h2 className="text-2xl font-bold text-white text-center">{currentBanner.title}</h2>

            {/* 内容文本 */}
            {currentBanner.content && (
              <div className="flex-1">
                <p className="text-white/90 text-base leading-relaxed whitespace-pre-line text-center">
                  {currentBanner.content}
                </p>
              </div>
            )}

            {/* Banner图片 */}
            {currentBanner.image_url && (
              <div className="flex-1 flex items-center justify-center">
                <img
                  key={currentIndex}
                  src={currentBanner.image_url}
                  alt={currentBanner.title}
                  className="w-[700px] h-[200px] object-contain rounded-lg transition-all duration-500 ease-in-out"
                  loading="lazy"
                />
              </div>
            )}

            {/* 点击领取按钮 */}
            <button
              onClick={handleBannerClick}
              className="w-[232px] h-[44px] mb-5 mx-auto text-white font-semibold rounded-[30px] transition-all duration-200 text-base"
              style={{
                background:
                  'linear-gradient(90deg, #6E29F6 29.81%, #9050FF 100%), linear-gradient(0deg, rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.2))',
              }}
            >
              点击领取
            </button>
          </div>

          {/* 轮播指示器 */}
          {shouldCarousel && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
