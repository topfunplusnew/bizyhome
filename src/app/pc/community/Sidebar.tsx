'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import officialIcon from '@/assets/images/official.svg';
import publicityIcon from '@/assets/images/publicity.svg';
import modelsIcon from '@/assets/images/models.svg';
import myfolderIcon from '@/assets/images/myfolder.svg';
import sidebarCutOff from '@/assets/images/sidebar-cut-off.svg';
import sidebarBorder from '@/assets/images/sidebar-border.svg';
import logo from '@/assets/images/logo.png';

interface SidebarProps {
  currentPath: string;
  showLogo?: boolean;
}

export default function Sidebar({ currentPath, showLogo = false }: SidebarProps) {
  const searchParams = useSearchParams();
  // 获取当前URL中的path参数，如果没有则使用传入的currentPath
  const urlPath = searchParams?.get('path');
  const effectivePath = urlPath || currentPath;
  
  const menuItems = [
    { path: 'official', label: '快速开始', icon: publicityIcon },
    { path: 'publicity', label: '工作流', icon: officialIcon },
    { path: 'models', label: '模型', icon: modelsIcon },
  ];

  const createQueryString = (path: string) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.set('path', path);
    return params.toString();
  };

  return (
    <div className="h-full text-white p-4 box-border relative">
      {showLogo && (
        <div className="mb-6 pl-3">
          <Link href='/'>
            <Image src={logo} alt="BizyAir" width={100} height={30} />
          </Link>
        </div>
      )}
      
      {menuItems.map((item) => (
        <Link
          key={item.path}
          href={`/community?${createQueryString(item.path)}`}
          className={`block mb-4 cursor-pointer px-4 py-2 w-56 border border-[#6D28D9]/0 rounded-full ${
            effectivePath === item.path ? 'bg-[#6D28D9]/30 border-[#6D28D9]/100' : ''
          }`}
        >
          <span className='flex items-center gap-2'>
            <Image src={item.icon} alt={item.label} width={32} height={32} />
            <span className='font-bold'>
              {item.label}
            </span>
          </span>
        </Link>
      ))}
      <div className='w-full h-1 py-2'>
        <Image className='w-full h-1' src={sidebarCutOff} alt={'sidebarCutOff'} width={250} height={6} />
      </div>
      <Link
        href={`/community?${createQueryString('my')}`}
        className={`block mt-4 cursor-pointer px-4 py-2 w-56 border border-[#6D28D9]/0 rounded-full  ${
          effectivePath === 'my' ? 'bg-[#6D28D9]/30 border-[#6D28D9]/100' : ''
        }`}> 
        <span className='flex items-center gap-2'>
          <Image src={myfolderIcon} alt={'我的'} width={32} height={32} />
          <span className='font-bold'>
            我的
          </span>
        </span>
      </Link>
      
      <Image className='h-full w-1 absolute top-0 right-0' src={sidebarBorder} alt={'sidebarBorder'} width={10} height={6} />
      
      
    </div>
  );
} 