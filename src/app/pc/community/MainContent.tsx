'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import CustomImage from '@/components/pc/models/customImage'
import { debounce } from '@/utils/utils';
import { usePageState } from './PageStateContext';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import iconUsedCount from '@/assets/images/icon-used-count.svg'
import iconForkedCount from '@/assets/images/icon-forked-count.svg'
import iconLikedCount from '@/assets/images/icon-liked-count.svg'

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

export default function QuickStartContent() {
  const router = useRouter();
  const pathname = usePathname();
  const { pageStates, updatePageState, getCachedData, updatePageCache } = usePageState();
  const pageName = 'publicity';
  
  // 从缓存或初始状态获取数据
  const cachedData = getCachedData(pageName);
  
  const [models, setModels] = useState<Model[]>(cachedData?.models || []);
  const [loading, setLoading] = useState(!cachedData);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState(cachedData?.keyword || '');
  const [sort, setSort] = useState(cachedData?.sort || 'Recently');
  const [baseModel, setBaseModel] = useState(cachedData?.baseModel || '');
  const [baseModels, setBaseModels] = useState<{ label: string; value: string }[]>([]);
  
  // 使用保存的状态初始化
  const [currentPage, setCurrentPage] = useState(cachedData?.currentPage || pageStates.publicity?.currentPage || 1);
  const [hasMore, setHasMore] = useState(cachedData?.hasMore !== undefined ? cachedData.hasMore : true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageWidth, setImageWidth] = useState(300);
  const [gridCols, setGridCols] = useState(4);
  const initialLoadRef = useRef(false);
  const isComponentMounted = useRef(true);
  const loadingRef = useRef(false);
  const prevScrollPositionRef = useRef<number>(cachedData?.scrollPosition || 0);
  const lastSaveTimeRef = useRef<number>(Date.now());

  // 即时保存状态到缓存的函数
  const saveStateToCache = useCallback(() => {
    if (!isComponentMounted.current || !containerRef.current) return;
    
    const currentScrollPosition = containerRef.current.scrollTop;
    
    // 只有当滚动位置变化超过5px，或距离上次保存超过1秒，才更新
    if (Math.abs(currentScrollPosition - prevScrollPositionRef.current) > 5 || 
        Date.now() - lastSaveTimeRef.current > 1000) {
      
      prevScrollPositionRef.current = currentScrollPosition;
      lastSaveTimeRef.current = Date.now();
      
      console.log('QuickStart - 保存滚动位置:', currentScrollPosition);
      
      // 更新缓存
      updatePageCache(pageName, {
        scrollPosition: currentScrollPosition,
        currentPage,
        models,
        hasMore,
        keyword,
        sort,
        baseModel
      });
    }
  }, [currentPage, updatePageCache, models, hasMore, keyword, sort, baseModel]);

  // 组件挂载和卸载处理
  useEffect(() => {
    isComponentMounted.current = true;
    
    // 添加beforeunload事件，确保页面刷新或关闭前保存状态
    const handleBeforeUnload = () => {
      saveStateToCache();
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      isComponentMounted.current = false;
      window.removeEventListener('beforeunload', handleBeforeUnload);
      
      // 保存当前状态
      if (currentPage > 0 && containerRef.current) {
        const currentScrollPosition = containerRef.current.scrollTop;
        console.log('QuickStart - 组件卸载，保存滚动位置:', currentScrollPosition);
        
        updatePageState(pageName, { 
          currentPage,
          scrollPosition: currentScrollPosition,
          keyword,
          sort,
          baseModel
        });
        
        // 更新缓存
        updatePageCache(pageName, {
          models,
          hasMore,
          currentPage,
          scrollPosition: currentScrollPosition,
          keyword,
          sort,
          baseModel
        });
      }
    };
  }, [currentPage, updatePageState, updatePageCache, models, hasMore, keyword, sort, baseModel, saveStateToCache]);

  // 路由变化监听
  useEffect(() => {
    // 当路由变化前保存状态
    const handleRouteChangeStart = () => {
      saveStateToCache();
    };
    
    // 这里模拟监听路由变化
    // Next.js App Router 没有直接提供路由变化事件
    // 所以我们通过 pathname 的变化来判断
    return () => {
      if (pathname.startsWith('/pc/community')) {
        handleRouteChangeStart();
      }
    };
  }, [pathname, saveStateToCache]);

  const fetchBaseModels = async () => {
    const res = await clientFetch('/community/base_model_types');
    setBaseModels(res.data);
  };

  const fetchModels = useCallback(async (page = 1) => {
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
          mode: 'publicity',  // 使用官方模式获取快速开始内容
          current: page.toString(),
          page_size: '20',
        },
        body: {
          keyword,
          sort,
          model_types: ["LoRA", "Controlnet", "Checkpoint"],
          base_models: baseModel ? [baseModel] : [],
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
        currentPage: page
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
  }, [keyword, sort, baseModel, models, updatePageCache]);

  // 初始加载数据
  useEffect(() => {
    fetchBaseModels();
    
    if (!initialLoadRef.current) {
      initialLoadRef.current = true;
      
      // 如果有缓存数据，恢复滚动位置
      if (cachedData && cachedData.models && cachedData.models.length > 0) {
        console.log('QuickStart - 使用缓存数据，不重新加载');
        console.log('恢复滚动位置到:', cachedData.scrollPosition);
        
        if (cachedData.scrollPosition && containerRef.current) {
          const restoreScroll = () => {
            if (containerRef.current) {
              containerRef.current.scrollTop = cachedData.scrollPosition || 0;
              prevScrollPositionRef.current = cachedData.scrollPosition || 0;
              console.log('设置滚动位置完成:', containerRef.current.scrollTop);
            }
          };
          
          // 多次尝试设置滚动位置以确保成功
          restoreScroll();
          setTimeout(restoreScroll, 50);
          setTimeout(restoreScroll, 150);
          setTimeout(restoreScroll, 300);
        }
        return; // 有缓存不重新加载
      }
      
      console.log('QuickStart - 无缓存，重新加载数据');
      // 无缓存，恢复保存的页码和滚动位置
      const savedState = pageStates.publicity;
      if (savedState) {
        setCurrentPage(savedState.currentPage || 1);
        if (savedState.scrollPosition && containerRef.current) {
          const restoreScroll = () => {
            if (containerRef.current) {
              containerRef.current.scrollTop = savedState.scrollPosition || 0;
              prevScrollPositionRef.current = savedState.scrollPosition || 0;
              console.log('设置滚动位置完成:', containerRef.current.scrollTop);
            }
          };
          
          restoreScroll();
          setTimeout(restoreScroll, 50);
          setTimeout(restoreScroll, 150);
          setTimeout(restoreScroll, 300);
        }
      }
      
      fetchModels(savedState?.currentPage || 1);
    }
  }, [fetchModels, pageStates, cachedData]);

  // 关键字、排序方式或基础模型变化时，重置页码，但不重置滚动位置
  useEffect(() => {
    if (initialLoadRef.current && (keyword !== cachedData?.keyword || sort !== cachedData?.sort || baseModel !== cachedData?.baseModel)) {
      setCurrentPage(1);
      setModels([]);
      setHasMore(true);
      // 不再重置滚动位置为0
      updatePageState(pageName, { currentPage: 1 });
      fetchModels(1);
      
      // 更新缓存关键字但保留当前滚动位置
      updatePageCache(pageName, {
        keyword,
        sort,
        baseModel,
        currentPage: 1
      });
    }
  }, [keyword, sort, baseModel, updatePageState, updatePageCache, fetchModels, cachedData]);

  // 滚动加载更多
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = debounce(() => {
      if (!isComponentMounted.current || loadingRef.current || loading || pageLoading || !hasMore) return;
      
      // 定期保存滚动位置
      saveStateToCache();
      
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
  }, [loading, pageLoading, hasMore, currentPage, updatePageState, fetchModels, saveStateToCache]);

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
    // 保存当前状态，然后跳转
    saveStateToCache();
    router.push(`/pc/community/models/${modelId}`);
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
      {/* <div className="mb-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">快速开始</h2>
      </div> */}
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
          <select
            className="px-4 py-2 bg-[#2A2A2A] text-white rounded"
            value={baseModel}
            onChange={(e) => setBaseModel(e.target.value)}
          >
            <option value="">所有基础模型</option>
            {baseModels.map((model, i) => (
              <option key={i} value={model.value}>{model.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto pr-4" 
        style={{ height: 'calc(100vh - 200px)' }}
        onScroll={() => saveStateToCache()}
      >
        {models.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-400 mb-4">没有找到相关内容</p>
          </div>
        ) : (
          <div className="grid gap-4" style={{ 
            display: 'grid', 
            gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
            gap: '1rem'
          }}>
            {models.map((model: any, i) => (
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
                  <div className='absolute left-2 top-3 h-[34px] flex items-center justify-start z-10 text-white font-inter text-base font-bold bg-[#25252566] backdrop-blur-sm px-2 rounded-[6px]'>
                    {model.type}
                  </div>
                  <div className="p-4 absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger className="w-full text-left">
                        <h3 className="text-white font-medium mb-2 truncate w-full">{model.name}</h3>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{model.name}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                    <div className="flex justify-between text-sm text-gray-400">
                      <span className='flex items-center gap-2'>
                        <Image src={iconUsedCount} alt='used' width={16} height={16} />
                        {model.counter.used_count || 0}
                      </span>
                      <span className='flex items-center gap-2'>
                        <Image src={iconForkedCount} alt='forked' width={16} height={16} />
                        {model.counter.forked_count || 0}
                      </span>
                      <span className='flex items-center gap-2'>
                        <Image src={iconLikedCount} alt='liked' width={16} height={16} />
                        {model.counter.liked_count || 0}
                      </span>
                    </div>
                  </div>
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