'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, usePathname } from 'next/navigation';
import officialIcon from '@/assets/images/official.svg';
import myIcon from '@/assets/images/publicity.svg';
import publicityIcon from '@/assets/images/workflow.svg';
import modelsIcon from '@/assets/images/models.svg';
import aiAplication from '@/assets/images/aiAplication.svg';
import workbench from '@/assets/images/workbench.svg';
import sidebarCutOff from '@/assets/images/sidebar-cut-off.svg';
import sidebarBorder from '@/assets/images/sidebar-border.svg';
import logo from '@/assets/images/logo.png';
import smlLogo from '@/assets/images/sml-logo.png';
import indentLeft from '@/assets/images/icon-park-outline--indent-left.svg';
import doubleLeft from '@/assets/images/icon-park-outline--double-left.svg';
import { useState } from 'react';

interface SidebarProps {
  currentPath: string;
  showLogo?: boolean;
}

export default function Sidebar({ showLogo = false }: SidebarProps) {
  const [isShowAll, setIsShowAll] = useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  // 获取当前URL中的path参数，如果没有则使用传入的currentPath
  const effectivePath = searchParams?.get('path') || (pathname === '/community' ? 'official' : '');

  const menuItems = [
    { path: 'official', label: '快速开始', icon: officialIcon },
    { path: 'publicity', label: '工作流', icon: publicityIcon },
    { path: 'models', label: '模型', icon: modelsIcon },
    { path: 'app', label: 'AI应用', icon: aiAplication },
  ];

  const createQueryString = (path: string) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.set('path', path);
    return params.toString();
  };

  return (
    <div
      className={`h-full text-white p-4 box-border relative transition-all ${isShowAll ? 'w-24' : 'w-64'}`}
    >
      {showLogo && (
        <div className="pb-[30px] pl-2 mt-[-4px]">
          <Link href="/">
            {!isShowAll ? (
              <Image
                className="w-[142px] h-[42px]"
                src={logo}
                alt="BizyAir"
                width={142}
                height={42}
              />
            ) : (
              <div className="w-[36px] h-[36px] pt-4 pl-2 box-content">
                <Image
                  className="w-[36px] h-[36px]"
                  src={smlLogo}
                  alt="BizyAir"
                  width={36}
                  height={36}
                />
              </div>
            )}
          </Link>
        </div>
      )}

      {menuItems.map(item => (
        <Link
          key={item.path}
          href={`/community?${createQueryString(item.path)}`}
          className={`block mb-4 cursor-pointer overflow-hidden px-4 py-2 border border-[#6D28D9]/0 rounded-full transition-all ${
            effectivePath === item.path ? 'bg-[#6D28D9]/30 border-[#6D28D9]/100' : ''
          }${!isShowAll ? 'w-56' : ''}`}
        >
          <span className="flex items-center gap-2 relative h-10">
            <Image
              className="absolute left-0 w-8 h-8"
              src={item.icon}
              alt={item.label}
              width={32}
              height={32}
            />
            {!isShowAll ? <span className="font-bold absolute left-10">{item.label}</span> : null}
          </span>
        </Link>
      ))}
      <div className="w-full h-1 py-2">
        <Image
          className={`w-full h-1 transition-all ${isShowAll ? 'opacity-0' : 'opacity-100'}`}
          src={sidebarCutOff}
          alt={'sidebarCutOff'}
          width={250}
          height={6}
        />
      </div>

      <Link
        href={`/workbench`}
        className={`block mt-4 cursor-pointer px-4 py-2 border border-[#6D28D9]/0 rounded-full  ${
          pathname === '/workbench' ? 'bg-[#6D28D9]/30 border-[#6D28D9]/100' : ''
        }${!isShowAll ? 'w-56' : ''}`}
      >
        <span className="flex items-center gap-2 relative h-10">
          <Image
            className="absolute left-0 w-8 h-8"
            src={workbench}
            alt={'我的工作台'}
            width={32}
            height={32}
          />
          {!isShowAll ? <span className="font-bold absolute left-10">工作台</span> : null}
        </span>
      </Link>
      <Link
        href={`/community?${createQueryString('my')}`}
        className={`block mt-4 cursor-pointer px-4 py-2 border border-[#6D28D9]/0 rounded-full  ${
          effectivePath === 'my' ? 'bg-[#6D28D9]/30 border-[#6D28D9]/100' : ''
        }${!isShowAll ? 'w-56' : ''}`}
      >
        <span className="flex items-center gap-2 relative h-10">
          <Image
            className="absolute left-0 w-8 h-8"
            src={myIcon}
            alt={'我的'}
            width={32}
            height={32}
          />
          {!isShowAll ? <span className="font-bold absolute left-10">我的</span> : null}
        </span>
      </Link>

      <Image
        className="h-full w-1 absolute top-0 right-0"
        src={sidebarBorder}
        alt={'sidebarBorder'}
        width={10}
        height={6}
      />

      <Image
        className={`fixed bottom-0 left-56 w-8 h-8 cursor-pointer transition-all ${isShowAll ? 'opacity-0' : 'opacity-100'}`}
        src={doubleLeft}
        alt={'sidebarBorder'}
        width={10}
        height={6}
        onClick={() => setIsShowAll(!isShowAll)}
      />
      <Image
        className={`fixed bottom-0 rotate-180 left-0 w-8 h-8 cursor-pointer transition-all ${isShowAll ? 'opacity-100' : 'opacity-0'}`}
        src={indentLeft}
        alt={'sidebarBorder'}
        width={10}
        height={6}
        onClick={() => setIsShowAll(!isShowAll)}
      />
    </div>
  );
}
