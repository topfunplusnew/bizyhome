'use client';

import { useEffect, useState, useRef } from 'react';
import { usePageState } from './PageStateContext';
import Image from 'next/image';

export default function QuickStartContent() {
  const { pageStates, updatePageState } = usePageState();
  const [loading, setLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // 恢复滚动位置
    const savedState = pageStates.publicity;
    if (savedState?.scrollPosition && containerRef.current) {
      containerRef.current.scrollTop = savedState.scrollPosition;
    }

    // 组件卸载时保存状态
    return () => {
      if (containerRef.current) {
        updatePageState('publicity', {
          scrollPosition: containerRef.current.scrollTop
        });
      }
    };
  }, [pageStates.publicity, updatePageState]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="p-8 text-white h-full overflow-y-auto"
    >
      <h1 className="text-3xl font-bold mb-6">快速开始</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-[#2A2A2A] p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">入门教程</h2>
          <p className="mb-4">通过以下步骤快速上手使用我们的平台：</p>
          <ol className="list-decimal list-inside space-y-2">
            <li>创建账户并登录</li>
            <li>浏览可用的工作流和模型</li>
            <li>选择适合您需求的工作流</li>
            <li>自定义参数并运行</li>
          </ol>
        </div>
        
        <div className="bg-[#2A2A2A] p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">推荐工作流</h2>
          <div className="space-y-4">
            <div className="flex items-center p-3 bg-[#353535] rounded-lg cursor-pointer hover:bg-[#4A4A4A]">
              <div className="w-16 h-16 bg-[#454545] rounded-md mr-4"></div>
              <div>
                <h3 className="font-medium">基础图像生成</h3>
                <p className="text-sm text-gray-400">简单易用的图像生成工作流</p>
              </div>
            </div>
            
            <div className="flex items-center p-3 bg-[#353535] rounded-lg cursor-pointer hover:bg-[#4A4A4A]">
              <div className="w-16 h-16 bg-[#454545] rounded-md mr-4"></div>
              <div>
                <h3 className="font-medium">文本到图像高级版</h3>
                <p className="text-sm text-gray-400">更多控制选项的高级工作流</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-8 bg-[#2A2A2A] p-6 rounded-lg">
        <h2 className="text-xl font-semibold mb-4">视频教程</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#353535] p-4 rounded-lg cursor-pointer hover:bg-[#4A4A4A]">
            <div className="h-40 bg-[#454545] rounded-md mb-3 flex items-center justify-center">
              <span className="text-4xl">▶</span>
            </div>
            <h3 className="font-medium">平台基础使用</h3>
            <p className="text-sm text-gray-400">10:24</p>
          </div>
          
          <div className="bg-[#353535] p-4 rounded-lg cursor-pointer hover:bg-[#4A4A4A]">
            <div className="h-40 bg-[#454545] rounded-md mb-3 flex items-center justify-center">
              <span className="text-4xl">▶</span>
            </div>
            <h3 className="font-medium">高级工作流创建</h3>
            <p className="text-sm text-gray-400">15:36</p>
          </div>
          
          <div className="bg-[#353535] p-4 rounded-lg cursor-pointer hover:bg-[#4A4A4A]">
            <div className="h-40 bg-[#454545] rounded-md mb-3 flex items-center justify-center">
              <span className="text-4xl">▶</span>
            </div>
            <h3 className="font-medium">模型训练入门</h3>
            <p className="text-sm text-gray-400">20:15</p>
          </div>
        </div>
      </div>
    </div>
  );
} 