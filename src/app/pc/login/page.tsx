'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import ParticleEffect from '@/components/pc/models/ParticleEffect';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
// import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
// import { encrypt } from '@/lib/encrypt';
// import { showErrorToast } from '@/components/pc/models/toast-utils'
import { vConfirm } from '@/components/vConfirm';
// import iconDiscord from '@/assets/images/btn-icon-discord.svg'
// import iconGithub from '@/assets/images/btn-icon-github.svg'
// import iconGoogle from '@/assets/images/btn-icon-google.svg'
import iconSiliconflow from '@/assets/images/siliconflow_logo.svg';
import iconWechat from '@/assets/images/hugeicons--wechat.svg';

export default function LoginPage() {
  const [isCheckedAgreement, setIsCheckedAgreement] = useState(false);
  const [isCheckedKeep, setIsCheckedKeep] = useState(false);
  // const router = useRouter();

  // 加载时清除与三方绑定相关
  useEffect(() => {
    localStorage.removeItem('oauth_is_bind');
    localStorage.removeItem('oauth_user_id');
    localStorage.removeItem('oauth_is_switch');
  }, []);

  // const handleGithubLogin = () => {
  //   if (!isCheckedAgreement) {
  //     showErrorToast('请先同意用户协议和隐私协议');
  //     return
  //   }
  //   const keepLoginDays = isCheckedKeep ? 30 : 1;
  //   Cookies.set('keep_login', keepLoginDays.toString(), { expires: 30 });
  //   window.location.href = '/api/special/x/v1/auth?provider=github'
  // }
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
    window.location.href = '/api/special/x/v1/auth?provider=wechat';
  };
  // const handleGoogleLogin = () => {
  //   if (!isCheckedAgreement) {
  //     showErrorToast('请先同意用户协议和隐私协议');
  //     return
  //   }
  //   const keepLoginDays = isCheckedKeep ? 30 : 1;
  //   Cookies.set('keep_login', keepLoginDays.toString(), { expires: 30 });
  //   window.location.href = '/api/special/x/v1/auth?provider=google'
  // }
  // const handleDiscordLogin = () => {
  //   if (!isCheckedAgreement) {
  //     showErrorToast('请先同意用户协议和隐私协议');
  //     return
  //   }
  //   const keepLoginDays = isCheckedKeep ? 30 : 1;
  //   Cookies.set('keep_login', keepLoginDays.toString(), { expires: 30 });
  //   window.location.href = '/api/special/x/v1/auth?provider=discord'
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
    // SFtNABXGEb5rZxogl8p3cM

    let clientId = 'SFtNABXGEb5rZxogl8p3cM';
    if (location.origin == 'https://uat87.bizyair.cn') {
      clientId = 'SFa3AZe1W4bGz1HjM4xMt5';
    }
    if (location.origin == 'http://localhost:3000') {
      clientId = 'SF1RAE3KAmVBGTTHRkAL87';
    }
    if (location.origin == 'http://192.168.20.39:3000') {
      clientId = 'SFxCEfF3igUkbZcL4ZV1qp';
    }

    const ACCOUNT_ENDPOINT = 'https://account.siliconflow.cn';
    const authUrl = `${ACCOUNT_ENDPOINT}/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(window.location.origin + '/auth/callback')}`;

    localStorage.setItem('keep_login_days', keepLoginDays.toString());
    window.location.href = authUrl;

    // const clientId = 'SFIW4myD4HvRT9u9HF12hk';
    // const ACCOUNT_ENDPOINT = 'https://account.siliconflow.cn';
    // const authUrl = `${ACCOUNT_ENDPOINT}/oauth?client_id=${clientId}`;
    // console.log(authUrl)
    // const popup = window.open(authUrl, 'oauthPopup', 'width=600,height=600');
    // window.addEventListener('message', async event => {
    //   if (event.data.length > 0 && event.data[0]['secretKey'] !== undefined) {
    //     const authToken = encrypt(event.data[0]['secretKey']);
    //     Cookies.set('auth_token', authToken as string, {
    //       expires: keepLoginDays,
    //       Secure: false
    //     });

    //     if (popup) {
    //       popup.close();
    //       // router.push('/')
    //       if (sessionStorage.getItem('previousPage')) {
    //         location.href = sessionStorage.getItem('previousPage') as string
    //       } else {
    //         location.href = '/'
    //       }
    //     }
    //   }
    // });
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-slate-950">
      <ParticleEffect text="BizyAir" />
      <div className="absolute top-1/2 translate-y-40 left-1/2 -translate-x-1/2 ">
        <div className="flex items-center justify-center p-4 rounded-full bg-[#334155]/60 border border-slate-600">
          <Button
            className="mx-2 bg-[#6D28D9] hover:bg-[#6D28D9]/80 text-white rounded-full h-10"
            onClick={() => handleSiliconflowLogin()}
          >
            <div className="bg-white rounded  mr-1">
              <Image src={iconSiliconflow} alt="siliconflow" className="w-5 h-5" />
            </div>
            硅基流动登录
          </Button>
          <Button
            className="mx-2 bg-[#5AA65A] hover:bg-[#5AA65A]/80 text-white rounded-full h-10"
            onClick={() => handleWechatLogin()}
          >
            <Image src={iconWechat} alt="google" className="w-4 h-4" />
            微信登录
          </Button>
          {/* <Button className='mx-2 bg-[#5AA65A] hover:bg-[#5AA65A]/80 text-white rounded-full h-10' onClick={() => handleGoogleLogin()}>
            <Image src={iconGoogle} alt="google" className='w-4 h-4' />
            Google
          </Button>
          <Button className='mx-2 bg-[#6D28D9] hover:bg-[#6D28D9]/80 text-white rounded-full h-10' onClick={() => handleGithubLogin()}>
            <Image src={iconGithub} alt="github" className='w-4 h-4' />
            Github
          </Button>
          <Button className='mx-2 bg-[#5B64EC] hover:bg-[#5B64EC]/80 text-white rounded-full h-10' onClick={() => handleDiscordLogin()}>
            <Image src={iconDiscord} alt="discord" className='w-4 h-4' />
            Discord
          </Button> */}
        </div>
        <div className="flex items-center space-x-2 mx-auto mt-4" style={{ width: '200px' }}>
          <Checkbox
            id="terms-user"
            onCheckedChange={checked => setIsCheckedAgreement(checked as boolean)}
          />
          <label htmlFor="terms-user" className="text-sm text-gray-300">
            我同意
            <a href="/user-agreement" target="_blank" className="text-blue-400 hover:text-blue-300">
              用户协议
            </a>
            和
            <a href="/privacy-policy" target="_blank" className="text-blue-400 hover:text-blue-300">
              隐私协议
            </a>
          </label>
        </div>
        <div className="flex items-center space-x-2 w-48 mx-auto" style={{ width: '200px' }}>
          <Checkbox
            id="terms-keep"
            onCheckedChange={checked => setIsCheckedKeep(checked as boolean)}
          />
          <label htmlFor="terms-keep" className="text-sm text-gray-300">
            30天内保持登录
          </label>
        </div>
      </div>
    </div>
  );
}
