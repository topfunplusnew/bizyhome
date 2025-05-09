"use client";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import logo from '@/assets/images/logo.png';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { usePathname } from 'next/navigation';
import { IconMenu2 } from '@tabler/icons-react';
// import avatar from '@/assets/images/avatar.svg';
import clientHttpApi from '@/lib/clientHttpApi';
import { clientFetch } from '@/utils/clientFetch';
// import { encrypt } from '@/lib/encrypt';

declare global {
  interface Window {
    clarity: any;
  }
}

export default function HomeHead() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [avatarPic, setAvatarPic] = useState('https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/ViKdyI5vrD7XGNCXHuVTW4sPUXNusj3W.webp');
  
  const getAvatarPic = async () => {
    const metadataResponse = await clientFetch('/user/metadata');
    if (metadataResponse.data && metadataResponse.data.data && metadataResponse.data.data.avatar) {
      setAvatarPic(metadataResponse.data.data.avatar)
    }
  }
  useEffect(() => {
    const authToken = Cookies.get('auth_token');
    setIsAuthenticated(!!authToken);
    if (window.clarity && window.clarity.event) {
      window.clarity.event("page_load", { page: pathname });
    }
    getAvatarPic()
  }, [pathname]);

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
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleUserClick = () => {
    // 如果用户已登录，跳转到用户中心页面
    // 如果未登录，则跳转到登录页面
    if (isAuthenticated) {
      router.push('/wap/user');
    } else {
      sessionStorage.setItem('previousPage', window.location.href)
      router.push('/wap/login');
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
              <img 
                src={avatarPic} 
                alt="" 
                width={28} 
                height={28} 
                className="rounded-full" 
              />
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
              router.push('/community');
              setIsMenuOpen(false);
            }}>社区</li>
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
                // 调用登出API
                clientHttpApi.get('/api/user/logout')
                
                // 删除客户端cookie
                Cookies.remove('auth_token', { path: '/' });
                
                // 更新状态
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