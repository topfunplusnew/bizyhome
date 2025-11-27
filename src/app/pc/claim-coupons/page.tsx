'use client';

import React, { useState, useEffect } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import useInfiniteScroll from '@/hooks/useInfiniteScroll';
import HomeHead from '@/components/pc/models/homeHead';
import Sidebar from '@/components/pc/models/Sidebar';
import Image from 'next/image';
import Link from 'next/link';
import getHeader from '@/assets/images/coupon/getHeader.png';
import fixedBg from '@/assets/images/coupon/fixed.png';
import percentageBg from '@/assets/images/coupon/percentage.png';
import usedBg from '@/assets/images/coupon/used.png';
import ticketIcon from '@/assets/images/coupon/ticket.svg';
import backendImage from '@/assets/images/coupon/backendImage.png';

interface CouponTemplate {
  id: number;
  name: string;
  description: string;
  value: number;
  type: 'FIXED' | 'PERCENTAGE';
  min_amount?: number;
  max_discount_amount?: number;
  applicable_scope: string;
  scope_values: string[];
  validity_type: string;
  validity_start_time: string;
  validity_end_time: string;
  validity_period?: number;
  status: number;
  claimed?: boolean;
}

interface UserCoupon {
  id: string;
  coupon_template_id: string;
  template: CouponTemplate;
  status: 'unused' | 'used' | 'expired';
  claimed_at: string;
  used_at?: string;
}

