'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import officialIcon from '@/assets/images/official.svg';
import publicityIcon from '@/assets/images/publicity.svg';
import modelsIcon from '@/assets/images/models.svg';
import myfolderIcon from '@/assets/images/myfolder.svg';
interface SidebarProps {
  currentPath: string;
}

export default function Sidebar({ currentPath }: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // 获取当前URL中的path参数，如果没有则使用传入的currentPath
  const urlPath = searchParams.get('path');
  const effectivePath = urlPath || currentPath;
  
  const menuItems = [
    { path: 'official', label: '快速开始', hint: '快速上手', icon: publicityIcon },
    { path: 'publicity', label: '工作流', hint: '浏览所有工作流', icon: officialIcon },
    { path: 'models', label: '模型', hint: '浏览所有模型', icon: modelsIcon },
  ];

  const createQueryString = (path: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('path', path);
    return params.toString();
  };

  return (
    <div className="h-full bg-[#020617] text-white p-4 box-border relative">
      {menuItems.map((item) => (
        <Link
          key={item.path}
          href={`${pathname}?${createQueryString(item.path)}`}
          className={`block mb-2 cursor-pointer p-2 rounded w-56 ${
            effectivePath === item.path ? 'bg-[#7C3AED]' : 'bg-slate-700'
          }`}
        >
          <span className='flex items-center gap-2'>
            <Image src={item.icon} alt={item.label} width={32} height={32} />
            <span className='font-bold'>
              {item.label}
              <span className='block text-xs font-normal text-[#F9FAFB]'>{item.hint}</span>
            </span>
          </span>
        </Link>
      ))}
      <Link
        href={`${pathname}?${createQueryString('my')}`}
        className={`block cursor-pointer p-2 absolute bottom-4 left-4 rounded w-56 ${
          effectivePath === 'my' ? 'bg-[#7C3AED]' : 'bg-slate-700'
        }`}> 
        <span className='flex items-center gap-2'>
          <Image src={myfolderIcon} alt={'我的'} width={32} height={32} />
          <span className='font-bold'>
            我的
            <span className='block text-xs font-normal text-[#F9FAFB]'>查看我的内容</span>
          </span>
        </span>
      </Link>
    </div>
  );
} 