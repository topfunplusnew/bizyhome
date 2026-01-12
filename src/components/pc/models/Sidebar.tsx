'use client';
import Image from 'next/image';
import { useSearchParams, usePathname, useRouter } from 'next/navigation';
import { isLoginPermit } from '@/utils/utils';
import { useUserStore } from '@/store/userStore';
import mcpIcon from '@/assets/images/MCP.svg';
import sidebarCutOff from '@/assets/images/sidebar-cut-off.svg';
import logo from '@/assets/images/logo.png';
import smlLogo from '@/assets/images/sml-logo.png';
import { useState, useEffect } from 'react';
import indentLeft from '@/assets/images/indentLeft.svg';
// import doubleLeft from '@/assets/images/menu.svg';

import sidebar1Icon from '@/assets/images/sidebar-1.svg';
import sidebar2Icon from '@/assets/images/sidebar-2.svg';
// import sidebar3Icon from '@/assets/images/sidebar-3.svg';
import sidebar4Icon from '@/assets/images/sidebar-4.svg';
import sidebar5Icon from '@/assets/images/sidebar-5.svg';
import sidebar6Icon from '@/assets/images/sidebar-6.svg';
import sidebar7Icon from '@/assets/images/sidebar-7.svg';
import sidebar8Icon from '@/assets/images/sidebar-8.svg';
import sidebar9Icon from '@/assets/images/sidebar-9.svg';
import sidebar11Icon from '@/assets/images/sidebar-11.svg';
// import sidebar10Icon from '@/assets/images/sidebar-10.svg';
import docIcon from '@/assets/images/file-text.svg';
import arrowIcon from '@/assets/images/document_arrow.svg';
interface SidebarProps {
  currentPath: string;
  showLogo?: boolean;
}

