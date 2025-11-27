'use client';

import React, { useState, useEffect } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import { useRouter } from 'next/navigation';
import useInfiniteScroll from '@/hooks/useInfiniteScroll';
import HomeHead from '@/components/pc/models/homeHead';
import Sidebar from '@/components/pc/models/Sidebar';
import Image from 'next/image';
import myHeader from '@/assets/images/coupon/myHeader.svg';
import fixedBg from '@/assets/images/coupon/fixed.png';
import percentageBg from '@/assets/images/coupon/percentage.png';
import usedBg from '@/assets/images/coupon/used.png';
import ticketIcon from '@/assets/images/coupon/ticket.svg';
import backendImage from '@/assets/images/coupon/backendImage.png';
import { formatDateYYYYMMDD } from '@/lib/utils';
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
  id: string | number;
  coupon_template_id?: string;
  template: CouponTemplate;
  status: number; // 1(未使用), 2(已使用), 3(已过期)
  claimed_at?: string;
  used_at?: string;
  expire_time?: string;
}

export default function CouponCenter() {
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<number>(1); // 默认显示未使用
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;
  const router = useRouter();

  const {
    items: userCoupons,
    loading: listLoading,
    loadingMore,
    reload,
  } = useInfiniteScroll<UserCoupon>({
    pageSize,
    loadPage: async () => {
      const response = await clientFetch(`/y/v1/coupon/users`);
      if (response.code === 20000) {
        const bucket = response.data?.coupons?.[String(statusFilter)] || {};
        const list = bucket.list || [];
        const total = typeof bucket.total === 'number' ? bucket.total : list.length || 0;
        setTotalCount(total);
        return {
          items: list,
          total,
          hasMore: false,
        };
      }
      return { items: [], total: 0, hasMore: false };
    },
    getItemId: uc => uc.id,
  });

  // 切换状态，仅更新筛选值
  const handleStatusChange = (status: number) => {
    setStatusFilter(status);
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await reload();
      setLoading(false);
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 监听状态变更，触发重新加载，避免闭包导致用到旧的 status
  useEffect(() => {
    const run = async () => {
      setTotalCount(0);
      setLoading(true);
      await reload();
      setLoading(false);
    };
    run();
  }, [statusFilter, reload]);

  return (
    <>
      <HomeHead />
      <div className="flex w-full min-h-screen bg-[#070918]">
        <div className="w-[10rem]">
          <Sidebar currentPath={'/pc/coupon-center'} showLogo={false} />
        </div>
        <div className="flex-1 relative">
          {/* 背景图片 */}
          <div className="absolute inset-0 z-0">
            <Image src={backendImage} alt="背景" fill className="object-cover" priority />
          </div>

          <div className="flex flex-col items-center relative z-10">
            {/* Header区域 */}
            <div className="relative w-full max-w-[1820px] h-[200px] flex items-center justify-center mb-6">
              <Image src={myHeader} alt="我的优惠券" fill className="object-cover" priority />
            </div>

            {/* 内容区域 */}
            <div className="w-full pb-8">
              <div className="mb-6 flex items-center justify-center">
                <div className="flex border-b border-gray-700/50">
                  <button
                    onClick={() => handleStatusChange(1)}
                    className={`px-0 py-3 mr-8 text-base font-medium relative transition-colors duration-200 ${
                      statusFilter === 1
                        ? 'text-white border-b-2 border-violet-500'
                        : 'text-gray-400 hover:text-gray-300'
                    }`}
                  >
                    未使用{' '}
                    {statusFilter === 1 && totalCount > 0 && (
                      <span className="ml-1">{totalCount}</span>
                    )}
                  </button>
                  <button
                    onClick={() => handleStatusChange(2)}
                    className={`px-0 py-3 mr-8 text-base font-medium relative transition-colors duration-200 ${
                      statusFilter === 2
                        ? 'text-white border-b-2 border-violet-500'
                        : 'text-gray-400 hover:text-gray-300'
                    }`}
                  >
                    已使用{' '}
                    {statusFilter === 2 && totalCount > 0 && (
                      <span className="ml-1">{totalCount}</span>
                    )}
                  </button>
                  <button
                    onClick={() => handleStatusChange(3)}
                    className={`px-0 py-3 mr-8 text-base font-medium relative transition-colors duration-200 ${
                      statusFilter === 3
                        ? 'text-white border-b-2 border-violet-500'
                        : 'text-gray-400 hover:text-gray-300'
                    }`}
                  >
                    已过期{' '}
                    {statusFilter === 3 && totalCount > 0 && (
                      <span className="ml-1">{totalCount}</span>
                    )}
                  </button>
                </div>
              </div>

              {/* 列表/加载状态 */}
              {loading || listLoading ? (
                <div className="flex justify-center items-center h-60">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cyan-400 mr-2"></div>
                  <span className="text-gray-300">加载中...</span>
                </div>
              ) : (
                <div className="space-y-6">
                  {userCoupons.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">暂无数据</div>
                  ) : (
                    <div className="w-full flex justify-center px-[5%]">
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 w-fit max-w-6xl">
                        {userCoupons.map(userCoupon => {
                          const { template } = userCoupon;
                          const isUsed = userCoupon.status === 2;
                          const isExpired = userCoupon.status === 3;
                          const isDisabled = isUsed || isExpired;
                          const bgImage = isDisabled
                            ? usedBg
                            : template.type === 'FIXED'
                              ? fixedBg
                              : percentageBg;

                          return (
                            <div
                              key={userCoupon.id}
                              className="relative w-full min-w-[350px] max-w-[390px] h-[150px] group"
                            >
                              {/* 券背景 */}
                              <div className="absolute inset-0">
                                <Image
                                  src={bgImage}
                                  alt="券背景"
                                  fill
                                  className="object-contain"
                                  priority
                                />
                              </div>

                              {/* 券内容 */}
                              <div className="relative h-full flex">
                                {/* 左侧：金额展示区 */}
                                <div className="w-[50%] flex flex-col items-center justify-center">
                                  <div className="text-white text-center">
                                    <div className="text-xs mb-1">
                                      {template.type === 'FIXED' ? '优惠券' : '折扣券'}
                                    </div>
                                    <div className="flex items-end justify-center">
                                      <span className="text-4xl font-bold">
                                        {template.type === 'FIXED'
                                          ? template.value / 100
                                          : Math.round(template.value * 10)}
                                      </span>
                                      <span className="text-xl mb-1">
                                        {template.type === 'FIXED' ? '¥' : '折'}
                                      </span>
                                    </div>
                                    <div className="text-xs mt-1">
                                      {template.validity_type === 'DAYS_AFTER_RECEIVE'
                                        ? `领取后${template.validity_period || 7}天有效`
                                        : `领取后7天有效`}
                                    </div>
                                    {userCoupon.expire_time && (
                                      <div className="text-xs mt-1">
                                        {`${formatDateYYYYMMDD(userCoupon.expire_time)}后过期`}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                {/* 右侧：详细信息区 */}
                                <div className="flex-1 flex items-center py-4 pl-8 pr-6">
                                  <div className="w-full max-w-[130px] space-y-2">
                                    <div className="flex items-center gap-2">
                                      <h3
                                        className="text-base font-bold text-white truncate flex-1 group relative"
                                        title={template.name}
                                      >
                                        {template.name}
                                        <div className="absolute left-0 top-full mt-1 px-2 py-1 bg-gray-800 text-white text-sm rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 whitespace-nowrap max-w-xs">
                                          {template.name}
                                        </div>
                                      </h3>
                                    </div>
                                    <p className="text-xs text-white/80 line-clamp-2 max-w-full">
                                      {template.description ||
                                        (template.type === 'PERCENTAGE'
                                          ? template.max_discount_amount
                                            ? `金币充值 ${Math.round(template.value * 10)} 折，最多折${(template.max_discount_amount / 100).toFixed(2)}元`
                                            : `金币充值 ${Math.round(template.value * 10)} 折，最多折10元`
                                          : ``)}
                                    </p>
                                    <p className="text-xs text-white/60 truncate max-w-full">
                                      {template.min_amount && template.min_amount > 0
                                        ? `满 ¥${(template.min_amount / 100).toFixed(2)} 可用`
                                        : '无门槛'}
                                    </p>

                                    {/* 按钮 */}
                                    {!isDisabled && (
                                      <div className="pt-1">
                                        <button
                                          onClick={() => router.push(`/user/topup`)}
                                          className="w-28 py-1.5 rounded-full text-xs font-medium transition-all flex items-center justify-center gap-1.5 bg-gradient-to-r from-purple-500 to-cyan-500 text-white hover:opacity-90"
                                        >
                                          <Image src={ticketIcon} alt="" width={14} height={14} />
                                          立即使用
                                        </button>
                                      </div>
                                    )}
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
