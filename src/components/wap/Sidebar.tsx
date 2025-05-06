'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

interface SidebarProps {
  currentPath: string;
  showLogo?: boolean;
}

export default function Sidebar({ currentPath }: SidebarProps) {
  const searchParams = useSearchParams();
  // 获取当前URL中的path参数，如果没有则使用传入的currentPath
  const urlPath = searchParams?.get('path');
  const effectivePath = urlPath || currentPath;
  
  const menuItems = [
    { path: 'official', label: '快速开始' },
    { path: 'publicity', label: '工作流' },
    { path: 'models', label: '模型' },
    { path: 'my', label: '我的' },
  ];

  const createQueryString = (path: string) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.set('path', path);
    return params.toString();
  };

  return (
    <div className="text-white p-4 pr-0 box-border relative flex">
      
      {menuItems.map((item) => (
        <Link
          key={item.path}
          href={`/community?${createQueryString(item.path)}`}
          className={`block cursor-pointer px-2 py-1 rounded-full ${
            effectivePath === item.path ? 'bg-[#6D28D9]' : ''
          }`}
        >
          <span className='flex items-center gap-1'>
            <span className='text-sm'>
              {item.label}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
} 