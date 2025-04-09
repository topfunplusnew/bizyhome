import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';
import clientHttpApi from '@/lib/clientHttpApi';

export type PaymentStatus = 'not_pay' | 'pending' | 'paid' | 'success' | 'failed' | 'closed';

interface PaymentData {
  orderNo: string;
  codeUrl: string;
  expireAt: string;
}

interface UsePaymentStatusProps {
  onSuccess?: () => void;
  onFailed?: () => void;
  checkInterval?: number;
}

/**
 * 自定义Hook，用于处理支付状态的轮询检查
 */
export function usePaymentStatus({
  onSuccess,
  onFailed,
  checkInterval = 1500,
}: UsePaymentStatusProps = {}) {
  // 状态
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [status, setStatus] = useState<PaymentStatus>('not_pay');
  const [checkCount, setCheckCount] = useState(0);
  const [showQrCode, setShowQrCode] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [remainingTime, setRemainingTime] = useState('');
  const [expiryTimestamp, setExpiryTimestamp] = useState(0);

  const statusTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const orderNoRef = useRef<string>('');

  // 清理所有定时器和本地存储
  const cleanup = useCallback(() => {
    if (statusTimerRef.current) {
      console.log('清理状态检查定时器');
      clearInterval(statusTimerRef.current);
      statusTimerRef.current = null;
    }
    
    if (countdownTimerRef.current) {
      console.log('清理倒计时定时器');
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    
    // 清理本地存储
    localStorage.removeItem('order_no');
    localStorage.removeItem('code_url');
    localStorage.removeItem('expire_at');
  }, []);

  // 组件卸载时清理资源
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  // 检查订单状态
  const checkOrderStatus = useCallback(async () => {
    const orderNo = orderNoRef.current;
    if (!orderNo) {
      console.log('没有订单号，无法检查状态');
      return;
    }
    

    
    try {
      const newCount = checkCount + 1;
      setCheckCount(newCount);
      console.log(`检查订单状态 [${orderNo}], 第${newCount}次查询`);
      
      const res = await clientHttpApi.get(`/api/user/topup/status?order_no=${orderNo}`);
      console.log('订单状态响应:', res.data.data.status);
      
      if (res.data.data) {
        const currentStatus = res.data.data.status ;
        setStatus(currentStatus);
        console.log(`订单 ${orderNo} 当前状态:`, currentStatus);
        
        // 支付成功
        if (currentStatus === 'success') {
          console.log('支付成功! 订单号:', orderNo);
          
          // 清理定时器和本地存储
          cleanup();
          
          // 显示支付成功
          setShowQrCode(false);
          setShowResult(true);
          
          // 支付成功3秒后关闭结果弹窗
          setTimeout(() => {
            setShowResult(false);
            if (onSuccess) {
              onSuccess();
            }
          }, 3000);
        } 
        // 订单已关闭或失败
        else if (currentStatus === 'closed' || currentStatus === 'failed') {
          console.log('订单已关闭或支付失败');
          
          // 清理定时器和本地存储
          cleanup();
          // setExpiryTimestamp(0);
          
          toast({
            title: "支付已取消或失败",
            description: "请重新发起支付",
            variant: "destructive",
          });
          
          if (onFailed) {
            onFailed();
          }
        }
        // 其他状态继续轮询
        else {
          console.log(`订单 ${orderNo} 支付中，继续轮询...`);
        }
      } else {
        console.log('订单状态查询返回数据不完整或异常:', res.data);
      }
    } catch (error) {
      console.error('检查订单状态失败:', error);
    }
  }, [checkCount, cleanup, onFailed, onSuccess]);

  // 启动订单状态检查
  const startStatusCheck = useCallback((orderNo: string = '') => {
    // 清除可能存在的旧定时器
    if (statusTimerRef.current) {
      clearInterval(statusTimerRef.current);
      statusTimerRef.current = null;
    }
    
    // 重置状态
    setCheckCount(0);
    
    // 如果提供了新的订单号，使用它
    if (orderNo) {
      orderNoRef.current = orderNo;
    }
    
    // 立即执行一次检查
    checkOrderStatus();
    
    // 设置定时器，定期检查
    console.log(`设置状态检查定时器，每${checkInterval}ms执行一次`);
    const timerId = window.setInterval(() => {
      console.log('定时器触发状态检查');
      checkOrderStatus();
    }, checkInterval);
    
    statusTimerRef.current = timerId;
    console.log('已开始轮询检查支付状态, 定时器ID:', timerId);
  }, [checkInterval, checkOrderStatus]);

  // 处理倒计时
  const startCountdown = useCallback((expireTime: string) => {
    // 清除可能存在的旧定时器
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }
    
    const expireDate = new Date(expireTime).getTime();
    const nowDate = new Date().getTime();
    let diffTime = Math.floor((expireDate - nowDate) / 1000);
    setExpiryTimestamp(diffTime);
    
    const formatTime = (seconds: number) => {
      const minutes = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${minutes}分${secs}秒`;
    };
    
    // 立即格式化一次
    setRemainingTime(formatTime(diffTime));
    
    // 设置定时器，每秒更新倒计时
    const timerId = window.setInterval(() => {
      diffTime -= 1;
      setExpiryTimestamp(diffTime);
      
      if (diffTime <= 0) {
        if (countdownTimerRef.current) {
          clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        
        // 当二维码过期时，如果状态检查定时器还在运行，也需要停止它
        if (statusTimerRef.current) {
          console.log('二维码已过期，停止状态轮询');
          clearInterval(statusTimerRef.current);
          statusTimerRef.current = null;
        }
      } else {
        setRemainingTime(formatTime(diffTime));
      }
    }, 1000);
    
    countdownTimerRef.current = timerId;
  }, []);

  // 处理支付请求
  const handlePayment = useCallback(async (productId: string, platform = 'wechat') => {
    if (!productId) {
      toast({
        title: "请选择充值套餐",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setLoading(true);
      // 清理之前的支付数据
      cleanup();
      
      console.log('发送支付请求:', { product_id: productId, platform });
      const res = await clientHttpApi.post('/api/user/topup/pay', {
        product_id: productId,
        platform
      });
      
      console.log('支付API响应:', res.data);
      
      if (res.data.code === 20000) {
        const data = res.data.data;
        
        // 保存支付数据
        const payData = {
          orderNo: data.order_no,
          codeUrl: data.code_url,
          expireAt: data.expire_at
        };
        
        setPaymentData(payData);
        orderNoRef.current = data.order_no;
        
        // 存储到本地存储
        localStorage.setItem('order_no', data.order_no);
        localStorage.setItem('code_url', data.code_url);
        localStorage.setItem('expire_at', data.expire_at);
        
        // 启动倒计时
        startCountdown(data.expire_at);
        
        // 显示二维码
        setShowQrCode(true);
        
        // 开始轮询检查支付状态
        setTimeout(() => {
          startStatusCheck();
        }, 100);
        
        return payData;
      } else {
        toast({
          title: "获取支付信息失败",
          variant: "destructive",
        });
        return null;
      }
    } catch (error) {
      console.error('支付请求失败:', error);
      toast({
        title: "支付请求失败",
        description: "请稍后再试",
        variant: "destructive",
      });
      return null;
    } finally {
      setLoading(false);
    }
  }, [cleanup, startCountdown, startStatusCheck]);

  // 刷新二维码
  const refreshQrCode = useCallback(async (productId: string) => {
    try {
      setLoading(true);
      const result = await handlePayment(productId);
      
      if (result) {
        toast({
          title: "二维码已刷新",
          description: "请重新扫码支付",
        });
      }
    } catch (error) {
      console.error('刷新二维码失败:', error);
      toast({
        title: "刷新二维码失败",
        description: "请稍后再试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [handlePayment]);

  // 关闭支付对话框
  const closePaymentDialog = useCallback(() => {
    // 清理资源
    cleanup();
    setShowQrCode(false);
    return true;
  }, [cleanup]);

  // 从本地存储恢复支付状态
  useEffect(() => {
    const storedOrderNo = localStorage.getItem('order_no');
    const storedCodeUrl = localStorage.getItem('code_url');
    const storedExpireAt = localStorage.getItem('expire_at');
    
    if (storedOrderNo && storedCodeUrl && storedExpireAt) {
      const expireDate = new Date(storedExpireAt).getTime();
      const nowDate = new Date().getTime();
      // const diffTime = Math.floor((expireDate - nowDate) / 1000);
      
      // 如果二维码未过期，恢复支付状态
      if (expireDate > nowDate) {
        console.log('从本地存储恢复支付状态');
        
        setPaymentData({
          orderNo: storedOrderNo,
          codeUrl: storedCodeUrl,
          expireAt: storedExpireAt
        });
        
        orderNoRef.current = storedOrderNo;
        startCountdown(storedExpireAt);
        
        // 开始轮询检查支付状态
        setTimeout(() => {
          startStatusCheck();
        }, 100);
      } else {
        // 二维码已过期，清理存储
        console.log('存储的二维码已过期，清理本地存储');
        cleanup();
        setExpiryTimestamp(0);
      }
    }
  }, []); 

  return {
    loading,
    paymentData,
    status,
    showQrCode,
    showResult,
    remainingTime,
    expiryTimestamp,
    handlePayment,
    refreshQrCode,
    closePaymentDialog,
    setShowQrCode,
    setShowResult,
    setPaymentData,
    startStatusCheck,
    startCountdown
  };
} 