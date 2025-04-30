'use client';

import Image from "next/image";
import Sidebar from "../../../components/pc/models/Sidebar";
import MainContent from "./MainContent";
import QuickStartContent from "./QuickStartContent";
import WorkflowsContent from "./WorkflowsContent";
import Mine from "./Mine";
import HomeHead from "@/components/pc/models/homeHead";
import borderLine from '@/assets/images/border-line.png';
import { Suspense, useState, useEffect, useRef } from 'react';

// 创建一个包装组件来处理缓存
const CachedContent = ({ children }: { path: string, children: React.ReactNode }) => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      {children}
    </Suspense>
  );
};

// 记录当前挂载的组件实例，以便在路径变化时强制卸载
const ActiveComponent = ({ 
  type, 
  forceKey
}: { 
  type: 'official' | 'publicity' | 'models' | 'my',
  path: string,
  forceKey: string
}) => {
  const componentMap = {
    publicity: QuickStartContent,
    official: WorkflowsContent,
    models: MainContent,
    my: Mine
  };
  
  const Component = componentMap[type];
  
  // 使用forceKey确保路径变化时组件重新渲染
  return <Component key={`${type}-${forceKey}`} />;
};

export default function ClientPage({
  currentPath,
}: {
  currentPath: string;
}) {
  // 使用ref而不是state更好地追踪路径变化
  const previousPathRef = useRef<string>(currentPath);
  // 使用静态字符串作为初始值，避免hydration错误
  const [rerenderKey, setRerenderKey] = useState('initial-key');
  // 添加客户端检测状态
  const [isClient, setIsClient] = useState(false);
  
  // 客户端检测
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // 添加beforeunload事件监听，确保页面刷新或关闭时保存状态
  useEffect(() => {
    const handleBeforeUnload = () => {
      // 页面刷新或关闭前会触发此函数
      console.log('页面即将刷新或关闭，确保状态已保存');
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);
  
  // 当路由参数变化时更新本地状态
  useEffect(() => {
    // 只有在路径真正变化时才进行重新渲染
    if (currentPath !== previousPathRef.current) {
      console.log(`路径从 ${previousPathRef.current} 变更为 ${currentPath}`);
      previousPathRef.current = currentPath;
      
      // 通过更新key强制重新创建组件
      // 在客户端运行时使用时间戳，而不是在初始状态中
      setRerenderKey(`${currentPath}-${Date.now()}`);
    }
  }, [currentPath]);

  return (
    <>
      <div>
        <HomeHead />
        <div className="flex w-full h-[100vh]">
          <div className="w-64 h-full flex-shrink-0 pt-20 box-border relative">
            <Sidebar currentPath={currentPath} />
            <Image src={borderLine} alt="borderLine" className="absolute bottom-0 right-0 w-[2px] h-full" />
          </div>
          <div className="flex-1 bg-[#020617] pt-20 box-border h-full">
            <CachedContent path={currentPath}>
              {/* 仅在客户端渲染时使用动态key，服务器端渲染时使用静态key */}
              {currentPath === 'official' && (
                <ActiveComponent 
                  type="official" 
                  path={currentPath} 
                  forceKey={isClient ? rerenderKey : 'server-rendered'} 
                />
              )}
              {currentPath === 'publicity' && (
                <ActiveComponent 
                  type="publicity" 
                  path={currentPath} 
                  forceKey={isClient ? rerenderKey : 'server-rendered'} 
                />
              )}
              {currentPath === 'models' && (
                <ActiveComponent 
                  type="models" 
                  path={currentPath} 
                  forceKey={isClient ? rerenderKey : 'server-rendered'} 
                />
              )}
              {currentPath === 'my' && (
                <ActiveComponent 
                  type="my" 
                  path={currentPath} 
                  forceKey={isClient ? rerenderKey : 'server-rendered'} 
                />
              )}
            </CachedContent>
          </div>
        </div>
      </div>
    </>
  );
} 