export default function ClaimCoupons() {
  const [userCoupons, setUserCoupons] = useState<UserCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingIds, setClaimingIds] = useState<Set<number>>(new Set());

  const {
    items: availableCoupons,
    loading: listLoading,
    loadingMore,
    setItems,
  } = useInfiniteScroll<CouponTemplate>({
    pageSize: 10,
    loadPage: async (page, pageSize) => {
      const params = new URLSearchParams({
        current: page.toString(),
        page_size: pageSize.toString(),
      });
      const response = await clientFetch(`/y/v1/coupon/templates/available?${params}`);
      if (response.code === 20000) {
        return {
          items: response.data?.list || [],
          total: response.data?.total || 0,
        };
      }
      return { items: [], total: 0 };
    },
    getItemId: c => c.id,
  });

  // 获取用户已领取的优惠券（用于检查是否已领取）
  const fetchUserCoupons = async () => {
    try {
      const params = new URLSearchParams({
        current: '1',
        page_size: '100',
        status: '1',
      });
      const response = await clientFetch(`/y/v1/coupon/users?${params}`);
      if (response.code === 20000) {
        setUserCoupons(response.data?.list || []);
      }
    } catch (error) {
      console.error('获取用户优惠券失败:', error);
    }
  };

  // 领取优惠券
  const claimCoupon = async (couponTemplateId: number) => {
    if (claimingIds.has(couponTemplateId)) return;

    setClaimingIds(prev => new Set(prev).add(couponTemplateId));

    try {
      const response = await clientFetch('/y/v1/coupon/claim', {
        method: 'POST',
        body: { coupon_template_id: couponTemplateId },
      });

      if (response.code === 20000) {
        //乐观更新单条状态
        setItems(prev => prev.map(c => (c.id === couponTemplateId ? { ...c, claimed: true } : c)));
      }
    } catch (error) {
      console.error('领取优惠券失败:', error);
    } finally {
      setClaimingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(couponTemplateId);
        return newSet;
      });
    }
  };

  // 格式化金额（分转元）
  const formatAmount = (amountInCents: number) => {
    return (amountInCents / 100).toFixed(2);
  };

  // 检查优惠券是否已被领取
  const isCouponClaimed = (templateId: number) => {
    return userCoupons.some(coupon => coupon.coupon_template_id === templateId.toString());
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchUserCoupons();
      setLoading(false);
    };
    loadData();
  }, []);

  return (
    <>
      <HomeHead />
      <div className="flex w-full min-h-screen bg-[#070918]">
        <div className="w-[10rem]">
          <Sidebar currentPath={'/pc/claim-coupons'} showLogo={false} />
        </div>
        <div className="flex-1 relative">
          {/* 背景图片 */}
          <div className="absolute inset-0 z-0">
            <Image src={backendImage} alt="背景" fill className="object-cover" priority />
          </div>

          <div className="flex flex-col items-center relative z-10">
            {/* Header区域 */}
            <div className="relative w-full max-w-[1820px] h-[200px] flex items-center justify-center mb-6">
              <Image src={getHeader} alt="领券中心" fill className="object-cover" priority />
            </div>

            {/* 券列表区域 */}
            <div className="w-full pb-8">
              {loading || listLoading ? (
                <div className="flex justify-center items-center h-60">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyan-400 mr-2"></div>
                  <span className="text-gray-300">加载中...</span>
                </div>
              ) : (
                <div className="space-y-6">
                  {availableCoupons.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">暂无可领取的优惠券</div>
                  ) : (
                    <div className="w-full flex justify-center px-[5%]">
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 w-fit max-w-6xl">
                        {availableCoupons.map(coupon => {
                          const claimed = isCouponClaimed(coupon.id);
                          const claiming = claimingIds.has(coupon.id);
                          const isDisabled = claimed || coupon.claimed || coupon.status !== 2;
                          const bgImage = isDisabled
                            ? usedBg
                            : coupon.type === 'FIXED'
                              ? fixedBg
                              : percentageBg;

                          return (
                            <div
                              key={coupon.id}
                              className="relative w-full min-w-[350px] max-w-[390px] h-[150px] group"
                            >
                              <div className="absolute inset-0">
                                <Image
                                  src={bgImage}
                                  alt="券背景"
                                  fill
                                  className="object-contain"
                                  priority
                                />
                              </div>

                              <div className="relative h-full flex">
                                <div className="w-[50%] flex flex-col items-center justify-center">
                                  <div className="text-white text-center">
                                    <div className="text-xs mb-1">
                                      {coupon.type === 'FIXED' ? '优惠券' : '折扣券'}
                                    </div>
                                    <div className="flex items-end justify-center">
                                      <span className="text-4xl font-bold">
                                        {coupon.type === 'FIXED'
                                          ? parseFloat(formatAmount(coupon.value)).toString()
                                          : Math.round(coupon.value * 10)}
                                      </span>
                                      <span className="text-xl mb-1">
                                        {coupon.type === 'FIXED' ? '¥' : '折'}
                                      </span>
                                    </div>
                                    <div className="text-xs mt-1">
                                      {coupon.validity_type === 'DAYS_AFTER_RECEIVE'
                                        ? `领取后${coupon.validity_period || 7}天有效`
                                        : `领取后7天有效`}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex-1 flex items-center py-4 pl-8 pr-6">
                                  <div className="w-full max-w-[130px] space-y-2">
                                    <h3
                                      className="text-base font-bold text-white truncate group relative max-w-full"
                                      title={coupon.name}
                                    >
                                      {coupon.name}
                                      <div className="absolute left-0 top-full mt-1 px-2 py-1 bg-gray-800 text-white text-sm rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 whitespace-nowrap max-w-xs">
                                        {coupon.name}
                                      </div>
                                    </h3>
                                    <p className="text-xs text-white/80 line-clamp-2 max-w-full">
                                      {coupon.description || ''}
                                    </p>
                                    <p className="text-xs text-white/60 truncate max-w-full">
                                      {coupon.min_amount && coupon.min_amount > 0
                                        ? `满 ¥${formatAmount(coupon.min_amount)} 可用`
                                        : '无门槛'}
                                    </p>

                                    <div className="pt-1">
                                      <button
                                        onClick={() => claimCoupon(coupon.id)}
                                        disabled={isDisabled || claiming}
                                        className={`w-28 py-1.5 rounded-full text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                                          isDisabled
                                            ? 'bg-white/30 text-white/50 cursor-not-allowed'
                                            : claiming
                                              ? 'bg-white/50 text-white cursor-not-allowed'
                                              : 'bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:opacity-90'
                                        }`}
                                      >
                                        <Image src={ticketIcon} alt="" width={14} height={14} />
                                        {claimed || coupon.claimed
                                          ? '已领取'
                                          : claiming
                                            ? '领取中...'
                                            : coupon.status !== 2
                                              ? '不可用'
                                              : '立即领取'}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {loadingMore && (
                    <div className="flex justify-center items-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyan-400 mr-3"></div>
                      <span className="text-gray-400">加载更多...</span>
                    </div>
                  )}
                </div>
              )}

              <div className="text-center text-cyan-400 text-sm mt-8">
                优惠券领取后将自动添加到您的账户，
                <Link
                  href="/pc/coupon-center"
                  className="underline hover:text-cyan-300 cursor-pointer transition-colors"
                >
                  前往查看
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
