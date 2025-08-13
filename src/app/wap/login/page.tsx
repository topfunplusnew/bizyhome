'use client';
import Image from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { encrypt } from '@/utils/encrypt';
import { useToast } from '@/components/ui/use-toast';
// import iconDiscord from '@/assets/images/btn-icon-discord.svg'
// import iconGithub from '@/assets/images/btn-icon-github.svg'
// import iconGoogle from '@/assets/images/btn-icon-google.svg'
import iconSiliconflow from '@/assets/images/btn-icon-siliconflow.svg';
import iconWechat from '@/assets/images/btn-icon-wechat.svg';
import { IconChevronLeft } from '@tabler/icons-react';
import logo from '@/assets/images/logo.png';
import ParticleEffect from '@/components/pc/models/ParticleEffect';
import { vConfirm } from '@/components/vConfirm';

export default function LoginPage() {
  const [isCheckedAgreement, setIsCheckedAgreement] = useState(false);
  const [isCheckedKeep, setIsCheckedKeep] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const showErrorToast = (message: string) => {
    toast({
      title: '登录提示',
      description: message,
      variant: 'destructive',
    });
  };

  // const handleGithubLogin = () => {
  //   if (!isCheckedAgreement) {
  //     showErrorToast('请先同意用户协议和隐私协议');
  //     return
  //   }
  //   window.location.href = '/api/x/v1/auth?provider=github'
  // }
  const isWeChatBrowser = () => {
    const ua = navigator.userAgent.toLowerCase();
    return /micromessenger/.test(ua) && !/wxwork\//.test(ua);
  };
  const handleWechatLogin = async () => {
    if (!isCheckedAgreement) {
      const res = await vConfirm('请先同意用户协议和隐私协议', {
        confirmText: '同意',
        cancelText: '不同意',
      });
      if (!res) {
        return;
      }
    }
    const keepLoginDays = isCheckedKeep ? 30 : 1;
    Cookies.set('keep_login', keepLoginDays.toString(), { expires: 30 });
    window.location.href = '/api/special/x/v1/auth?provider=h5wechat';
  };

  // const handleGoogleLogin = () => {
  //   if (!isCheckedAgreement) {
  //     showErrorToast('请先同意用户协议和隐私协议');
  //     return
  //   }
  //   window.location.href = '/api/x/v1/auth?provider=google'
  // }

  // const handleDiscordLogin = () => {
  //   if (!isCheckedAgreement) {
  //     showErrorToast('请先同意用户协议和隐私协议');
  //     return
  //   }
  //   window.location.href = '/api/x/v1/auth?provider=discord'
  // }

  const handleSiliconflowLogin = async () => {
    if (!isCheckedAgreement) {
      const res = await vConfirm('请先同意用户协议和隐私协议', {
        confirmText: '同意',
        cancelText: '不同意',
      });
      if (!res) {
        return;
      }
    }
    const keepLoginDays = isCheckedKeep ? 30 : 1;
    const clientId = 'SFtNABXGEb5rZxogl8p3cM';
    const ACCOUNT_ENDPOINT = 'https://account.siliconflow.cn';
    const authUrl = `${ACCOUNT_ENDPOINT}/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(window.location.origin + '/auth/callback')}`;

    // 在移动端直接重定向而不是使用弹窗
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      // 在本地存储中保存登录保持天数信息
      localStorage.setItem('keep_login_days', keepLoginDays.toString());
      window.location.href = authUrl;
      return;
    }
    // 桌面端仍使用弹窗方式
    const popup = window.open(authUrl, 'oauthPopup', 'width=600,height=600');

    // 创建一个事件监听器的引用以便后续移除
    const messageHandler = async (event: MessageEvent) => {
      if (
        event.data &&
        typeof event.data === 'object' &&
        Array.isArray(event.data) &&
        event.data.length > 0 &&
        event.data[0]['secretKey'] !== undefined
      ) {
        const authToken = encrypt(event.data[0]['secretKey']);
        Cookies.set('auth_token', authToken as string, {
          expires: keepLoginDays,
          secure: window.location.protocol === 'https:',
        });

        // 移除事件监听器
        window.removeEventListener('message', messageHandler);

        if (popup) {
          popup.close();
          router.push('/');
        }
      }
    };

    // 添加事件监听器
    window.addEventListener('message', messageHandler);

    // 如果弹窗被阻止或关闭，确保清理监听器
    if (!popup) {
      showErrorToast('弹窗被阻止，请允许弹窗或尝试使用其他登录方式');
      window.removeEventListener('message', messageHandler);
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-slate-950 overflow-hidden">
      <div className="absolute inset-0 z-0" style={{ transform: 'translateY(-25%)' }}>
        <ParticleEffect text="BizyAir" />
      </div>

      {/* 顶部导航 */}
      <div className="fixed top-0 left-0 right-0 h-14 flex items-center px-4 bg-transparent z-20">
        <button onClick={() => router.back()} className="flex items-center justify-center">
          <IconChevronLeft size={24} />
        </button>
        <div className="mx-auto flex items-center">
          <Image src={logo} alt="BizyAir" width={80} height={24} />
        </div>
      </div>

      {/* 登录选项 - */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 mt-24 z-10 relative">
        <h1 className="text-2xl font-bold mb-8 text-white">登录账号</h1>

        <div className="w-full space-y-4 mb-8">
          {isWeChatBrowser() ? (
            <Button
              className="w-full h-12 bg-[#5AA65A] hover:bg-[#5AA65A]/80 text-white rounded-lg"
              onClick={handleWechatLogin}
            >
              <Image src={iconWechat} alt="微信" width={20} height={20} className="mr-2" />
              微信登录
            </Button>
          ) : null}

          <Button
            className="w-full h-12 bg-[#6D28D9] hover:bg-[#6D28D9]/80 text-white rounded-lg"
            onClick={handleSiliconflowLogin}
          >
            <Image
              src={iconSiliconflow}
              alt="SiliconCloud"
              width={20}
              height={20}
              className="mr-2"
            />
            硅基流动登录
          </Button>

          {/* <Button 
            className="w-full h-12 bg-[#5AA65A] hover:bg-[#5AA65A]/80 text-white rounded-lg"
            onClick={handleGoogleLogin}
          >
            <Image src={iconGoogle} alt="Google" width={20} height={20} className="mr-2" />
            Google 登录
          </Button>
          
          <Button 
            className="w-full h-12 bg-[#6D28D9] hover:bg-[#6D28D9]/80 text-white rounded-lg"
            onClick={handleGithubLogin}
          >
            <Image src={iconGithub} alt="Github" width={20} height={20} className="mr-2" />
            Github 登录
          </Button>
          
          <Button 
            className="w-full h-12 bg-[#5B64EC] hover:bg-[#5B64EC]/80 text-white rounded-lg"
            onClick={handleDiscordLogin}
          >
            <Image src={iconDiscord} alt="Discord" width={20} height={20} className="mr-2" />
            Discord 登录
          </Button> */}
        </div>

        {/* 协议勾选和记住登录 */}
        <div className="w-full space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="agreement"
              checked={isCheckedAgreement}
              onCheckedChange={checked => setIsCheckedAgreement(checked as boolean)}
            />
            <label htmlFor="agreement" className="text-xs text-gray-300">
              我已阅读并同意{' '}
              <a href="#" className="text-blue-500">
                用户协议
              </a>{' '}
              和{' '}
              <a href="#" className="text-blue-500">
                隐私协议
              </a>
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="keepLogin"
              checked={isCheckedKeep}
              onCheckedChange={checked => setIsCheckedKeep(checked as boolean)}
            />
            <label htmlFor="keepLogin" className="text-xs text-gray-300">
              30天内保持登录状态
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
