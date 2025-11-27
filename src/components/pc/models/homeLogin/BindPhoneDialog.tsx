'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import logo from '@/assets/images/logo.png';
import loginBg from '@/assets/images/login-bg.png';
import { Input } from '@/components/ui/input';
import { useUiStore } from '@/store/uiStore';
import { clientFetch } from '@/utils/clientFetch';
import { showErrorToast, showSuccessToast } from '@/utils/toast';
import { useUserStore } from '@/store/userStore';
import SmsCodeButton from './SmsCodeButton';
import { useRouter } from 'next/navigation';

/**
 * 绑定手机号弹框组件
 */
export default function BindPhoneDialog() {
  const { bindPhoneDialogOpen, closeBindPhoneDialog } = useUiStore();
  const { fetchUserMetadata, metadata } = useUserStore();
  const [phone, setPhone] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [canBind, setCanBind] = useState(false);
  const router = useRouter();
  // 判断是否是换绑（已有手机号绑定）
  const isChangeBind = metadata?.third_party_binds?.phone;

  // 处理关闭
  const handleClose = () => {
    closeBindPhoneDialog();
    // 清空表单
    setPhone('');
    setSmsCode('');
    // window.location.reload();
    router.refresh();
  };

  // 调试：监听弹框状态变化
  useEffect(() => {
    console.log('BindPhoneDialog 状态变化:', bindPhoneDialogOpen);
  }, [bindPhoneDialogOpen]);

  const handlePhoneChange = async (value: string) => {
    setPhone(value);
    if (value.length == 11) {
      const res = await clientFetch('/x/v1/user/try_bind_phone', {
        method: 'POST',
        body: {
          phone: value,
        },
      });
      if (res?.data?.can_bind) {
        setCanBind(res.data.can_bind);
      }
    } else {
      setCanBind(false);
    }
  };
  // 绑定手机号
  const handleBindPhone = async () => {
    if (!phone) {
      showErrorToast('请输入手机号');
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      showErrorToast('请输入正确的手机号');
      return;
    }
    if (!smsCode) {
      showErrorToast('请输入短信验证码');
      return;
    }

    setLoading(true);
    try {
      const response = await clientFetch('/x/v1/user/bind_phone', {
        method: 'POST',
        body: {
          phone,
          code: smsCode,
        },
      });

      if (response && response.code === 20000) {
        showSuccessToast('绑定成功');
        // 刷新用户信息
        await fetchUserMetadata(true);
        // 关闭弹框
        closeBindPhoneDialog();
        // 清空表单
        setPhone('');
        setSmsCode('');
        // 刷新页面
        router.refresh();
        // window.location.reload();
      }
    } catch (error: any) {
      console.error('绑定手机号失败:', error);
      // showErrorToast(error?.message || '绑定失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  if (!bindPhoneDialogOpen) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      {/* 遮罩层（可点击关闭） */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
        onClick={handleClose}
        aria-hidden
      />

      {/* 内容容器 */}
      <div className="fixed left-1/2 top-1/2 w-full translate-x-[-50%] translate-y-[-50%] pointer-events-none">
        <div
          className="mx-auto w-[660px] max-w-[92vw] border border-slate-800 bg-slate-950 p-0 sm:rounded-2xl shadow-lg relative pointer-events-auto"
          onClick={e => e.stopPropagation()}
        >
          {/* 关闭按钮 */}
          <button
            onClick={handleClose}
            className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-800/80 text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
            aria-label="关闭"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="grid grid-cols-12">
            {/* 左侧视觉区 */}
            <div className="col-span-5 hidden md:block bg-gradient-to-b from-slate-900 to-slate-950 relative rounded-l-2xl overflow-hidden">
              <div
                className="absolute inset-0 opacity-60"
                style={{
                  background:
                    'radial-gradient(80% 60% at 0% 0%, rgba(88,28,135,0.35) 0%, rgba(2,6,23,0) 60%), radial-gradient(70% 60% at 100% 100%, rgba(59,130,246,0.35) 0%, rgba(2,6,23,0) 60%)',
                }}
              />
              <Image
                src={loginBg}
                alt="BizyAir"
                width={100}
                height={100}
                className="absolute inset-0 h-full w-[auto] object-cover"
              />
              <div className="relative h-full p-8 flex items-center justify-end">
                <div className="flex items-center pt-16">
                  <Image src={logo} alt="BizyAir" width={142} height={42} />
                </div>
              </div>
            </div>
            {/* 右侧内容区 */}
            <div className="col-span-14 md:col-span-7 p-8 md:p-10 relative h-[512px]">
              <div className="text-white text-2xl font-semibold mb-6">绑定手机号</div>
              {/* <div className="text-slate-400 text-sm mb-6">为了您的账号安全，请绑定手机号</div> */}
              <div className="space-y-4">
                {/* 手机号 */}
                <div>
                  <Input
                    type="tel"
                    placeholder="您的手机号"
                    value={phone}
                    maxLength={11}
                    onChange={e => handlePhoneChange(e.target.value)}
                    className="h-12 rounded-xl bg-slate-900/70 border-slate-800 focus:ring-2 focus:ring-violet-600 px-4 text-slate-200 placeholder:text-slate-500"
                  />
                </div>

                {/* 短信验证码 + 获取按钮 */}
                <div className="flex gap-3">
                  <Input
                    type="text"
                    placeholder="短信验证码"
                    value={smsCode}
                    onChange={e => setSmsCode(e.target.value)}
                    className="flex-1 h-12 rounded-xl bg-slate-900/70 border-slate-800 focus:ring-2 focus:ring-violet-600 px-4 text-slate-200 placeholder:text-slate-500"
                  />
                  <div className="relative">
                    <SmsCodeButton
                      phone={phone}
                      disabled={!canBind}
                      captchaElementId="bind-phone-captcha-element"
                      captchaButtonId="bind-phone-captcha-button"
                      scene={isChangeBind ? 'bind' : undefined}
                    />
                  </div>
                </div>

                {/* 绑定按钮 */}
                <div className="pt-24">
                  <button
                    onClick={handleBindPhone}
                    disabled={loading}
                    className="w-full h-12 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? '绑定中...' : '确认绑定'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 阿里云验证码容器与隐藏触发按钮（用于兜底触发） */}
          <div
            id="bind-phone-captcha-element"
            className="absolute w-0 h-0 overflow-hidden"
            aria-hidden
          />
          <button id="bind-phone-captcha-button" type="button" className="hidden" />
        </div>
      </div>

      {/* 覆盖阿里云验证码遮罩层 z-index */}
      <style jsx global>{`
        body #aliyunCaptcha-mask {
          z-index: 10;
        }
      `}</style>
    </div>
  );
}
