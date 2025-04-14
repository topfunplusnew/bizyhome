'use client';

import { useEffect, useState, useRef } from 'react';
import { usePageState } from './PageStateContext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface UserContent {
  id: string;
  type: 'workflow' | 'model';
  name: string;
  description: string;
  cover_url: string;
  created_at: string;
  updated_at: string;
  status: 'published' | 'draft' | 'archived';
}

export default function Mine() {
  const router = useRouter();
  const { pageStates, updatePageState } = usePageState();
  const [userContent, setUserContent] = useState<UserContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('created');
  const containerRef = useRef<HTMLDivElement>(null);

  // 加载模拟数据
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      setUserContent([
        {
          id: '1',
          type: 'workflow',
          name: '我的图像生成工作流',
          description: '个人定制的图像生成工作流',
          cover_url: '',
          created_at: '2023-12-01',
          updated_at: '2023-12-15',
          status: 'published'
        },
        {
          id: '2',
          type: 'model',
          name: '我的自定义模型',
          description: '根据个人需求训练的专用模型',
          cover_url: '',
          created_at: '2023-11-05',
          updated_at: '2023-11-20',
          status: 'published'
        },
        {
          id: '3',
          type: 'workflow',
          name: '图像增强工作流（草稿）',
          description: '正在开发中的图像增强工作流',
          cover_url: '',
          created_at: '2023-10-10',
          updated_at: '2023-10-25',
          status: 'draft'
        }
      ]);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  // 恢复滚动位置
  useEffect(() => {
    const savedState = pageStates.my;
    if (savedState?.scrollPosition && containerRef.current) {
      containerRef.current.scrollTop = savedState.scrollPosition;
    }
    
    // 组件卸载时保存状态
    return () => {
      if (containerRef.current) {
        updatePageState('my', {
          currentPage: 1,
          scrollPosition: containerRef.current.scrollTop
        });
      }
    };
  }, [pageStates.my, updatePageState]);

  const handleContentClick = (content: UserContent) => {
    const path = content.type === 'workflow' 
      ? `/pc/community/workflows/${content.id}` 
      : `/pc/community/models/${content.id}`;
    router.push(path);
  };

  const handleCreateNew = (type: 'workflow' | 'model') => {
    router.push(`/pc/community/create/${type}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="p-8 text-white h-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">我的内容</h1>
        <div className="flex gap-4">
          <button
            onClick={() => handleCreateNew('workflow')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
          >
            创建工作流
          </button>
          <button
            onClick={() => handleCreateNew('model')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
          >
            上传模型
          </button>
        </div>
      </div>
      
      <div className="mb-6 border-b border-gray-700">
        <div className="flex gap-8">
          <button
            className={`py-2 px-4 ${activeTab === 'created' ? 'border-b-2 border-purple-500 text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('created')}
          >
            我创建的
          </button>
          <button
            className={`py-2 px-4 ${activeTab === 'favorites' ? 'border-b-2 border-purple-500 text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('favorites')}
          >
            我收藏的
          </button>
          <button
            className={`py-2 px-4 ${activeTab === 'downloaded' ? 'border-b-2 border-purple-500 text-white' : 'text-gray-400'}`}
            onClick={() => setActiveTab('downloaded')}
          >
            我下载的
          </button>
        </div>
      </div>
      
      <div
        ref={containerRef}
        className="overflow-y-auto"
        style={{ height: 'calc(100vh - 260px)' }}
      >
        {userContent.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-400 mb-4">您还没有创建任何内容</p>
            <div className="flex gap-4">
              <button
                onClick={() => handleCreateNew('workflow')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
              >
                创建工作流
              </button>
              <button
                onClick={() => handleCreateNew('model')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md"
              >
                上传模型
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userContent.map((content) => (
              <div
                key={content.id}
                className="bg-[#2A2A2A] rounded-lg overflow-hidden cursor-pointer hover:bg-[#3A3A3A] transition-colors"
                onClick={() => handleContentClick(content)}
              >
                <div className="h-48 bg-[#454545] flex items-center justify-center">
                  {content.cover_url ? (
                    <Image
                      src={content.cover_url}
                      alt={content.name}
                      width={400}
                      height={200}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="text-4xl text-gray-500">
                      {content.type === 'workflow' ? '⚙️' : '🧠'}
                    </div>
                  )}
                  {content.status === 'draft' && (
                    <div className="absolute top-2 right-2 bg-yellow-600 text-white text-xs px-2 py-1 rounded">
                      草稿
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-white font-medium text-lg">{content.name}</h3>
                    <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                      {content.type === 'workflow' ? '工作流' : '模型'}
                    </span>
                  </div>
                  <p className="text-gray-400 mb-3 line-clamp-2 text-sm">{content.description}</p>
                  <div className="mt-3 flex justify-between text-xs text-gray-500">
                    <span>创建于: {content.created_at}</span>
                    <span>更新于: {content.updated_at}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 