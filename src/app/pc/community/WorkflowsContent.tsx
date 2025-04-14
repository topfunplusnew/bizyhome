'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import CustomImage from '@/components/pc/models/customImage'
import { FixedSizeGrid as Grid, GridChildComponentProps } from 'react-window';
import { debounce } from '@/utils/utils';
import { usePageState } from './PageStateContext';

// 定义本地函数来代替缺失的函数
const getStateFromStorage = (pageName: string): number => {
  if (typeof window === 'undefined') {
    return 1;
  }
  
  try {
    const savedState = localStorage.getItem('communityPageStates');
    if (savedState) {
      const states = JSON.parse(savedState);
      return states[pageName]?.currentPage || 1;
    }
  } catch (error) {
    console.error('解析保存的状态时出错:', error);
  }
  
  return 1;
};

const saveStateToStorage = (pageName: string, currentPage: number): void => {
  if (typeof window === 'undefined') {
    return;
  }
  
  try {
    const savedState = localStorage.getItem('communityPageStates');
    const states = savedState ? JSON.parse(savedState) : {};
    
    states[pageName] = {
      ...states[pageName],
      currentPage
    };
    
    localStorage.setItem('communityPageStates', JSON.stringify(states));
  } catch (error) {
    console.error('保存状态到localStorage时出错:', error);
  }
};

interface Model {
  id: string;
  name: string;
  versions: Array<{
    id: string;
    cover_urls: string;
  }>;
  downloads: number;
  likes: number;
  favorites: number;
  base_model: string;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  cover_url: string;
  downloads: number;
  likes: number;
  favorites: number;
  author: string;
  created_at: string;
}

export default function WorkflowsContent() {
  const router = useRouter();
  const { pageStates, updatePageState } = usePageState();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');
  const [sort, setSort] = useState('Recently');
  const [category, setCategory] = useState('All');
  
  // 使用保存的状态初始化
  const [currentPage, setCurrentPage] = useState(pageStates.official?.currentPage || 1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      // 模拟数据加载
      setWorkflows([
        {
          id: '1',
          name: '基础图像生成工作流',
          description: '简单易用的基础图像生成工作流，适合初学者使用',
          cover_url: '',
          downloads: 1234,
          likes: 567,
          favorites: 89,
          author: 'BizyTeam',
          created_at: '2023-05-12'
        },
        {
          id: '2',
          name: '高级图像生成工作流',
          description: '具有高级控制选项的图像生成工作流',
          cover_url: '',
          downloads: 987,
          likes: 432,
          favorites: 65,
          author: 'BizyPro',
          created_at: '2023-06-23'
        },
        {
          id: '3',
          name: '艺术风格图像工作流',
          description: '专注于生成特定艺术风格的图像工作流',
          cover_url: '',
          downloads: 876,
          likes: 345,
          favorites: 54,
          author: 'ArtMaster',
          created_at: '2023-07-05'
        },
        {
          id: '4',
          name: '图像修复工作流',
          description: '用于修复和增强图像的专业工作流',
          cover_url: '',
          downloads: 765,
          likes: 234,
          favorites: 43,
          author: 'FixItPro',
          created_at: '2023-08-17'
        },
        {
          id: '5',
          name: '动漫风格工作流',
          description: '生成动漫风格图像的专业工作流',
          cover_url: '',
          downloads: 654,
          likes: 123,
          favorites: 32,
          author: 'AnimeGen',
          created_at: '2023-09-03'
        },
        {
          id: '6',
          name: '风景图像工作流',
          description: '专注于生成逼真风景图像的工作流',
          cover_url: '',
          downloads: 543,
          likes: 112,
          favorites: 21,
          author: 'LandscapePro',
          created_at: '2023-10-14'
        }
      ]);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  // 恢复滚动位置
  useEffect(() => {
    const savedState = pageStates.official;
    if (savedState?.scrollPosition && containerRef.current) {
      containerRef.current.scrollTop = savedState.scrollPosition;
    }
    
    // 组件卸载时保存状态
    return () => {
      if (containerRef.current) {
        updatePageState('official', {
          currentPage,
          scrollPosition: containerRef.current.scrollTop
        });
      }
    };
  }, [pageStates.official, currentPage, updatePageState]);

  const handleWorkflowClick = (workflowId: string) => {
    router.push(`/pc/community/workflows/${workflowId}`);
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
      <h1 className="text-3xl font-bold mb-6">工作流</h1>
      
      <div className="mb-6 flex flex-wrap gap-4 items-center">
        <input
          type="text"
          placeholder="搜索工作流..."
          className="px-4 py-2 bg-[#2A2A2A] text-white rounded flex-1 min-w-[200px]"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        
        <select
          className="px-4 py-2 bg-[#2A2A2A] text-white rounded"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="Recently">最近</option>
          <option value="Most Used">最多使用</option>
          <option value="Most Liked">最多点赞</option>
        </select>
        
        <select
          className="px-4 py-2 bg-[#2A2A2A] text-white rounded"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">所有类别</option>
          <option value="Image Generation">图像生成</option>
          <option value="Image Enhancement">图像增强</option>
          <option value="Style Transfer">风格转换</option>
          <option value="Other">其他</option>
        </select>
      </div>
      
      <div
        ref={containerRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto"
        style={{ height: 'calc(100vh - 280px)' }}
      >
        {workflows.map((workflow) => (
          <div
            key={workflow.id}
            className="bg-[#2A2A2A] rounded-lg overflow-hidden cursor-pointer hover:bg-[#3A3A3A] transition-colors"
            onClick={() => handleWorkflowClick(workflow.id)}
          >
            <div className="h-48 bg-[#454545] flex items-center justify-center">
              {workflow.cover_url ? (
                <Image
                  src={workflow.cover_url}
                  alt={workflow.name}
                  width={400}
                  height={200}
                  className="object-cover w-full h-full"
                />
              ) : (
                <div className="text-4xl text-gray-500">🖼️</div>
              )}
            </div>
            <div className="p-4">
              <h3 className="text-white font-medium mb-2 text-lg">{workflow.name}</h3>
              <p className="text-gray-400 mb-3 line-clamp-2 text-sm">{workflow.description}</p>
              <div className="flex justify-between text-sm text-gray-400">
                <span>下载: {workflow.downloads}</span>
                <span>收藏: {workflow.favorites}</span>
                <span>点赞: {workflow.likes}</span>
              </div>
              <div className="mt-3 flex justify-between text-xs text-gray-500">
                <span>作者: {workflow.author}</span>
                <span>发布: {workflow.created_at}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 