"use client";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import logo from '@/assets/images/logo.png';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { usePathname } from 'next/navigation';
import { IconMenu2 } from '@tabler/icons-react';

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

  useEffect(() => {
    const authToken = Cookies.get('auth_token');
    setIsAuthenticated(!!authToken);
    if (window.clarity && window.clarity.event) {
      window.clarity.event("page_load", { page: pathname });
    }
  }, [pathname]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <div className="relative">
      <div className="h-14 px-4 flex justify-between items-center border border-gray-700 rounded-full mx-3 my-3">
        <h1 className="m-0 flex items-center">
          <Image aria-hidden src={logo} alt="BizyAir" width={80} height={24} />
        </h1>
        
        <div className="cursor-pointer pr-1" onClick={toggleMenu}>
          <IconMenu2 size={24} stroke={1.5} />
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
          </ul>
        </div>
      )}
    </div>
  );
} 