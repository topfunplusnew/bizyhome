"use client";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import logo from '@/assets/images/logo.png';
import { useEffect, useState } from 'react';
// import Cookies from 'js-cookie';
import { usePathname } from 'next/navigation';
import { IconMenu2 } from '@tabler/icons-react';
import avatar from '@/assets/images/avatar.svg';
import { encrypt } from '@/lib/encrypt';

declare global {
  interface Window {
    clarity: any;
  }
}

export default function HomeHead() {
  const router = useRouter();
  const pathname = usePathname();
  // const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    // const authToken = Cookies.get('auth_token');
    // setIsAuthenticated(!!authToken);
    if (window.clarity && window.clarity.event) {
      window.clarity.event("page_load", { page: pathname });
    }
  }, [pathname]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const openOAuthPopup = async () => {
    const clientId = 'SFaJLLq0y6CAMoyDm81aMu';
    const ACCOUNT_ENDPOINT = 'https://account.siliconflow.cn';
    const authUrl = `${ACCOUNT_ENDPOINT}/oauth?client_id=${clientId}`;
    const popup = window.open(authUrl, 'oauthPopup', 'width=600,height=600');
    window.addEventListener('message', async event => {
      if (event.data.length > 0 && event.data[0]['secretKey'] !== undefined) {
        const authToken = encrypt(event.data[0]['secretKey']);
        Cookies.set('auth_token', authToken as string, {
          expires: 1,
          Secure: false
        });
        
        setIsAuthenticated(true);
        if (popup) {
          popup.close();
        }
      }
    });
  };

  const handleUserClick = () => {
    // 如果用户已登录，跳转到用户中心页面
    // 如果未登录，则打开登录窗口
    if (isAuthenticated) {
      router.push('/wap/user');
    } else {
      openOAuthPopup();
    }
  };

  return (
    <div className="relative">
      <div className="h-14 px-4 flex justify-between items-center border border-gray-700 rounded-full mx-3 my-3">
        <h1 className="m-0 flex items-center">
          <Image aria-hidden src={logo} alt="BizyAir" width={80} height={24} />
        </h1>
        
        <div className="flex items-center">
          {/* 用户头像/登录按钮 */}
          <div className="mr-4 cursor-pointer" onClick={handleUserClick}>
            {isAuthenticated ? (
              <Image src={avatar} alt="" width={28} height={28} className="rounded-full" />
            ) : (
              <div className="h-8 px-3 py-1 rounded-full border border-slate-700 flex justify-center items-center text-xs text-slate-300">
                登录
              </div>
            )}
          </div>
          
          {/* 菜单按钮 */}
          <div className="cursor-pointer pr-1" onClick={toggleMenu}>
            <IconMenu2 size={24} stroke={1.5} />
          </div>
        </div>
      </div>
      
      {isMenuOpen && (
        <div className="absolute top-16 right-3 w-36 bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-50">
          <ul className="py-2">
            <li className="px-4 py-2 cursor-pointer hover:bg-gray-700" onClick={() => {
              router.push('/');
              setIsMenuOpen(false);
            }}>首页</li>
            <li className="px-4 py-2 cursor-pointer hover:bg-gray-700" onClick={() => {
              router.push('https://bizyair-price.siliconflow.com/');
              setIsMenuOpen(false);
            }}>价格</li>
            <li className="px-4 py-2 cursor-pointer hover:bg-gray-700" onClick={() => {
              router.push('https://bizyair-docs.siliconflow.com/');
              setIsMenuOpen(false);
            }}>文档</li>
            {isAuthenticated && (
              <li className="px-4 py-2 cursor-pointer hover:bg-gray-700" onClick={() => {
                Cookies.remove('auth_token');
                setIsAuthenticated(false);
                setIsMenuOpen(false);
              }}>退出登录</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
} 