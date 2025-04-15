'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import CustomImage from '@/components/pc/models/customImage'
import { debounce } from '@/utils/utils';
import { usePageState } from './PageStateContext';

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
  created_at?: string;
}

export default function Mine() {
  const router = useRouter();
  const { pageStates, updatePageState, getCachedData, updatePageCache } = usePageState();
  const pageName = 'my';
  
  // 从缓存或初始状态获取数据
  const cachedData = getCachedData(pageName);
  
  const [models, setModels] = useState<Model[]>(cachedData?.models || []);
  const [loading, setLoading] = useState(!cachedData);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState(cachedData?.keyword || '');
  const [sort, setSort] = useState(cachedData?.sort || 'Recently');
  const [activeTab, setActiveTab] = useState(cachedData?.activeTab || 'created');
  
  // 使用保存的状态初始化
  const [currentPage, setCurrentPage] = useState(cachedData?.currentPage || pageStates.my?.currentPage || 1);
  const [hasMore, setHasMore] = useState(cachedData?.hasMore !== undefined ? cachedData.hasMore : true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageWidth, setImageWidth] = useState(300);
  const [gridCols, setGridCols] = useState(4);
  const initialLoadRef = useRef(false);
  const isComponentMounted = useRef(true);
  const loadingRef = useRef(false);

  // 组件挂载和卸载处理
  useEffect(() => {
    isComponentMounted.current = true;
    
    return () => {
      isComponentMounted.current = false;
      
      // 保存当前状态
      if (currentPage > 0) {
        updatePageState(pageName, { 
          currentPage,
          scrollPosition: containerRef.current?.scrollTop || 0,
          keyword,
          sort
        });
        
        // 更新缓存
        updatePageCache(pageName, {
          models,
          hasMore,
          currentPage,
          scrollPosition: containerRef.current?.scrollTop || 0,
          keyword,
          sort,
          activeTab
        });
      }
    };
  }, [currentPage, updatePageState, updatePageCache, models, hasMore, keyword, sort, activeTab]);

  const fetchModels = useCallback(async (page = 1, tab = activeTab) => {
    if (loadingRef.current) return;
    loadingRef.current = true;

    try {
      if (page === 1) {
        setLoading(true);
      } else {
        setPageLoading(true);
      }

      const res = await clientFetch('/community/models/query', {
        method: 'POST',
        param: {
          mode: 'my',  // 使用"我的"模式获取内容
          current: page.toString(),
          page_size: '20',
          type: tab,  // 根据当前选中的标签获取不同类型的内容
        },
        body: {
          keyword,
          sort,
          model_types: ['Workflow'],
          selected_model_types: [],
        },
      });

      if (!isComponentMounted.current) return;
      
      const newModels = res.data.data.list;
      if (!newModels || newModels.length === 0) {
        setHasMore(false);
        
        // 更新缓存
        updatePageCache(pageName, {
          hasMore: false
        });
        
        return;
      }

      if (page === 1) {
        setModels(newModels);
        
        // 更新缓存
        updatePageCache(pageName, {
          models: newModels,
        });
      } else {
        const updatedModels = [...models, ...newModels];
        setModels(updatedModels);
        
        // 更新缓存
        updatePageCache(pageName, {
          models: updatedModels,
        });
      }
      
      const newHasMore = newModels.length === 20;
      setHasMore(newHasMore);
      
      // 更新缓存
      updatePageCache(pageName, {
        hasMore: newHasMore,
        currentPage: page,
        activeTab: tab
      });
    } catch (error) {
      if (!isComponentMounted.current) return;
      setError('加载失败，请重试');
    } finally {
      if (!isComponentMounted.current) return;
      setLoading(false);
      setPageLoading(false);
      loadingRef.current = false;
    }
  }, [keyword, sort, activeTab, models, updatePageCache]);

  // 初始加载数据
  useEffect(() => {
    if (!initialLoadRef.current) {
      initialLoadRef.current = true;
      
      // 如果有缓存数据，恢复滚动位置
      if (cachedData && cachedData.models && cachedData.models.length > 0) {
        console.log('Mine组件: 使用缓存数据，不重新加载');
        if (cachedData.scrollPosition && containerRef.current) {
          setTimeout(() => {
            containerRef.current?.scrollTo(0, cachedData.scrollPosition || 0);
          }, 100);
        }
        return; // 有缓存不重新加载
      }
      
      console.log('Mine组件: 无缓存，重新加载数据');
      // 无缓存，恢复保存的页码和滚动位置
      const savedState = pageStates.my;
      if (savedState) {
        setCurrentPage(savedState.currentPage || 1);
        if (savedState.scrollPosition && containerRef.current) {
          setTimeout(() => {
            containerRef.current?.scrollTo(0, savedState.scrollPosition || 0);
          }, 100);
        }
      }
      
      fetchModels(savedState?.currentPage || 1);
    }
  }, []);

  // 标签切换时重新加载数据
  useEffect(() => {
    if (initialLoadRef.current && activeTab !== cachedData?.activeTab) {
      setCurrentPage(1);
      setModels([]);
      setHasMore(true);
      updatePageState(pageName, { currentPage: 1, scrollPosition: 0 });
      fetchModels(1, activeTab);
      
      // 更新缓存
      updatePageCache(pageName, {
        currentPage: 1,
        scrollPosition: 0,
        activeTab
      });
    }
  }, [activeTab, updatePageState, updatePageCache, fetchModels, cachedData]);

  // 关键字、排序方式变化时，重置页码
  useEffect(() => {
    if (initialLoadRef.current && (keyword !== cachedData?.keyword || sort !== cachedData?.sort)) {
      setCurrentPage(1);
      setModels([]);
      setHasMore(true);
      updatePageState(pageName, { currentPage: 1, scrollPosition: 0 });
      fetchModels(1);
      
      // 更新缓存关键字
      updatePageCache(pageName, {
        keyword,
        sort,
        currentPage: 1,
        scrollPosition: 0
      });
    }
  }, [keyword, sort, updatePageState, updatePageCache, fetchModels, cachedData]);

  // 滚动加载更多
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = debounce(() => {
      if (!isComponentMounted.current || loadingRef.current || loading || pageLoading || !hasMore) return;
      
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollHeight - scrollTop <= clientHeight + 300) {
        const nextPage = currentPage + 1;
        setCurrentPage(nextPage);
        updatePageState(pageName, { currentPage: nextPage });
        fetchModels(nextPage);
      }
    }, 200);

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [loading, pageLoading, hasMore, currentPage, updatePageState, fetchModels]);

  // 响应式布局处理
  useEffect(() => {
    const updateImageWidth = () => {
      const width = window.innerWidth;
      if (width < 480) {
        setImageWidth(150);
        setGridCols(1);
      } else if (width < 640) {
        setImageWidth(180);
        setGridCols(1);
      } else if (width < 768) {
        setImageWidth(200);
        setGridCols(2);
      } else if (width < 1024) {
        setImageWidth(220);
        setGridCols(3);
      } else if (width < 1280) {
        setImageWidth(240);
        setGridCols(4);
      } else if (width < 1440) {
        setImageWidth(280);
        setGridCols(4);
      } else if (width < 1600) {
        setImageWidth(300);
        setGridCols(5);
      } else if (width < 1920) {
        setImageWidth(320);
        setGridCols(5);
      } else if (width < 2160) {
        setImageWidth(350);
        setGridCols(6);
      } else {
        setImageWidth(380);
        setGridCols(6);
      }
    };
    
    updateImageWidth();
    const handleResize = debounce(updateImageWidth, 300);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleModelClick = (modelId: string) => {
    router.push(`/pc/community/models/${modelId}`);
  };

  const handleCreateNew = (type: 'workflow' | 'model') => {
    router.push(`/pc/community/create/${type}`);
  };

  if (loading && models.length === 0) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }

  return (
    <div className="p-4 pr-0 h-full box-border flex flex-col overflow-hidden relative">
      {pageLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            <p className="text-white mt-4">加载中...</p>
          </div>
        </div>
      )}
      <div className="mb-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">我的内容</h2>
        <div className="flex gap-4">
          <button
            onClick={() => handleCreateNew('workflow')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-white"
          >
            创建工作流
          </button>
          <button
            onClick={() => handleCreateNew('model')}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-white"
          >
            上传模型
          </button>
        </div>
      </div>
      <div className="mb-4 border-b border-gray-700">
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
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="text"
            placeholder="搜索内容..."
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
            <option value="Downloads">最多下载</option>
            <option value="Most Liked">最多点赞</option>
          </select>
        </div>
      </div>
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto pr-4" 
        style={{ height: 'calc(100vh - 260px)' }}
      >
        {models.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-400 mb-4">您还没有{activeTab === 'created' ? '创建' : activeTab === 'favorites' ? '收藏' : '下载'}任何内容</p>
            {activeTab === 'created' && (
              <div className="flex gap-4">
                <button
                  onClick={() => handleCreateNew('workflow')}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-white"
                >
                  创建工作流
                </button>
                <button
                  onClick={() => handleCreateNew('model')}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-white"
                >
                  上传模型
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-4" style={{ 
            display: 'grid', 
            gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
            gap: '1rem'
          }}>
            {models.map((model, i) => (
              <div
                key={i}
                className="bg-[#2A2A2A] rounded-lg overflow-hidden cursor-pointer hover:bg-[#3A3A3A] transition-colors"
                onClick={() => handleModelClick(model.id)}
              >
                <div className="relative aspect-[4/3]">
                  <CustomImage
                    picUrl={model.versions[0].cover_urls}
                    alt={model.name}
                    width={imageWidth}
                    className="object-cover w-full h-full"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-white font-medium mb-2 line-clamp-2">{model.name}</h3>
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>下载: {model.downloads}</span>
                    <span>收藏: {model.favorites}</span>
                    <span>点赞: {model.likes}</span>
                  </div>
                  {model.created_at && (
                    <div className="mt-2 text-xs text-gray-500">
                      创建于: {model.created_at}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {loading && (
          <div className="text-center py-4 text-gray-400">
            加载中...
          </div>
        )}
        {!hasMore && models.length > 0 && (
          <div className="text-center py-4 text-gray-400">
            没有更多数据了
          </div>
        )}
      </div>
    </div>
  );
} 