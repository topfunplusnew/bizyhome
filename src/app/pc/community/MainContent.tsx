'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import CustomImage from '@/components/pc/models/customImage'
import { FixedSizeGrid as Grid, GridChildComponentProps } from 'react-window';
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
}

export default function MainContent() {
  const router = useRouter();
  const { pageStates, updatePageState } = usePageState();
  const [models, setModels] = useState<Model[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');
  const [sort, setSort] = useState('Recently');
  const [baseModel, setBaseModel] = useState('');
  const [baseModels, setBaseModels] = useState<string[]>([]);
  
  // 使用保存的状态初始化
  const [currentPage, setCurrentPage] = useState(pageStates.models?.currentPage || 1);
  const [hasMore, setHasMore] = useState(true);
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
        updatePageState('models', { 
          currentPage,
          scrollPosition: containerRef.current?.scrollTop || 0
        });
      }
    };
  }, [currentPage, updatePageState]);

  const fetchBaseModels = async () => {
    const res = await clientFetch('/community/base_model_types');
    setBaseModels(res.data.data);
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
          mode: 'publicity',
          current: page.toString(),
          page_size: '20',
        },
        body: {
          keyword,
          sort,
          model_types: ['Workflow'],
          base_models: baseModel ? [baseModel] : [],
          selected_model_types: [],
        },
      });

      if (!isComponentMounted.current) return;
      
      const newModels = res.data.data.list;
      if (!newModels || newModels.length === 0) {
        setHasMore(false);
        return;
      }

      if (page === 1) {
        setModels(newModels);
      } else {
        setModels(prev => [...prev, ...newModels]);
      }
      setHasMore(newModels.length === 20);
    } catch (error) {
      if (!isComponentMounted.current) return;
      setError('加载失败，请重试');
    } finally {
      if (!isComponentMounted.current) return;
      setLoading(false);
      setPageLoading(false);
      loadingRef.current = false;
    }
  }, [keyword, sort, baseModel]);

  // 初始加载数据
  useEffect(() => {
    fetchBaseModels();
    
    if (!initialLoadRef.current) {
      initialLoadRef.current = true;
      
      // 恢复保存的页码和滚动位置
      const savedState = pageStates.models;
      if (savedState) {
        setCurrentPage(savedState.currentPage);
        if (savedState.scrollPosition && containerRef.current) {
          setTimeout(() => {
            containerRef.current?.scrollTo(0, savedState.scrollPosition || 0);
          }, 100);
        }
      }
      
      fetchModels(savedState?.currentPage || 1);
    }
  }, [fetchModels, pageStates]);

  // 关键字、排序方式或基础模型变化时，重置页码
  useEffect(() => {
    if (initialLoadRef.current) {
      setCurrentPage(1);
      setModels([]);
      setHasMore(true);
      updatePageState('models', { currentPage: 1, scrollPosition: 0 });
      fetchModels(1);
    }
  }, [keyword, sort, baseModel, updatePageState, fetchModels]);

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
        updatePageState('models', { currentPage: nextPage });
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

  const columnCount = 4;
  const rowCount = Math.ceil(models.length / columnCount);
  const itemWidth = 300;
  const itemHeight = 400;

  const Cell = useCallback(({ columnIndex, rowIndex, style }: GridChildComponentProps) => {
    const index = rowIndex * columnCount + columnIndex;
    const model = models[index];
    
    if (!model) return null;

    return (
      <div style={style}>
        <div
          className="bg-[#2A2A2A] rounded-lg overflow-hidden cursor-pointer hover:bg-[#3A3A3A] transition-colors h-full"
          onClick={() => handleModelClick(model.id)}
        >
          <div className="relative h-48">
            
          <CustomImage
                picUrl={model.versions[0].cover_urls}
                alt={model.name}
                width={imageWidth}
                className="object-cover w-full h-auto"
              />
          </div>
          <div className="p-4">
            <h3 className="text-white font-medium mb-2">{model.name}</h3>
            <div className="flex justify-between text-sm text-gray-400">
              <span>下载: {model.downloads}</span>
              <span>收藏: {model.favorites}</span>
              <span>点赞: {model.likes}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }, [models]);

  if (loading) {
    return <div className="p-4">加载中...</div>;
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
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="text"
            placeholder="搜索模型..."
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
            <option value="Most Forked">最多复刻</option>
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
            {/* {baseModels.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))} */}
          </select>
        </div>
      </div>
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto pr-4" 
        style={{ height: 'calc(100vh - 200px)' }}
      >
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
              </div>
            </div>
          ))}
        </div>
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