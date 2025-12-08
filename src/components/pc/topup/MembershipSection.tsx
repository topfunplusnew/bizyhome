'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import checkCircle from '@/assets/images/user_level/checkCircle.svg';
import vipProductIcon from '@/assets/images/user_level/vipProductIcon.svg';
import { highlightNumbers } from '@/utils/reactUtils';
import { formatYuanNoFenFromCents } from '@/lib/utils';

interface MembershipSectionProps {
  products: any[];
  activeIndex: number;
  onSelect: (index: number) => void;
  selectedCoupon: any;
  onOpenCouponModal: () => void;
  getFinalPrice: () => number;
  onBuy: () => void;
  getCurrentProduct: () => any;
  isPreChecking: boolean;
}

export default function MembershipSection({
  products,
  activeIndex,
  onSelect,
  selectedCoupon,
  onOpenCouponModal,
  onBuy,
  getCurrentProduct,
  isPreChecking,
}: MembershipSectionProps) {
  const router = useRouter();

  return (
    <>
      <div className="w-full flex justify-center mb-4">
        <div
          className="flex items-center justify-center gap-2 rounded-[22px]"
          style={{
            minWidth: 104,
            height: 44,
            padding: '8px 24px',
            backgroundColor: '#1E293B',
            opacity: 1,
          }}
        >
          <span className="text-white text-sm">单月会员</span>
        </div>
      </div>
      <div className="flex justify-center gap-10 w-full">
        <div className="w-[360px]">
          <div className="bg-slate-800/50 border border-slate-600 p-6 rounded-[20px] h-[330px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white">免费版</h3>
            </div>
            <div className="text-sm text-gray-300 mb-4 line-clamp-2 min-h-[2.5rem]">
              免费使用，高质量的设计体验
            </div>
            <div className="mb-4">
              <div className="text-3xl font-bold text-white">¥ 0</div>
            </div>
            <div className="w-full h-px my-6 bg-gradient-to-r from-transparent via-white to-transparent" />
            <div className="flex items-start gap-2 mb-2">
              <Image
                src={checkCircle}
                width={20}
                height={20}
                alt="check"
                className="flex-shrink-0 mt-0.5"
              />
              <div className="text-base font-medium text-white">
                {highlightNumbers('每月可获得30000银币')}
              </div>
            </div>
            <div className="flex items-start gap-2 mt-3">
              <Image
                src={checkCircle}
                width={20}
                height={20}
                alt="check"
                className="flex-shrink-0 mt-0.5"
              />
              <div className="text-sm text-gray-400">约可生成1000张图片或80个标准视频</div>
            </div>
          </div>
        </div>

        {products.map((item, index) => (
          <div key={index} className="w-[360px]">
            <div
              className={`relative p-6 cursor-pointer transition-all duration-300 overflow-hidden h-[330px] rounded-[20px] ${
                activeIndex === index
                  ? 'shadow-[0_0_20px_rgba(139,92,246,0.6)]'
                  : 'border-[3px] border-violet-400/30 hover:border-[#6E29F6]'
              }`}
              style={{ backgroundColor: activeIndex === index ? '#5d25be' : '#100a3e' }}
              onClick={() => onSelect(index)}
            >
              {item.discount_tag && (
                <div className="absolute top-0 right-0 pointer-events-none">
                  <div
                    className="absolute top-0 right-0"
                    style={{
                      width: 0,
                      height: 0,
                      borderStyle: 'solid',
                      borderWidth: '0 80px 80px 0',
                      borderColor: 'transparent #DC2626 transparent transparent',
                    }}
                  />
                  <div
                    className="absolute text-white text-xs font-medium whitespace-nowrap"
                    style={{
                      top: '18px',
                      right: '8px',
                      transform: 'rotate(45deg)',
                      transformOrigin: 'center',
                    }}
                  >
                    {item.discount_tag}
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3 mb-4">
                <Image src={vipProductIcon} width={32} height={32} alt="VIP" />
                <h3 className="text-xl font-semibold text-white">{item.name}</h3>
              </div>
              <div className="text-sm text-violet-200 mb-4 line-clamp-2 min-h-[2.5rem]">
                {item.slogan || ''}
              </div>
              <div className="mb-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-white">
                    ¥ {formatYuanNoFenFromCents(item.price)}
                  </span>
                  {item.original_price !== item.price && (
                    <span className="text-sm text-violet-200 line-through">
                      ¥ {formatYuanNoFenFromCents(item.original_price)}
                    </span>
                  )}
                </div>
              </div>
              <div className="w-full h-px my-6 bg-gradient-to-r from-transparent via-white to-transparent" />
              {item.benefits_desc && (
                <div className="flex items-start gap-2 mb-2">
                  <Image
                    src={checkCircle}
                    width={20}
                    height={20}
                    alt="check"
                    className="flex-shrink-0 mt-0.5"
                  />
                  <div className="text-base font-medium text-white">
                    {highlightNumbers(item.benefits_desc)}
                  </div>
                </div>
              )}
              {item.sub_benefits_desc && (
                <div className="flex items-start gap-2 mt-3">
                  <Image
                    src={checkCircle}
                    width={20}
                    height={20}
                    alt="check"
                    className="flex-shrink-0 mt-0.5"
                  />
                  <div className="text-sm text-violet-200">{item.sub_benefits_desc}</div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {products.length > 0 && (
        <div className="mt-8 w-full max-w-[1140px] mx-auto">
          <div
            className="flex items-center justify-end p-4 bg-violet-700/10 rounded-lg mb-4 cursor-pointer hover:bg-violet-700/20 transition-colors"
            onClick={() => {
              const p = getCurrentProduct();
              if (p?.available_coupons && p.available_coupons.length > 0) {
                onOpenCouponModal();
              }
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-white font-medium">优惠券</span>
              {selectedCoupon ? (
                <span className="text-[#d48806] font-medium">
                  减 ¥ {(selectedCoupon.discount / 100).toFixed(2)}
                </span>
              ) : (
                <>
                  <span className="text-gray-400 text-sm">
                    {getCurrentProduct()?.available_coupons &&
                    getCurrentProduct().available_coupons.length > 0
                      ? '选择优惠券'
                      : '暂无可用优惠券'}
                  </span>
                  {(!getCurrentProduct()?.available_coupons ||
                    getCurrentProduct().available_coupons.length === 0) && (
                    <button
                      className="ml-3 px-6 py-2 text-white text-sm font-medium rounded-[30px] hover:opacity-90 transition-opacity"
                      style={{
                        background: 'linear-gradient(90deg, #6E29F6 29.81%, #02F6F7 100%)',
                      }}
                      onClick={e => {
                        e.stopPropagation();
                        router.push('/claim-coupons');
                      }}
                    >
                      去领券
                    </button>
                  )}
                </>
              )}
            </div>
            <svg
              className="w-5 h-5 text-gray-400 ml-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>

          <div
            className="flex justify-end py-4 px-6 rounded-[10px]"
            style={{ backgroundColor: '#16082c' }}
          >
            <div className="flex items-center gap-4">
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-gray-400">实付款：</span>
                <span className="text-[#d48806] text-[32px] font-bold">
                  ¥&nbsp;
                  {formatYuanNoFenFromCents(
                    selectedCoupon
                      ? selectedCoupon.discounted_price
                      : getCurrentProduct()?.price || 0
                  )}
                </span>
                {selectedCoupon && (
                  <span className="text-sm text-gray-400 line-through">
                    ¥ {formatYuanNoFenFromCents(getCurrentProduct().price)}
                  </span>
                )}
              </div>
              <Button
                className="rounded-[20px] bg-violet-700 text-white px-8 hover:bg-violet-700/85 h-12"
                disabled={isPreChecking}
                onClick={onBuy}
              >
                {isPreChecking ? (
                  <span className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                    检查中...
                  </span>
                ) : (
                  '立即购买'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
