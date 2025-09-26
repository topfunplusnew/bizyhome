'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, usePathname } from 'next/navigation';
// import officialIcon from '@/assets/images/official.svg';
// import myIcon from '@/assets/images/publicity.svg';
// import publicityIcon from '@/assets/images/workflow.svg';
// import modelsIcon from '@/assets/images/models.svg';
// import aiAplication from '@/assets/images/aiAplication.svg';
import mcpIcon from '@/assets/images/MCP.svg';
// import workbench from '@/assets/images/workbench.svg';
import sidebarCutOff from '@/assets/images/sidebar-cut-off.svg';
import logo from '@/assets/images/logo.png';
import smlLogo from '@/assets/images/sml-logo.png';
// import indentLeft from '@/assets/images/icon-park-outline--indent-left.svg';
// import doubleLeft from '@/assets/images/icon-park-outline--double-left.svg';
import { useState } from 'react';
import indentLeft from '@/assets/images/outdent.svg';
import doubleLeft from '@/assets/images/menu.svg';

import sidebar1Icon from '@/assets/images/sidebar-1.svg';
import sidebar2Icon from '@/assets/images/sidebar-2.svg';
// import sidebar3Icon from '@/assets/images/sidebar-3.svg';
import sidebar4Icon from '@/assets/images/sidebar-4.svg';
import sidebar5Icon from '@/assets/images/sidebar-5.svg';
import sidebar6Icon from '@/assets/images/sidebar-6.svg';
import sidebar7Icon from '@/assets/images/sidebar-7.svg';
import sidebar8Icon from '@/assets/images/sidebar-8.svg';
import sidebar9Icon from '@/assets/images/sidebar-9.svg';
// import sidebar10Icon from '@/assets/images/sidebar-10.svg';

interface SidebarProps {
  currentPath: string;
  showLogo?: boolean;
}

