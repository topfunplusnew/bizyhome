'use client';
// import HomeFoot from "@/components/pc/models/homeFoot";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { clientFetch } from '@/utils/clientFetch';
import { usePaymentStatus } from '@/hooks/use-payment-status';
import { eventManager } from '@/lib/eventManager';
import { vConfirm } from '@/components/vConfirm';
import { highlightNumbers } from '@/utils/reactUtils';
import MembershipPurchaseDialog from '@/components/pc/topup/MembershipPurchaseDialog';
import CoinPurchaseDialog from '@/components/pc/topup/CoinPurchaseDialog';
import MembershipDescription from '@/components/pc/topup/MembershipDescription';
import CoinDescription from '@/components/pc/topup/CoinDescription';
import MembershipBenefitsTable from '@/components/pc/topup/MembershipBenefitsTable';
import CouponSelectModal from '@/components/pc/topup/CouponSelectModal';
import { useUserStore } from '@/store/userStore';
import { useSearchParams } from 'next/navigation';
import TabsHeader from '@/components/pc/topup/TabsHeader';
import MembershipSection from '@/components/pc/topup/MembershipSection';
import CoinsSection from '@/components/pc/topup/CoinsSection';
import Cookies from 'js-cookie';
// import { useAuthStore } from '@/store/authStore';
export default function TopUpPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [subProducts, setSubProducts] = useState<any[]>([]);
  const [benefitsCompareData, setBenefitsCompareData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'membership' | 'coins'>('membership');
  const [activeIndex, setActiveIndex] = useState(0);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showCoinConfirmDialog, setShowCoinConfirmDialog] = useState(false);
  const [selectedMembership, setSelectedMembership] = useState<any>(null);
  const [selectedCoin, setSelectedCoin] = useState<any>(null);
  const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [preCheckData, setPreCheckData] = useState<any>(null);
  const [isPreChecking, setIsPreChecking] = useState(false);
  const { toast } = useToast();
  const { metadata: userMetadata, fetchUserMetadata } = useUserStore();
  const [lastOrderType, setLastOrderType] = useState<'membership' | 'coins' | null>(null);
  const searchParams = useSearchParams();
  // const { setAuthenticated } = useAuthStore();
  // 获取产品列表（返回获取到的数据）
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);

      // 并发请求两个类型的产品和会员权益对比数据
      const [coinResponse, membershipResponse, compareResponse] = await Promise.all([
        clientFetch('/y/v1/products?type=coin', {
          method: 'GET',
        }),
        clientFetch('/y/v1/products?type=user_level', {
          method: 'GET',
        }),
        clientFetch('/y/v1/products/compare_user_level', {
          method: 'GET',
        }),
      ]);

      // 处理金币产品
      const productList = coinResponse?.data?.products || [];
      console.log(productList, 'pro');
      setProducts(productList);

      // 处理会员产品
      const subProductList = membershipResponse?.data?.products || [];
      setSubProducts(subProductList);

      // 处理会员权益对比数据
      if (compareResponse?.data) {
        setBenefitsCompareData(compareResponse.data);
      }

      return { productList, subProductList };
    } catch (_error) {
      console.error('获取产品列表失败:', _error);
      return { productList: [], subProductList: [] };
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const paymentCallbacks = useMemo(
    () => ({
      onSuccess: async () => {
        toast({
          title: '支付成功',
          className: 'bg-green-500/60 text-white border-green-600',
          duration: 3000,
        });
        // 只有BZ币支付成功才触发"我的BZ币"弹框
        if (showCoinConfirmDialog) {
          eventManager.emit('user:update');
        }

        // 关闭确认弹窗
        setShowConfirmDialog(false);
        setShowCoinConfirmDialog(false);
        setSelectedMembership(null);
        setSelectedCoin(null);

        // 重新获取产品列表以更新优惠券信息
        const { productList, subProductList } = await fetchProducts();

        // 更新当前选中产品的优惠券
        const currentProducts = activeTab === 'membership' ? subProductList : productList;
        if (currentProducts[activeIndex]) {
          const currentProduct = currentProducts[activeIndex];
          if (currentProduct.best_coupon) {
            setSelectedCoupon(currentProduct.best_coupon);
          } else {
            setSelectedCoupon(null);
          }
        }
      },
    }),
    [toast, showCoinConfirmDialog, fetchProducts, activeTab, activeIndex]
  );

  const payment = usePaymentStatus(paymentCallbacks);

  // 当支付结果弹窗关闭且状态为成功时，只有BZ币支付才兜底触发"我的BZ币"弹框
  useEffect(() => {
    if (!payment.showResult && payment.status === 'success' && lastOrderType === 'coins') {
      eventManager.emit('user:update');
      setLastOrderType(null);
    }
  }, [payment.showResult, payment.status, lastOrderType]);

  // 根据当前tab获取对应的产品列表
  const getCurrentProducts = useCallback(() => {
    return activeTab === 'membership' ? subProducts : products;
  }, [activeTab, subProducts, products]);

  const handleAmount = useCallback(
    (index: number) => {
      const list = getCurrentProducts();
      const prev = list[activeIndex];
      const next = list[index];
      setActiveIndex(index);
      if (!next) return;
      // 仅在切换到不同商品时自动选择最合适优惠券
      if (!prev || prev.id !== next.id) {
        setSelectedCoupon(next.best_coupon || null);
      }
    },
    [getCurrentProducts, activeIndex]
  );

  // 计算最终价格
  const getFinalPrice = useCallback(() => {
    const currentProducts = getCurrentProducts();
    if (!currentProducts[activeIndex]) return 0;

    const product = currentProducts[activeIndex];
    if (selectedCoupon) {
      return selectedCoupon.discounted_price / 100;
    }
    return product.price / 100;
  }, [getCurrentProducts, activeIndex, selectedCoupon]);

  // 获取当前选中产品
  const getCurrentProduct = useCallback(() => {
    const currentProducts = getCurrentProducts();
    return currentProducts[activeIndex] || null;
  }, [getCurrentProducts, activeIndex]);

  // 处理优惠券选择
  const handleCouponSelect = useCallback((coupon: any) => {
    setSelectedCoupon(coupon);
    setShowCouponModal(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'coins') setActiveTab('coins');
    else if (tab === 'membership') setActiveTab('membership');
  }, []);

  // 处理来自插件的临时登录 token（tmp_auth）
  useEffect(() => {
    const tmpToken = searchParams.get('tmp_auth');
    if (!tmpToken) return;
    const handleTmpTokenLogin = async () => {
      try {
        const userInfoResp = await clientFetch('/x/v1/auth/userinfo', {
          method: 'GET',
          param: { tmp_auth: tmpToken },
          skipShowErrorToast: true,
          credentials: 'omit',
        });
        const userMetadataTmp = await fetchUserMetadata();
        const remoteUserId = userInfoResp?.data?.user_id || null;
        console.log(userMetadataTmp, 'token', userInfoResp);
        if (userMetadataTmp?.id == null) {
          const res = await clientFetch('/x/v1/auth/plugin_tmp_token_auth', {
            method: 'POST',
            body: { tmp_auth: tmpToken },
            credentials: 'omit',
          });
          Cookies.set('auth_token', res.data.token as string, {
            expires: 30,
          });
          // setAuthenticated(!!res.data.token);
          await fetchUserMetadata(true);
          eventManager.emit('user:update', { skipWalletDialog: true });
          window.location.reload();
          toast({
            title: `已为您登录插件账号`,
            className: 'bg-green-500/60 text-white border-green-600',
            duration: 3000,
          });
          return;
        }

        if (userMetadataTmp?.id === remoteUserId) {
          return;
        }

        const confirmed = await vConfirm('您在插件登录的账号与当前不一致，是否切换用户？', {
          confirmText: '切换用户',
          cancelText: '取消',
          isClickMode: false,
        });
        if (!confirmed) return;

        const res = await clientFetch('/x/v1/auth/plugin_tmp_token_auth', {
          method: 'POST',
          body: { tmp_auth: tmpToken },
          credentials: 'omit',
        });
        Cookies.set('auth_token', res.data.token as string, {
          expires: 30,
        });
        await fetchUserMetadata(true);
        eventManager.emit('user:update', { skipWalletDialog: true });
        toast({
          title: '已为您登录插件账号',
          className: 'bg-green-500/60 text-white border-green-600',
          duration: 3000,
        });
      } catch (error) {
        console.error('处理 tmp_auth 登录失败:', error);
      }
    };

    handleTmpTokenLogin();
  }, []);

  // 订单预检查
  const handlePreCheck = useCallback(
    async (product: any, coupon: any = null) => {
      setIsPreChecking(true);
      try {
        const finalPrice = coupon ? coupon.discounted_price / 100 : product.price / 100;
        const response = await clientFetch('/y/v1/products/pre_check', {
          method: 'POST',
          body: {
            product_id: product.id,
            coupon_id: coupon?.id || undefined,
            value: product.value,
            price: finalPrice,
          },
        });

        if (response?.data) {
          setPreCheckData(response.data);
          return response.data;
        }
        return null;
      } catch (error) {
        console.error('预检查失败:', error);
        return null;
      } finally {
        setIsPreChecking(false);
      }
    },
    [toast]
  );

  // 退订接口
  const handleUnsubscribe = useCallback(async () => {
    if (!userMetadata?.id) return false;

    try {
      const response = await clientFetch(`/y/v1/refund/user_level`, {
        method: 'POST',
      });

      if (response?.status) {
        toast({
          title: '退订成功',
          className: 'bg-green-500/60 text-white border-green-600',
          duration: 3000,
        });
        // 更新用户信息
        await fetchUserMetadata(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('退订失败:', error);
      return false;
    }
  }, [userMetadata?.id, toast, fetchUserMetadata]);

  // 处理会员购买 - 包含预检查逻辑
  const handleMembershipPurchase = useCallback(
    async (product: any) => {
      // 先进行预检查
      const preCheckResult = await handlePreCheck(product, selectedCoupon);
      if (!preCheckResult) return;

      // 打开确认弹框，文案根据 next_action 展示；升级场景在弹框内二次确认
      setSelectedMembership(product);
      setShowConfirmDialog(true);
    },
    [handlePreCheck, handleUnsubscribe, selectedCoupon]
  );

  // 处理tab切换
  const handleTabChange = useCallback(
    (tab: 'membership' | 'coins') => {
      setActiveTab(tab);
      setActiveIndex(0);
      setSelectedCoupon(null);

      const targetProducts = tab === 'membership' ? subProducts : products;
      if (targetProducts.length > 0) {
        const firstProduct = targetProducts[0];
        // 如果有最优惠券，自动选中
        if (firstProduct.best_coupon) {
          setSelectedCoupon(firstProduct.best_coupon);
        }
      }
    },
    [subProducts, products]
  );

  // 刷新会员产品列表（用于关闭二维码后更新优惠券数据）
  const refreshMembershipProducts = useCallback(async () => {
    const currentId = activeTab === 'membership' ? getCurrentProduct()?.id : null;
    const resp = await clientFetch('/y/v1/products?type=user_level', { method: 'GET' });
    const list = resp?.data?.products || [];
    setSubProducts(list);
    if (activeTab !== 'membership') return;
    let idx = 0;
    if (currentId) {
      const found = list.findIndex((p: any) => p.id === currentId);
      if (found >= 0) idx = found;
    }
    setActiveIndex(idx);
    const updated = list[idx];
    if (!updated) {
      setSelectedCoupon(null);
      return;
    }
    if (selectedCoupon) {
      const matched = (updated.available_coupons || []).find(
        (c: any) => c.id === selectedCoupon.id
      );
      if (matched) {
        setSelectedCoupon(matched);
      } else {
        setSelectedCoupon(updated.best_coupon || null);
      }
    } else {
      setSelectedCoupon(updated.best_coupon || null);
    }
  }, [activeTab, getCurrentProduct, selectedCoupon]);

  const refreshActiveTabProducts = useCallback(async () => {
    if (activeTab === 'membership') {
      await refreshMembershipProducts();
      return;
    }
    const currentId = getCurrentProduct()?.id;
    const resp = await clientFetch('/y/v1/products?type=coin', { method: 'GET' });
    const list = resp?.data?.products || [];
    setProducts(list);
    let idx = activeIndex;
    if (currentId) {
      const found = list.findIndex((p: any) => p.id === currentId);
      if (found >= 0) idx = found;
    }
    setActiveIndex(idx);
    const updated = list[idx];
    if (!updated) {
      setSelectedCoupon(null);
      return;
    }
    if (selectedCoupon) {
      const matched = (updated.available_coupons || []).find(
        (c: any) => c.id === selectedCoupon.id
      );
      if (matched) setSelectedCoupon(matched);
      else setSelectedCoupon(updated.best_coupon || null);
    } else {
      setSelectedCoupon(updated.best_coupon || null);
    }
  }, [activeTab, refreshMembershipProducts, getCurrentProduct, activeIndex, selectedCoupon]);

  useEffect(() => {
    const handler = () => {
      refreshActiveTabProducts();
    };
    eventManager.on('coupon:refresh', handler);
    return () => {
      eventManager.off('coupon:refresh', handler);
    };
  }, [refreshActiveTabProducts]);

  // 初始化加载产品
  useEffect(() => {
    let mounted = true;

    const initProducts = async () => {
      const { productList, subProductList } = await fetchProducts();

      if (!mounted) return;

      const tabParam = searchParams.get('tab');
      const levelParam = searchParams.get('level');
      const levelValue = levelParam ? Number(levelParam) : null;

      if (levelValue && subProductList.length > 0) {
        setActiveTab('membership');
        const foundIndex = subProductList.findIndex((p: any) => p?.value === levelValue);
        const idx = foundIndex >= 0 ? foundIndex : 0;
        setActiveIndex(idx);
        const target = subProductList[idx];
        if (target?.best_coupon) {
          setSelectedCoupon(target.best_coupon);
        } else {
          setSelectedCoupon(null);
        }
        return;
      }

      if (tabParam === 'coins' && productList.length > 0) {
        setActiveTab('coins');
        setActiveIndex(0);
        const firstCoin = productList[0];
        if (firstCoin.best_coupon) {
          setSelectedCoupon(firstCoin.best_coupon);
        } else {
          setSelectedCoupon(null);
        }
        return;
      }

      if (tabParam === 'membership' && subProductList.length > 0) {
        setActiveTab('membership');
        setActiveIndex(0);
        const firstSub = subProductList[0];
        if (firstSub.best_coupon) {
          setSelectedCoupon(firstSub.best_coupon);
        } else {
          setSelectedCoupon(null);
        }
        return;
      }

      setActiveTab('membership');
      setActiveIndex(0);
      if (subProductList.length > 0) {
        const firstSub = subProductList[0];
        if (firstSub.best_coupon) {
          setSelectedCoupon(firstSub.best_coupon);
        } else {
          setSelectedCoupon(null);
        }
      } else {
        setSelectedCoupon(null);
      }
    };

    initProducts();
    return () => {
      mounted = false;
    };
  }, [fetchProducts, searchParams]);

  return (
    <>
      <div className="flex-1 h-full overflow-y-auto scrollbar-custom">
        {/* 主体内容 */}
        <div className="flex flex-row justify-center">
          <div className="p-2 w-[90%] max-w-6xl">
            {/* Tab切换 - 左上角下划线样式 */}
            <TabsHeader activeTab={activeTab} onChange={handleTabChange} />
            {loading || (products.length === 0 && subProducts.length === 0) ? (
              <div className="flex justify-center items-center h-60">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                <span className="ml-2">加载中...</span>
              </div>
            ) : (
              <>
                {/* 会员tab内容 */}
                {activeTab === 'membership' && subProducts.length > 0 && (
                  <MembershipSection
                    products={subProducts}
                    activeIndex={activeIndex}
                    onSelect={handleAmount}
                    selectedCoupon={selectedCoupon}
                    onOpenCouponModal={() => setShowCouponModal(true)}
                    getFinalPrice={getFinalPrice}
                    onBuy={async () => {
                      await handleMembershipPurchase(getCurrentProduct());
                    }}
                    getCurrentProduct={getCurrentProduct}
                    isPreChecking={isPreChecking}
                  />
                )}
              </>
            )}

            {/* BZ币tab内容 */}
            {activeTab === 'coins' && (
              <CoinsSection
                products={products}
                activeIndex={activeIndex}
                onSelect={handleAmount}
                selectedCoupon={selectedCoupon}
                onOpenCouponModal={() => setShowCouponModal(true)}
                checked={checked}
                onCheckedChange={v => setChecked(v)}
                getFinalPrice={getFinalPrice}
                onBuy={async () => {
                  if (!checked) {
                    const confirmed = await vConfirm('购买前需要同意本平台充值协议，是否同意？', {
                      confirmText: '确定',
                      cancelText: '取消',
                    });
                    if (confirmed) {
                      setChecked(true);
                      setSelectedCoin(getCurrentProduct());
                      setShowCoinConfirmDialog(true);
                    }
                  } else {
                    setSelectedCoin(getCurrentProduct());
                    setShowCoinConfirmDialog(true);
                  }
                }}
                getCurrentProduct={getCurrentProduct}
              />
            )}

            {/* 会员权益对比表格 - 只在会员tab显示 */}
            {activeTab === 'membership' && (
              <MembershipBenefitsTable
                data={benefitsCompareData}
                selectedUserLevel={getCurrentProduct()?.value}
              />
            )}

            {/* 说明表格 - 根据tab显示对应内容 */}
            {activeTab === 'membership' && <MembershipDescription />}
            {activeTab === 'coins' && <CoinDescription />}
          </div>
        </div>

        {/* 支付结果弹窗 */}
        <Dialog open={payment.showResult} onOpenChange={payment.setShowResult}>
          <DialogContent className="sm:max-w-[400px] bg-black">
            <DialogTitle className="sr-only">支付结果</DialogTitle>
            <div className="flex flex-col items-center p-6">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20 6L9 17L4 12"
                    stroke="#10B981"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-bold mb-2">支付成功</h2>
              <p className="text-slate-400">
                {lastOrderType === 'membership' ? '会员购买成功' : '您的BZ币已充值成功'}
              </p>
            </div>
          </DialogContent>
        </Dialog>

        {/* 优惠券选择弹窗 */}
        <CouponSelectModal
          open={showCouponModal}
          onOpenChange={setShowCouponModal}
          selectedCoupon={selectedCoupon}
          availableCoupons={getCurrentProduct()?.available_coupons || []}
          onCouponSelect={handleCouponSelect}
        />

        {/* 会员购买确认弹窗 */}
        <MembershipPurchaseDialog
          open={showConfirmDialog}
          onOpenChange={open => {
            setShowConfirmDialog(open);
            if (!open) {
              payment.closePaymentDialog();
              setSelectedMembership(null);
              setPreCheckData(null);
              refreshActiveTabProducts();
            }
          }}
          membership={selectedMembership}
          selectedCoupon={selectedCoupon}
          preCheckData={preCheckData}
          showQrCode={payment.showQrCode}
          paymentData={payment.paymentData}
          loading={payment.loading}
          remainingTime={payment.remainingTime}
          expiryTimestamp={payment.expiryTimestamp}
          onPurchase={async () => {
            if (!selectedMembership) return;
            const couponId = selectedCoupon?.id;
            if (preCheckData?.next_action === 'unsubscribe') {
              const confirmed = await vConfirm(
                highlightNumbers(
                  `更换套餐需要先退订当前套餐，将返还您当前套餐剩余价值 ${String(
                    preCheckData?.refund_price ?? 0
                  )} 元（此操作不可逆），是否更换？`
                ),
                { confirmText: '我确认', cancelText: '取消' }
              );
              if (!confirmed) return;
              const unsubscribeSuccess = await handleUnsubscribe();
              if (!unsubscribeSuccess) return;
              const newPreCheckResult = await handlePreCheck(selectedMembership, selectedCoupon);
              if (!newPreCheckResult) return;
              setPreCheckData(newPreCheckResult);
            }
            setLastOrderType('membership');
            await payment.handlePayment(selectedMembership.id, 'wechat', couponId);
          }}
          onRefreshQrCode={async () => {
            if (selectedMembership) {
              await payment.refreshQrCode(selectedMembership.id, 'wechat');
            }
          }}
        />

        {/* BZ币购买确认弹窗 */}
        <CoinPurchaseDialog
          open={showCoinConfirmDialog}
          onOpenChange={open => {
            setShowCoinConfirmDialog(open);
            if (!open) {
              payment.closePaymentDialog();
              setSelectedCoin(null);
              refreshActiveTabProducts();
            }
          }}
          coin={selectedCoin}
          selectedCoupon={selectedCoupon}
          showQrCode={payment.showQrCode}
          paymentData={payment.paymentData}
          loading={payment.loading}
          remainingTime={payment.remainingTime}
          expiryTimestamp={payment.expiryTimestamp}
          onPurchase={async () => {
            if (selectedCoin) {
              const couponId = selectedCoupon?.id;
              setLastOrderType('coins');
              await payment.handlePayment(selectedCoin.id, 'wechat', couponId);
            }
          }}
          onRefreshQrCode={async () => {
            if (selectedCoin) {
              await payment.refreshQrCode(selectedCoin.id, 'wechat');
            }
          }}
        />
      </div>
    </>
  );
}
