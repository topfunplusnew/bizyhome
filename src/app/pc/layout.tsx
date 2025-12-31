'use client';
import HomeHead from '@/components/pc/models/homeHead';
import Sidebar from '@/components/pc/models/Sidebar';
import FloatingHelpButton from '@/components/pc/models/FloatingHelpButton';
// import type { Metadata } from 'next';
import { usePathname, useSearchParams } from 'next/navigation';

// export const metadata: Metadata = {
//   title: 'BizyAir: 基于ComfyUI的即开即用的云端AI创作空间',
//   description: '稳定、高效、变现——云端ComfyUI全托管方案，开放AI应用市场，让创意轻松变现。',
//   keywords:
//     'Wan,AI Video,ComfyUI,Flux,Krea,Diffusers,StableDiffusion,SD,Comfy workflow,AI,AI App,ipadpter,controlnet,animatediff,liveportrait,image generation,Workflow,LoRA,SD Models,checkpoint,lora,webui,AI image',
// };
const whiteUrlsSidebar: string[] = [
  '/community',
  '/',
  '/workbench',
  '/community/models/publicity/{id}',
  '/community/mcp/{id}',
  '/community/models/my/{id}',
  '/search',
  '/publish/model',
  '/claim-coupons',
  '/coupon-center',
  '/user/topup',
  '/user/orders',
  '/user/bills',
  '/user/api-key',
  '/user/instances',
  '/gift',
  '/publish/mcp',
  '/publish',
];
const blackUrlHead: string[] = ['/comfy-ui'];
// 判端是否在名单内
function isInList(url: string, type: string): boolean {
  let res = false,
    whiteUrls: string[] = [];
  if (type === 'sidebar') {
    whiteUrls = whiteUrlsSidebar;
  } else if (type === 'head') {
    whiteUrls = blackUrlHead;
  }
  res = whiteUrls.some(whiteUrl => {
    if (whiteUrl.includes('{id}')) {
      const pattern = whiteUrl.replace('{id}', '[^/]+$');
      return new RegExp(pattern).test(url);
    }
    return url === whiteUrl;
  });
  return res;
}
export default function PCLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const searchParams = useSearchParams();
  const pathName = usePathname();
  const currentPath = searchParams?.get('path') || 'app';
  // const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
  //   // console.log(e.currentTarget.scrollTop);
  //   if (pathName !== '/') return;
  //   if (
  //     e.currentTarget.scrollTop + e.currentTarget.clientHeight >=
  //     e.currentTarget.scrollHeight - 250
  //   ) {
  //     setIsBottom(true);
  //   } else {
  //     setIsBottom(false);
  //   }
  // };
  return (
    <div className="pc-layout">
      {!isInList(pathName, 'head') && <HomeHead />}
      <div
        className={`flex w-full ${!isInList(pathName, 'head') ? 'h-[calc(100vh-64px)]' : 'h-screen'} overflow-hidden bg-slate-950/90`}
      >
        {isInList(pathName, 'sidebar') && (
          <div className="bg-slate-950/90">
            <Sidebar currentPath={currentPath} />
          </div>
        )}
        <div
          className={`${isInList(pathName, 'head') ? 'h-screen' : 'h-full'} flex-1 bg-slate-950/90 overflow-hidden bg-slate-950/90`}
        >
          {children}
        </div>
      </div>
      {!isInList(pathName, 'head') && <FloatingHelpButton />}
    </div>
  );
}