export default function Sidebar({ showLogo = false }: SidebarProps) {
  const [isShowAll, setIsShowAll] = useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  // 获取当前URL中的path参数，如果没有则使用传入的currentPath
  const effectivePath = `${pathname}?path=${searchParams?.get('path') || (pathname === '/community' ? 'official' : '')}`;
  const menuItems = [
    { router: '', path: '', label: '首页', icon: sidebar1Icon, className: 'sidebar1' },
    {
      router: 'community',
      path: 'official',
      label: '快速开始',
      icon: sidebar2Icon,
      className: 'sidebar2',
    },
    // { router: 'community', path: 'images', label: '作品广场', icon: sidebar3Icon },
    {
      router: 'community',
      path: 'models',
      label: '模型',
      icon: sidebar4Icon,
      className: 'sidebar4',
    },
    {
      router: 'community',
      path: 'publicity',
      label: '工作流',
      icon: sidebar5Icon,
      className: 'sidebar5',
    },

    {
      router: 'community',
      path: 'app',
      label: 'AI应用',
      icon: sidebar6Icon,
      className: 'sidebar6',
    },
    // {
    //   router: 'community',
    //   path: 'mcp',
    //   label: 'MCP',
    //   icon: mcpIcon,
    //   className: 'mcpIcon',
    // },
    // { router: 'mcp', path: '', label: 'MCP', icon: sidebar7Icon, className: 'sidebar7' },
  ];
  const menuItems2 = [
    {
      router: 'community',
      path: 'my',
      label: '个人中心',
      icon: sidebar8Icon,
      className: 'sidebar8',
    },
    { router: 'workbench', path: '', label: '工作台', icon: sidebar9Icon, className: 'sidebar9' },
    // { router: 'teamspace', path: '', label: '团队空间', icon: sidebar10Icon },
  ];

  const createQueryString = (path: string) => {
    if (path === '') {
      return '';
    }
    const params = new URLSearchParams(searchParams?.toString());
    params.set('path', path);
    return params.toString();
  };

  return (
    <div
      className={`h-full text-white p-4 box-border relative transition-all ${isShowAll ? 'w-[84px]' : 'w-48'}`}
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
          key={item.router + item.path}
          href={`/${item.router}?${createQueryString(item.path)}`}
          className={`block mb-2 cursor-pointer overflow-hidden px-4 py-2 rounded-full transition-all ${
            effectivePath === `/${item.router}?path=${item.path}` ? 'bg-[#6E29F680]/50 ' : ''
          }${!isShowAll ? 'w-40' : ''}`}
        >
          <span className="flex items-center gap-2 relative h-5">
            <span
              className={`${item.className} absolute left-0 w-5 h-5 bg-slate-400 hover:bg-white ${effectivePath === `/${item.router}?path=${item.path}` ? 'bg-white' : 'bg-slate-400'}`}
            ></span>
            {!isShowAll ? <span className="absolute left-10 text-sm">{item.label}</span> : null}
          </span>
        </Link>
      ))}
      <div className="w-full h-1 py-4 mb-2">
        <Image
          className={`w-full h-1 transition-all ${isShowAll ? 'opacity-0' : 'opacity-100'}`}
          src={sidebarCutOff}
          alt={'sidebarCutOff'}
          width={250}
          height={6}
        />
      </div>
      {menuItems2.map(item => (
        <Link
          key={item.router + item.path}
          href={`/${item.router}?${createQueryString(item.path)}`}
          className={`block mb-2 cursor-pointer overflow-hidden px-4 py-2 rounded-full transition-all ${
            effectivePath === `/${item.router}?path=${item.path}` ? 'bg-[#6E29F680]/50 ' : ''
          }${!isShowAll ? 'w-40' : ''}`}
        >
          <span className="flex items-center gap-2 relative h-5">
            <span
              className={`${item.className} absolute left-0 w-5 h-5 bg-slate-400 hover:bg-white ${effectivePath === `/${item.router}?path=${item.path}` ? 'bg-white' : 'bg-slate-400'}`}
            ></span>
            {!isShowAll ? <span className="absolute left-10 text-sm">{item.label}</span> : null}
          </span>
        </Link>
      ))}
      <div
        className={`indentLeft fixed bottom-2 left-4 w-6 h-6 cursor-pointer transition-all ${
          !isShowAll ? 'indentLeft' : 'doubleLeft'
        } bg-white/50 hover:bg-white`}
        onClick={() => setIsShowAll(!isShowAll)}
      ></div>
      {/* <div
        className={`doubleLeft fixed bottom-0 left-4 w-8 h-8 cursor-pointer transition-all ${
          !isShowAll ? 'hidden' : 'block'
        } bg-white/50 hover:bg-white`}
        onClick={() => setIsShowAll(!isShowAll)}
      ></div> */}
      {/* <Image
        className={`fixed bottom-0 rotate-180 left-4 w-8 h-8 cursor-pointer transition-all ${isShowAll ? 'block' : 'none'}`}
        src={doubleLeft}
        alt={'sidebarBorder'}
        width={10}
        height={6}
        onClick={() => setIsShowAll(!isShowAll)}
      /> */}
      <style jsx>{`
        .sidebar1 {
          mask: url(${sidebar1Icon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .sidebar2 {
          mask: url(${sidebar2Icon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .sidebar4 {
          mask: url(${sidebar4Icon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .sidebar5 {
          mask: url(${sidebar5Icon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .sidebar6 {
          mask: url(${sidebar6Icon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .sidebar7 {
          mask: url(${sidebar7Icon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .sidebar8 {
          mask: url(${sidebar8Icon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .sidebar9 {
          mask: url(${sidebar9Icon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .indentLeft {
          mask: url(${indentLeft.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .doubleLeft {
          mask: url(${doubleLeft.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .mcpIcon {
          mask: url(${mcpIcon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
      `}</style>
    </div>
  );
}