export default function Sidebar({ showLogo = false }: SidebarProps) {
  const [isShowAll, setIsShowAll] = useState(false);
  const [iconsLoaded, setIconsLoaded] = useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { metadata: currentUser } = useUserStore();
  // 获取当前URL中的path参数，如果没有则使用传入的currentPath
  const effectivePath = `${pathname}?path=${searchParams?.get('path') || (pathname === '/community' ? 'app' : '')}`;

  // 预加载所有图标
  useEffect(() => {
    const iconUrls = [
      sidebar1Icon.src,
      sidebar4Icon.src,
      sidebar5Icon.src,
      sidebar6Icon.src,
      sidebar8Icon.src,
      sidebar9Icon.src,
      mcpIcon.src,
      indentLeft.src,
    ];

    let loadedCount = 0;
    const totalIcons = iconUrls.length;

    const checkAllLoaded = () => {
      loadedCount++;
      if (loadedCount === totalIcons) {
        setIconsLoaded(true);
      }
    };

    iconUrls.forEach(url => {
      const img = new window.Image();
      img.onload = checkAllLoaded;
      img.onerror = checkAllLoaded; // 即使加载失败也继续
      img.src = url;
    });
  }, []);
  // 判断菜单项是否激活
  const isActive = (itemRouter: string, itemPath: string) => {
    if (itemRouter === 'pc/user') {
      if (pathname === '/pc/user') {
        return true;
      }
      // 如果是具体的个人空间页面 /user/[userId]，则只有是自己的空间才高亮
      const userMatch = pathname?.match(/^\/(?:pc\/)?userspace\/([^\/]+)$/);
      if (userMatch) {
        const urlUserId = userMatch[1];
        return !!currentUser?.id && urlUserId === currentUser.id;
      }
      return false;
    }
    return effectivePath === `/${itemRouter}?path=${itemPath}`;
  };

  const menuItems = [
    { router: '', path: '', label: '首页', icon: sidebar1Icon, className: 'sidebar1' },
    {
      router: 'community',
      path: 'app',
      label: 'AI应用',
      icon: sidebar6Icon,
      className: 'sidebar6',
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
      path: 'mcp',
      label: 'MCP',
      icon: mcpIcon,
      className: 'mcpIcon',
    },
  ];
  const menuItems2 = [
    { router: 'workbench', path: '', label: '工作台', icon: sidebar9Icon, className: 'sidebar9' },
    {
      router: 'pc/user',
      path: '',
      label: '个人中心',
      icon: sidebar8Icon,
      className: 'sidebar8',
    },
    {
      router: 'publish/model',
      path: 'model',
      label: '发布模型',
      icon: sidebar2Icon,
      className: 'sidebar11',
    },
    // { router: 'teamspace', path: '', label: '团队空间', icon: sidebar10Icon },
  ];

  const createQueryString = (path: string) => {
    if (path === '') {
      return '';
    }
    const params = new URLSearchParams();
    params.set('path', path);
    const query = params.toString();
    return query ? `?${query}` : '';
  };

  // 处理菜单项点击
  const handleMenuItemClick = (route: string, path: string) => {
    let targetPath = `/${route}${createQueryString(path)}`;
    // 点击个人中心且已登录时，直接跳转到自己的空间，避免中间重定向导致的闪烁
    if (route === 'pc/user' && currentUser?.id) {
      targetPath = `/userspace/${currentUser.id}`;
    } else if (route === 'pc/user') {
      targetPath = '/user';
    }

    // 检查是否需要登录权限（工作台）
    const needsLogin = route === 'workbench' || route === 'publish/model';

    if (needsLogin) {
      isLoginPermit(() => {
        router.push(targetPath);
      });
    } else {
      router.push(targetPath);
    }
  };

  // 处理 Logo 点击
  const handleLogoClick = () => {
    router.push('/');
  };

  return (
    <div
      className={`h-full text-white p-4 box-border relative transition-all ${isShowAll ? 'w-[84px]' : 'w-48'}`}
    >
      {showLogo && (
        <div className="pb-[30px] pl-2 mt-[-4px]">
          <div onClick={handleLogoClick} className="cursor-pointer">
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
          </div>
        </div>
      )}

      {menuItems.map(item => (
        <div
          key={item.router + item.path}
          onClick={() => handleMenuItemClick(item.router, item.path)}
          className={`block mb-2 cursor-pointer overflow-hidden px-4 py-2 rounded-full transition-all ${
            isActive(item.router, item.path) ? 'bg-[#6E29F680]/50 ' : ''
          }${!isShowAll ? 'w-40' : ''}`}
        >
          <span className="flex items-center gap-2 relative h-5">
            <span
              className={`${item.className} absolute left-0 w-5 h-5 transition-opacity ${
                iconsLoaded
                  ? `bg-slate-400 hover:bg-white ${isActive(item.router, item.path) ? 'bg-white' : 'bg-slate-400'}`
                  : 'opacity-0'
              }`}
            ></span>
            {!isShowAll ? <span className="absolute left-10 text-sm">{item.label}</span> : null}
          </span>
        </div>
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
        <div
          key={item.router + item.path}
          onClick={() => handleMenuItemClick(item.router, item.path)}
          className={`block mb-2 cursor-pointer overflow-hidden px-4 py-2 rounded-full transition-all ${
            isActive(item.router, item.path) ? 'bg-[#6E29F680]/50 ' : ''
          }${!isShowAll ? 'w-40' : ''}`}
        >
          <span className="flex items-center gap-2 relative h-5">
            <span
              className={`${item.className} absolute left-0 w-5 h-5 transition-opacity ${
                iconsLoaded
                  ? `bg-slate-400 hover:bg-white ${isActive(item.router, item.path) ? 'bg-white' : 'bg-slate-400'}`
                  : 'opacity-0'
              }`}
            ></span>
            {!isShowAll ? <span className="absolute left-10 text-sm">{item.label}</span> : null}
          </span>
        </div>
      ))}
      <div
        className={`${!isShowAll && '-scale-x-100'} z-[100] indentLeft fixed top-[15px] left-4 w-6 h-6 cursor-pointer transition-all ${
          iconsLoaded ? 'bg-white/50 hover:bg-white' : 'opacity-0'
        }`}
        onClick={() => setIsShowAll(!isShowAll)}
      ></div>
      <div
        className={`fixed bottom-10 left-4 gap-2 transition-all ${
          !isShowAll ? 'flex w-40' : 'hidden'
        }`}
      >
        <div
          onClick={() => window.open('https://docs.bizyair.cn/', '_blank')}
          className="flex-1 border border-[#FFFFFF1A]  hover:bg-[#1e293b] rounded-xl py-2 flex flex-col items-center justify-center cursor-pointer transition-all group"
        >
          <span className="text-[12px] text-[#94A3B8] group-hover:text-white transition-colors leading-tight text-center">
            文档
          </span>
          <span className="text-[12px] text-[#94A3B8] group-hover:text-white transition-colors leading-tight text-center">
            中心
          </span>
        </div>
        <div
          onClick={() =>
            window.open(
              'https://siliconflow.feishu.cn/wiki/RsoiwFqhUib1iEktf0BcjQMFnef?from=from_copylink',
              '_blank'
            )
          }
          className="flex-1 border border-[#FFFFFF1A]  hover:bg-[#1e293b] rounded-xl py-2 flex flex-col items-center justify-center cursor-pointer transition-all group"
        >
          <span className="text-[12px] text-[#94A3B8] group-hover:text-white transition-colors leading-tight text-center">
            用户
          </span>
          <span className="text-[12px] text-[#94A3B8] group-hover:text-white transition-colors leading-tight text-center">
            工具书
          </span>
        </div>
      </div>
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
        .sidebar11 {
          mask: url(${sidebar11Icon.src}) no-repeat center center;
          mask-size: 90% 90%; /* 90% 90% 先临时解决图片大小不一致问题 */
        }
        .doc {
          mask: url(${docIcon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .arrow {
          mask: url(${arrowIcon.src}) no-repeat center center;
          mask-size: 100% 100%;
        }
        .indentLeft {
          mask: url(${indentLeft.src}) no-repeat center center;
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
