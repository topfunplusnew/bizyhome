"use client";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import logo from '@/assets/images/logo.png';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import { clientFetch } from '@/utils/clientFetch';
import { useAuthStore } from '@/store/authStore';

import Cookies from 'js-cookie';

// import mdiLightBell from '@/assets/images/mdi-light--bell.svg';
import logIn from '@/assets/images/ic--twotone-log-in.svg';
// import avatar from '@/assets/images/avatar.svg';
import { usePathname } from 'next/navigation';
// import { useUser } from '@/hooks/useUser';

import { SplashCursor } from "./splash-cursor"
import UserInfoDialog from "./userInfo"
import { useState } from "react";

export default function HomeHead() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, setAuthenticated } = useAuthStore();
  const [isShowCurser, setIsShowCurser] = useState(false);
  const [avatarPic, setAvatarPic] = useState('https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/ViKdyI5vrD7XGNCXHuVTW4sPUXNusj3W.webp');

  const toCommunity = () => {
    if (isAuthenticated) {
      router.push('/community');
    } else {
      router.push('/login');
    }
  }

  const toLogin = () => {
    sessionStorage.setItem('previousPage', window.location.href)
    router.push('/login');
  }
  
  const getAvatarPic = async () => {
    const metadataResponse = await clientFetch('/user/metadata');
    if (metadataResponse.data && metadataResponse.data.data && metadataResponse.data.data.avatar) {
      setAvatarPic(metadataResponse.data.data.avatar)
    }
  }
  useEffect(() => {
    const authToken = Cookies.get('auth_token');
    setAuthenticated(!!authToken);
    
    if (window.clarity && window.clarity.event) {
      window.clarity.event("page_load", { page: pathname });
    }
    getAvatarPic()
  }, [pathname, setAuthenticated]);

  useEffect(() => {
    // 获取字典数据并存入sessionStorage
    const getDictData = async () => {
      // 检查sessionStorage中是否已有字典数据
      const cachedDict = sessionStorage.getItem('dictData');
      if (!cachedDict) {
        // 如果没有缓存数据，则请求接口
        const dictData = await clientFetch('/dict');
        if (dictData.data && dictData.data.data) {
          sessionStorage.setItem('dictData', JSON.stringify(dictData.data.data));
        }
      }
    };

    getDictData();
  }, []);

  return (
    <>
      {
        isShowCurser ? <SplashCursor /> : null
      }
      <div className="fixed  bg-slate-950/90 z-50 left-1/2 -translate-x-1/2 top-0 h-16 px-6 flex w-full mx-auto justify-between items-center">
        <h1 onClick={() => setIsShowCurser(!isShowCurser)}>
          <Image aria-hidden src={logo} alt="" width={96} height={28} />
        </h1>
        <ul className="flex gap-8">
          <li className={
            cn("cursor-pointer text-slate-400 hover:text-white", pathname?.includes('/home') ? 'text-white' : '')
          } onClick={() => router.push('/home')}>首页</li>
          <li className={
            cn("cursor-pointer text-slate-400 hover:text-white", pathname?.includes('/community') ? 'text-white' : '')
          } onClick={() => toCommunity()}>社区</li>
          <li className="cursor-pointer text-slate-400 hover:text-white" onClick={() => window.open('https://price.bizyair.cn/', '_blank')}>价格</li>
          <li className="cursor-pointer text-slate-400 hover:text-white" onClick={() => window.open('https://docs.bizyair.cn/', '_blank')}>文档</li>
        </ul>
        
        <div className="flex items-center gap-8">
          {/* <Image src={mdiLightBell} alt="" width={16} height={16} /> */}
          {isAuthenticated ? (
            <UserInfoDialog 
              triggerElement={
                (
                  avatarPic ? <img 
                    className="cursor-pointer rounded-full" 
                    src={avatarPic} 
                    alt="" 
                    width={32} 
                    height={32} 
                  /> : null
                )
              } 
            />
          ) : (
            <div onClick={() => toLogin()} className="h-12 px-8 py-2 rounded-[30px] border border-slate-800 justify-center items-center gap-2 inline-flex cursor-pointer">
              <div className="text-slate-300 text-sm leading-tight">立即登录</div>
              <Image src={logIn} alt="" width={16} height={16} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}