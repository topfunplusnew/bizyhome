'use client';

import HomeHead from "@/components/pc/models/homeHead";
import MainContent from './MainContent';
import Sidebar from './Sidebar';
import { usePathname, useSearchParams } from 'next/navigation';

// 导入所需组件
import { lazy, Suspense } from 'react';

// 懒加载组件
const QuickStartContent = lazy(() => import('./QuickStartContent'));
const WorkflowsContent = lazy(() => import('./WorkflowsContent'));
const Mine = lazy(() => import('./Mine'));

export default function CommunityPage() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPath = searchParams.get('path') || 'official';

  // 根据currentPath选择要显示的组件
  const renderContent = () => {
    switch (currentPath) {
      case 'official':
        return (
          <Suspense fallback={<div className="flex justify-center items-center h-full">加载中...</div>}>
            <QuickStartContent />
          </Suspense>
        );
      case 'publicity':
        return (
          <Suspense fallback={<div className="flex justify-center items-center h-full">加载中...</div>}>
            <WorkflowsContent />
          </Suspense>
        );
      case 'models':
        return <MainContent />;
      case 'my':
        return (
          <Suspense fallback={<div className="flex justify-center items-center h-full">加载中...</div>}>
            <Mine />
          </Suspense>
        );
      default:
        return <MainContent />;
    }
  };

  return (
    <>
      <HomeHead />
      <div className="flex w-full mt-[100px] h-[calc(100vh-100px)] overflow-hidden">
        <div className="w-64 flex-shrink-0">
          <Sidebar currentPath={currentPath} />
        </div>
        <div className="flex-1 bg-[#353535] h-full overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </>
  );
}
