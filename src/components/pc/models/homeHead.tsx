"use client";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import logo from '@/assets/images/logo.png';
import { useEffect, useState } from 'react';

import Cookies from 'js-cookie';

import mdiLightBell from '@/assets/images/mdi-light--bell.svg';
import logIn from '@/assets/images/ic--twotone-log-in.svg';
import avatar from '@/assets/images/avatar.svg';
import { usePathname } from 'next/navigation';
// import { useUser } from '@/hooks/useUser';

import { SplashCursor } from "./splash-cursor"
import UserInfoDialog from "./userInfo"

import { encrypt } from '@/lib/encrypt';
declare global {
  interface Window {
    clarity: any;
  }
}


export default function HomeHead() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOpenUserInfo, setisOpenUserInfo] = useState(false);
  const [isShowCurser, setIsShowCurser] = useState(false);

  useEffect(() => {
    const authToken = Cookies.get('auth_token');
    setIsAuthenticated(!!authToken);
    if (window.clarity && window.clarity.event) {
      window.clarity.event("page_load", { page: pathname });
    }
    
  }, []);

  const showInfo = () => {
    setisOpenUserInfo(true)
  };
  // const { user } = useUser();
// console.log(user,'user');

  const perceptionTest = (bool: boolean) => {
    const authToken = Cookies.get('auth_token');
    setIsAuthenticated(!!authToken);
    setisOpenUserInfo(bool)
  }

  const openOAuthPopup = async () => {
    const clientId = 'SFaJLLq0y6CAMoyDm81aMu';
    const ACCOUNT_ENDPOINT = 'https://account.siliconflow.cn';
    const authUrl = `${ACCOUNT_ENDPOINT}/oauth?client_id=${clientId}`;
    const popup = window.open(authUrl, 'oauthPopup', 'width=600,height=600');
    window.addEventListener('message', async event => {
      if (event.data.length > 0 && event.data[0]['secretKey'] !== undefined) {
        // console.log(event.data[0]['secretKey'])
        // console.log(encryptWithExpiry(event.data[0]['secretKey']))
        const authToken = encrypt(event.data[0]['secretKey']);
        Cookies.set('auth_token', authToken as string, {
          expires: 30,
          Secure: false
        });
        
        setIsAuthenticated(true); // 更新认证状态
        if (popup) {
          popup.close();
        }
      }
    });
  };

  return (
    <div>
      {
        isShowCurser ? <SplashCursor /> : null
      }
      <div className="fixed  bg-slate-950/70 z-50 left-1/2 -translate-x-1/2 top-4 h-16 px-6 flex w-[1200px] mx-auto justify-between items-center border border-gray-700 rounded-[40px]">
        <h1 onClick={() => setIsShowCurser(!isShowCurser)}>
          <Image aria-hidden src={logo} alt="" width={96} height={28} />
        </h1>
        <ul className="flex gap-8">
          <li className="cursor-pointer text-slate-400 hover:text-white" onClick={() => router.push('/')}>首页</li>
          <li className="cursor-pointer text-slate-400 hover:text-white" onClick={() => router.push('/community')}>社区</li>
          <li className="cursor-pointer text-slate-400 hover:text-white" onClick={() => window.open('https://bizyair-price.siliconflow.com/', '_blank')}>价格</li>
          <li className="cursor-pointer text-slate-400 hover:text-white" onClick={() => window.open('https://bizyair-docs.siliconflow.com/', '_blank')}>文档</li>
        </ul>
        
        <div className="flex items-center gap-8">
          <Image src={mdiLightBell} alt="" width={16} height={16} />
          {isAuthenticated ? (
            <Image onClick={showInfo} className="cursor-pointer" src={avatar} alt="" width={32} height={32} />
          ) : (
            <div onClick={openOAuthPopup} className="h-12 px-8 py-2 rounded-[30px] border border-slate-800 justify-center items-center gap-2 inline-flex">
              <div className="text-slate-300 text-sm leading-tight cursor-pointer">立即登录</div>
              <Image src={logIn} alt="" width={16} height={16} />
            </div>
          )}
        </div>
        <UserInfoDialog open={isOpenUserInfo} onOpenChange={(open) => perceptionTest(open)} />
      </div>
    </div>
  );
}