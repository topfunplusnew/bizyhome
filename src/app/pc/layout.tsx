'use client';
import HomeHead from '@/components/pc/models/homeHead';
import Sidebar from '@/components/pc/models/Sidebar';
import FloatingHelpButton from '@/components/pc/models/FloatingHelpButton';
// import type { Metadata } from 'next';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { TransitionErrorBoundary } from '@/components/error/TransitionErrorBoundary';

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
  '/user',
  '/pc/user',
  '/userspace/{id}',
  '/pc/userspace/{id}',
  '/community/models/publicity/{id}',
  '/community/models/detail/{id}',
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
  '/dynamics',
  '/pc/dynamics',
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
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = 'auto';
      document.body.style.overflow = 'auto';
    };
  }, [pathName]);
  return (
    <TransitionErrorBoundary>
      <div className="pc-layout w-screen h-screen flex flex-col overflow-hidden bg-slate-950/90 text-white">
        {!isInList(pathName, 'head') && <HomeHead />}
        <div className="flex w-full flex-1 min-h-0 overflow-hidden bg-slate-950/90">
          {isInList(pathName, 'sidebar') && (
            <div className="bg-slate-950/90 h-full flex-shrink-0 border-r border-white/5">
              <Sidebar currentPath={currentPath} />
            </div>
          )}
          <div
            className={`h-full flex-1 bg-slate-950/90 scrollbar-custom ${isInList(pathName, 'head') ? 'overflow-hidden' : 'overflow-y-auto'}`}
          >
            {children}
          </div>
        </div>
        {!isInList(pathName, 'head') && <FloatingHelpButton />}
      </div>
    </TransitionErrorBoundary>
  );
}
