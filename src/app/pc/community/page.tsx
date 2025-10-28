'use client';

import HomeHead from '@/components/pc/models/homeHead';
import MainContent from './MainContent';
import Sidebar from '../../../components/pc/models/Sidebar';
import { useSearchParams } from 'next/navigation';

// 导入所需组件
import { lazy, Suspense } from 'react';

// 懒加载组件
// const QuickStartContent = lazy(() => import('./QuickStartContent'));
const WorkflowsContent = lazy(() => import('./Workflows'));
const Mine = lazy(() => import('./Mine'));
const AiApp = lazy(() => import('./AiApp'));
const McpContent = lazy(() => import('./McpContent'));

export default function CommunityPage() {
  const searchParams = useSearchParams();
  const currentPath = searchParams?.get('path') || 'app';

  // 根据currentPath选择要显示的组件
  const renderContent = () => {
    switch (currentPath) {
      // case 'official':
      //   return (
      //     <Suspense
      //       fallback={
      //         <div className="flex justify-center items-center h-full overflow-hidden">
      //           加载中...
      //         </div>
      //       }
      //     >
      //       <QuickStartContent />
      //     </Suspense>
      //   );
      case 'app':
        return (
          <Suspense
            fallback={
              <div className="flex justify-center items-center h-full overflow-hidden">
                加载中...
              </div>
            }
          >
            <AiApp />
          </Suspense>
        );
      case 'publicity':
        return (
          <Suspense
            fallback={
              <div className="flex justify-center items-center h-full overflow-hidden">
                加载中...
              </div>
            }
          >
            <WorkflowsContent />
          </Suspense>
        );
      case 'models':
        return <MainContent />;
      case 'my':
        return (
          <Suspense
            fallback={
              <div className="flex justify-center items-center h-full overflow-hidden">
                加载中...
              </div>
            }
          >
            <Mine />
          </Suspense>
        );
      case 'mcp':
        return (
          <Suspense
            fallback={
              <div className="flex justify-center items-center h-full overflow-hidden">
                加载中...
              </div>
            }
          >
            <McpContent mode="publicity" />
          </Suspense>
        );
      default:
        return <MainContent />;
    }
  };

  return (
    <>
      <HomeHead />
      <div className="flex w-full h-[calc(100vh-64px)] overflow-hidden">
        <div className="flex-shrink-0">
          <Sidebar currentPath={currentPath} />
        </div>
        <div className="flex-1 h-full overflow-hidden">{renderContent()}</div>
      </div>
    </>
  );
}
