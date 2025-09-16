'use client';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import logo from '@/assets/images/logo.png';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
// import { clientFetch } from '@/utils/clientFetch';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import TopRightBanner from '../../banner/TopRightBanner';
import { useBannerStore } from '@/services/bannerService';

import Cookies from 'js-cookie';

// import mdiLightBell from '@/assets/images/mdi-light--bell.svg';
import logIn from '@/assets/images/ic--twotone-log-in.svg';
import iconGift from '@/assets/images/icon-gift.svg';
// import avatar from '@/assets/images/avatar.svg';
import { usePathname } from 'next/navigation';
// import { useUser } from '@/hooks/useUser';

import { SplashCursor } from './splash-cursor';
import UserInfoDialog from './userInfo';
import { useState } from 'react';
import { NotificationIcon } from './notification';
import Link from 'next/link';

interface HomeHeadProps {
  isMini?: boolean;
}

export default function HomeHead({ isMini = false }: HomeHeadProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, setAuthenticated } = useAuthStore();
  const { fetchUserMetadata, metadata, fetchUserWallet } = useUserStore();
  const { topRightBanners, fetchBanners } = useBannerStore();
  const isHoverFetchingRef = useRef(false);

  const handleAvatarEnter = () => {
    if (isHoverFetchingRef.current) return;
    isHoverFetchingRef.current = true;
    Promise.all([fetchUserMetadata(true), fetchUserWallet(true)])
      .catch(() => void 0)
      .finally(() => {
        isHoverFetchingRef.current = false;
      });
  };
  const [isShowCurser, setIsShowCurser] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  // const toCommunity = () => {
  //   if (isAuthenticated) {
  //     router.push('/community');
  //   } else {
  //     router.push('/login');
  //   }
  // };

  const countSetIsShowCurser = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount % 5 === 0) {
      setIsShowCurser(true);
    } else {
      setIsShowCurser(false);
    }
  };

  const toLogin = () => {
    if (sessionStorage.getItem('beforeChangePreviousPage')) {
      sessionStorage.setItem(
        'previousPage',
        sessionStorage.getItem('beforeChangePreviousPage') as string
      );
      sessionStorage.removeItem('beforeChangePreviousPage');
    } else {
      sessionStorage.setItem('previousPage', window.location.href);
    }
    router.push('/login');
  };

  const getUserData = async () => {
    await fetchUserMetadata(false);
    await fetchUserWallet(false);
  };

  useEffect(() => {
    const authToken = Cookies.get('auth_token');
    setAuthenticated(!!authToken);

    if (window.clarity && window.clarity.event) {
      window.clarity.event('page_load', { page: pathname });
    }

    if (authToken) {
      getUserData();
    }

    // 获取banner数据
    fetchBanners();
  }, [pathname, setAuthenticated]);

  return (
    <>
      {isShowCurser ? <SplashCursor /> : null}
      {/* TopRightBanner - 固定在右上角 */}

      <div
        className={cn(
          'z-50 h-16 flex justify-between items-center',
          isMini ? 'w-auto h-auto relative' : 'bg-slate-950/90 px-6 w-full mx-auto'
        )}
      >
        {!isMini && (
          <h1 className="w-[300px]">
            <Link href="/">
              <Image aria-hidden src={logo} alt="" width={142} height={42} />
            </Link>
          </h1>
        )}

        {!isMini && (
          <ul className="flex gap-8">
            <li
              className={cn(
                'cursor-pointer text-slate-400 hover:text-white',
                pathname?.includes('/home') ? 'text-white' : ''
              )}
              onClick={() => router.push('/home')}
            >
              首页
            </li>
            <li
              className={cn(
                'cursor-pointer text-slate-400 hover:text-white',
                pathname?.includes('/community') ? 'text-white' : ''
              )}
              onClick={() => router.push('/community')}
            >
              社区
            </li>
            <li
              className="cursor-pointer text-slate-400 hover:text-white"
              onClick={() => window.open('https://price.bizyair.cn/', '_blank')}
            >
              价格
            </li>
            <li
              className="cursor-pointer text-slate-400 hover:text-white"
              onClick={() => window.open('https://docs.bizyair.cn/', '_blank')}
            >
              文档
            </li>
          </ul>
        )}

        <div className={cn('flex items-center pl-2', isMini ? 'gap-4' : 'gap-8  w-[300px]')}>
          {!isMini && (
            <div className="w-[120px] h-16 relative">
              <TopRightBanner
                banners={topRightBanners}
                className="absolute right-0 top-1/2 -translate-y-1/2 w-[375px] h-12 origin-right sm:hidden md:block md:scale-50 lg:scale-50 xl:scale-75 2xl:scale-100"
              />
            </div>
          )}
          <Link href="/gift" target="_blank">
            <Image src={iconGift} alt="" width={20} height={20} />
          </Link>
          {isAuthenticated && <NotificationIcon className="text-slate-300 hover:text-white mr-1" />}
          {isAuthenticated ? (
            <div
              className="relative group"
              onMouseEnter={handleAvatarEnter}
              onPointerEnter={handleAvatarEnter}
            >
              {metadata?.avatar ? (
                <img
                  className="cursor-pointer rounded-full"
                  src={metadata.avatar}
                  alt=""
                  width={32}
                  height={32}
                  onClick={() => countSetIsShowCurser()}
                />
              ) : (
                <div className="cursor-pointer rounded-full w-8 h-8 overflow-hidden">
                  <img
                    src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/ViKdyI5vrD7XGNCXHuVTW4sPUXNusj3W.webp"
                    alt=""
                    width={32}
                    height={32}
                  />
                </div>
              )}
              <div className="absolute right-0 top-full mt-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <UserInfoDialog triggerElement={null} />
              </div>
            </div>
          ) : (
            <div
              onClick={() => toLogin()}
              className="h-12 px-8 py-2 rounded-[30px] border border-slate-800 justify-center items-center gap-2 inline-flex cursor-pointer"
            >
              <div className="text-slate-300 text-sm leading-tight">立即登录</div>
              <Image src={logIn} alt="" width={16} height={16} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
