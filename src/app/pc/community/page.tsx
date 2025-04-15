'use client';

import HomeHead from "@/components/pc/models/homeHead";
import { PageStateProvider } from './PageStateContext';
import MainContent from './MainContent';
import Sidebar from './Sidebar';
import { usePathname, useSearchParams } from 'next/navigation';
// ... existing code ...

// 导入所需组件
import { lazy, Suspense } from 'react';

// 懒加载组件
const QuickStartContent = lazy(() => import('./QuickStartContent'));
const WorkflowsContent = lazy(() => import('./WorkflowsContent'));
const Mine = lazy(() => import('./Mine'));

// 专门处理Hydration时的localStorage状态
const initializeLocalStorage = `
  (function() {
    try {
      // 检查localStorage状态
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        var savedState = localStorage.getItem('communityPageStates');
        if (!savedState) {
          // 如果没有初始状态，创建一个
          var initialState = {
            official: { currentPage: 1 },
            publicity: { currentPage: 1 },
            models: { currentPage: 1 },
            my: { currentPage: 1 }
          };
          localStorage.setItem('communityPageStates', JSON.stringify(initialState));
          // console.log('初始化localStorage状态');
        } else {
          // console.log('已有localStorage状态:', savedState);
        }
      }
    } catch (e) {
      console.error('初始化localStorage失败:', e);
    }
  })();
`;

export default function CommunityPage() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPath = searchParams.get('path') || 'publicity';

  // 根据currentPath选择要显示的组件
  const renderContent = () => {
    switch (currentPath) {
      case 'publicity':
        return (
          <Suspense fallback={<div className="flex justify-center items-center h-full">加载中...</div>}>
            <QuickStartContent />
          </Suspense>
        );
      case 'official':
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
    <PageStateProvider>
      <script dangerouslySetInnerHTML={{ __html: initializeLocalStorage }} />
      <HomeHead />
      <div className="flex w-full mt-[100px] h-[calc(100vh-100px)] overflow-hidden">
        <div className="w-64 flex-shrink-0">
          <Sidebar currentPath={currentPath} />
        </div>
        <div className="flex-1 bg-[#353535] h-full overflow-y-auto">
          {renderContent()}
        </div>
      </div>
    </PageStateProvider>
  );
}
