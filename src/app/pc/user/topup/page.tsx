'use client';
import HomeHead from '@/components/pc/models/homeHead';
import Sidebar from '@/components/pc/models/Sidebar';
// import HomeFoot from "@/components/pc/models/homeFoot";

import Image from 'next/image';
import bzb from '@/assets/images/bzb.png';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { clientFetch } from '@/utils/clientFetch';
import QrCodeDisplay from '@/components/common/QrCodeDisplay';
import { usePaymentStatus } from '@/hooks/use-payment-status';
import { eventManager } from '@/lib/eventManager';

export default function TopUpPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [checked, setChecked] = useState(false);
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const paymentCallbacks = useMemo(
    () => ({
      onSuccess: () => {
        // 触发用户更新事件：UserInfoDialog 会关闭其它弹框并打开“我的BZ币”
        eventManager.emit('user:update');
        toast({
          title: '支付成功',
        });
      },
      onFailed: () =>
        toast({
          title: '支付失败',
          description: '请重新发起支付',
          variant: 'destructive',
        }),
    }),
    [toast]
  );

  const payment = usePaymentStatus(paymentCallbacks);

  // 当支付结果弹窗关闭且状态为成功时，兜底触发“我的BZ币”弹框
  useEffect(() => {
    if (!payment.showResult && payment.status === 'success') {
      eventManager.emit('user:update');
    }
  }, [payment.showResult, payment.status]);

  const handleAmount = useCallback(
    (index: number, productList = products) => {
      setActiveIndex(index);
      if (productList[index]) {
        setAmount(productList[index].price / 100);
      }
    },
    [products]
  );

  const handlePay = useCallback(async () => {
    if (!checked) {
      toast({
        title: '请先同意充值协议',
        variant: 'destructive',
      });
      return;
    }

    if (products.length === 0 || !products[activeIndex]) {
      toast({
        title: '请选择充值套餐',
        variant: 'destructive',
      });
      return;
    }

    const productId = products[activeIndex].id;
    await payment.handlePayment(productId, 'wechat');
  }, [checked, products, activeIndex, payment, toast]);

  const refreshQrCode = useCallback(async () => {
    if (!products.length || activeIndex < 0) return;
    const productId = products[activeIndex].id;
    await payment.refreshQrCode(productId);
  }, [products, activeIndex, payment]);

  useEffect(() => {
    let mounted = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        // 指定充值商品类型为币类（type=coin）
        const response = await clientFetch('/y/v1/products', {
          method: 'GET',
          param: { type: 'coin' },
        });

        if (!mounted) return;

        if (response?.data) {
          // 适配币产品数据至旧UI结构：补充benefits并将price转为分
          const rawList = response?.data?.products || [];
          const productList = rawList.map((p: any) => ({
            ...p,
            benefits: Array.isArray(p.benefits)
              ? p.benefits
              : [{ amount: p.value ?? 0, type: 'coin' }],
            // 价格单位为分，直接使用p.price，渲染时 /100 显示为元
            price: p.price,
          }));
          setProducts(productList);
          if (productList.length > 0) {
            // 内部直接处理选中的产品，避免依赖 handleAmount
            setActiveIndex(0);
            setAmount(productList[0].price / 100);
          }
        } else {
          throw new Error('获取产品列表失败');
        }
      } catch (_error) {
        console.error('获取产品列表失败:', _error);
        if (mounted) {
          toast({
            title: '获取产品列表失败',
            variant: 'destructive',
          });
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();
    return () => {
      mounted = false;
    };
  }, [toast]);

  return (
    <>
      <HomeHead />
      <div className="flex  w-full">
        <div className="w-[10rem]">
          <Sidebar currentPath={''} showLogo={true} />
        </div>
        <div className="pt-[64px] flex-1 h-[100vh] box-border">
          {/* 主体内容 */}
          <div className="flex flex-row justify-center h-full">
            <div className="p-6 overflow-y-auto w-[90%] mt-[64px]">
              {loading && products.length === 0 ? (
                <div className="flex justify-center items-center h-60">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                  <span className="ml-2">加载中...</span>
                </div>
              ) : (
                <ul className="grid grid-cols-4 gap-3 w-full">
                  {products.map((item, index) => (
                    <li key={index} className="box-border">
                      <div
                        className={`w-full bg-violet-700/10 cursor-pointer border border-solid border-[#6D28D980] rounded-lg hover:border-[#7C3AED] hover:shadow-[0_0_20px_0_#7C3AED] ${
                          activeIndex === index
                            ? 'border-[#7C3AED] shadow-[0_0_20px_0_#7C3AED]'
                            : ''
                        }`}
                        onClick={() => handleAmount(index)}
                      >
                        <div
                          className={`border-2 transition-all duration-300 border-solid border-violet-700/10 rounded-md ${
                            activeIndex === index ? 'border-[#7C3AED]' : ''
                          } hover:border-[#7C3AED]`}
                        >
                          {item.type === 'user_level_2' ? (
                            <p className="flex justify-center justify-items-center items-center gap-2 text-[25px] mt-1">
                              <svg
                                className="crown-icon"
                                viewBox="0 0 1024 1024"
                                version="1.1"
                                xmlns="http://www.w3.org/2000/svg"
                                p-id="4359"
                                width="24"
                                height="24"
                              >
                                <path
                                  d="M510.955102 831.738776c-23.510204 0-45.453061-9.926531-61.64898-27.167347L138.971429 468.114286c-28.734694-31.346939-29.779592-79.412245-1.567347-111.804082l117.55102-135.314286c15.673469-18.285714 38.661224-28.734694 63.216327-28.734694H705.306122c24.032653 0 47.020408 10.44898 62.693878 28.734694l118.073469 135.314286c28.212245 32.391837 27.689796 80.457143-1.567347 111.804082L572.081633 804.571429c-15.673469 17.240816-38.138776 27.167347-61.126531 27.167347z"
                                  fill="#F2CB51"
                                  p-id="4360"
                                ></path>
                                <path
                                  d="M506.77551 642.612245c-5.22449 0-10.971429-2.089796-15.15102-6.269388l-203.755102-208.979592c-7.836735-8.359184-7.836735-21.420408 0.522449-29.779592 8.359184-7.836735 21.420408-7.836735 29.779592 0.522449l189.12653 193.828572 199.053061-194.351021c8.359184-7.836735 21.420408-7.836735 29.779592 0.522449 7.836735 8.359184 7.836735 21.420408-0.522449 29.779592l-214.204081 208.979592c-4.179592 3.657143-9.404082 5.746939-14.628572 5.746939z"
                                  fill="#FFF7E1"
                                  p-id="4361"
                                ></path>
                              </svg>
                              <span className="text-yellow-400">月度会员</span>
                            </p>
                          ) : (
                            <p className="flex justify-center justify-items-center items-center gap-2 text-[25px] mt-1">
                              <Image src={bzb} width={24} height={24} alt="coin" />
                              <span>
                                {item.benefits[0].amount}
                                <span className="text-xs ml-1">币</span>
                              </span>
                            </p>
                          )}
                          <div className="h-[2px] w-[120px] bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto"></div>
                          <p className="text-[#d48806] text-[24px] text-center pb-1">
                            ￥{item.price / 100}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 flex justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="terms"
                    checked={checked}
                    onCheckedChange={value => setChecked(value as boolean)}
                  />
                  <Label htmlFor="terms">确认支付即代表同意本平台</Label>
                  <span className="text-slate-400 cursor-pointer hover:text-slate-300">
                    「充值协议」
                  </span>
                </div>
                <span className="text-xs text-slate-400">注：金币有效期为 1 年</span>
              </div>

              <div className="flex justify-end mt-6 py-4 bg-violet-700/10 px-6 rounded-[40px]">
                <div className="flex items-center gap-2">
                  <span className="text-xs">实付款</span>
                  <span className="text-[#d48806] text-[32px]">¥ {amount}</span>
                  <Button
                    className="rounded-[20px] bg-violet-700 text-white px-8 hover:bg-violet-700/85"
                    disabled={!checked || loading || payment.loading}
                    onClick={handlePay}
                  >
                    {loading || payment.loading ? (
                      <span className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                        处理中...
                      </span>
                    ) : (
                      '支付'
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
          {/* 微信支付弹窗 */}
          <Dialog
            open={payment.showQrCode}
            onOpenChange={open => {
              if (!open) {
                // 尝试关闭对话框
                const canClose = payment.closePaymentDialog();
                if (!canClose) {
                  // 如果不能关闭，保持打开状态
                  payment.setShowQrCode(true);
                }
              }
            }}
          >
            <DialogContent className="sm:max-w-[340px] bg-black">
              <DialogTitle className="text-xl font-bold mb-4 text-center">微信支付</DialogTitle>
              <div className="flex flex-col items-center">
                {payment.paymentData?.codeUrl && (
                  <QrCodeDisplay
                    codeUrl={payment.paymentData.codeUrl}
                    loading={payment.loading}
                    size={240}
                  />
                )}
                <p className="text-sm text-center mb-4">请使用微信扫一扫，扫描二维码完成支付</p>
                <p className="text-sm text-center text-slate-400">
                  二维码有效期: {payment.remainingTime}
                </p>

                {payment.expiryTimestamp <= 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70">
                    <button
                      onClick={refreshQrCode}
                      className="p-2 rounded-full mb-2 hover:bg-slate-700"
                      disabled={payment.loading}
                    >
                      {payment.loading ? (
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="32"
                          height="32"
                          viewBox="0 0 24 24"
                        >
                          <path
                            fill="#fff"
                            d="M5.463 4.433A9.96 9.96 0 0 1 12 2c5.523 0 10 4.477 10 10c0 2.136-.67 4.116-1.81 5.74L17 12h3A8 8 0 0 0 6.46 6.228zm13.074 15.134A9.96 9.96 0 0 1 12 22C6.477 22 2 17.523 2 12c0-2.136.67-4.116 1.81-5.74L7 12H4a8 8 0 0 0 13.54 5.772z"
                          />
                        </svg>
                      )}
                    </button>
                    <p className="text-white">二维码已过期，点击刷新</p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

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
                <p className="text-slate-400">您的BZ币已充值成功</p>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </>
  );
}
