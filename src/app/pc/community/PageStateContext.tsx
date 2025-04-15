'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';

// 定义模型数据接口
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

// 定义页面基础状态接口
interface PageState {
  currentPage: number;
  scrollPosition?: number;
  keyword?: string;
  sort?: string;
  baseModel?: string;
  lastUpdated?: number; // 最后更新时间戳，用于缓存失效策略
}

// 定义页面完整状态接口，扩展基础状态
interface PageFullState extends PageState {
  models: Model[];
  hasMore: boolean;
  activeTab?: string; // 仅针对Mine组件
}

// 定义上下文接口
interface PageStateContextType {
  pageStates: Record<string, PageState>;
  pageDataCache: Record<string, PageFullState>;
  updatePageState: (pageName: string, state: Partial<PageState>) => void;
  updatePageCache: (pageName: string, state: Partial<PageFullState>) => void;
  getCachedData: (pageName: string) => PageFullState | null;
  invalidateCache: (pageName?: string) => void;
  forceRefresh: () => void;
}

// 创建上下文
const PageStateContext = createContext<PageStateContextType | undefined>(undefined);

// 检查是否在浏览器环境
const isBrowser = typeof window !== 'undefined';

// 从localStorage获取保存的状态
const getSavedState = (): Record<string, PageState> => {
  if (!isBrowser) {
    return {};
  }
  
  try {
    const savedState = localStorage.getItem('communityPageStates');
    if (savedState) {
      return JSON.parse(savedState);
    }
  } catch (error) {
    console.error('解析保存的状态时出错:', error);
  }
  
  return {};
};

// 从sessionStorage获取缓存的数据
const getSessionCachedData = (): Record<string, PageFullState> => {
  if (!isBrowser) {
    return {};
  }
  
  try {
    const cachedData = sessionStorage.getItem('communityPagesCache');
    if (cachedData) {
      const parsedData = JSON.parse(cachedData);
      // console.log('从sessionStorage读取缓存数据:', Object.keys(parsedData));
      return parsedData;
    }
  } catch (error) {
    console.error('解析缓存数据时出错:', error);
  }
  
  return {};
};

// 保存缓存的数据到sessionStorage
const saveCachedData = (data: Record<string, PageFullState>): void => {
  if (!isBrowser) {
    return;
  }
  
  try {
    // console.log('保存缓存数据到sessionStorage:', Object.keys(data));
    sessionStorage.setItem('communityPagesCache', JSON.stringify(data));
  } catch (error) {
    // console.error('保存缓存数据时出错:', error);
  }
};

// 缓存生命周期（毫秒），30分钟
const CACHE_TTL = 30 * 60 * 1000;

// Provider组件
export const PageStateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(isBrowser);
  const [pageStates, setPageStates] = useState<Record<string, PageState>>({});
  const [pageDataCache, setPageDataCache] = useState<Record<string, PageFullState>>({});
  
  // 初始化页面状态和缓存
  useEffect(() => {
    if (isBrowser) {
      setPageStates(getSavedState());
      setPageDataCache(getSessionCachedData());
      setIsInitialized(true);
    }
  }, []);
  
  // 强制刷新状态
  const forceRefresh = useCallback(() => {
    if (isBrowser) {
      const freshState = getSavedState();
      setPageStates(freshState);
    }
  }, []);

  // 更新页面状态
  const updatePageState = useCallback((pageName: string, state: Partial<PageState>) => {
    if (!isBrowser) return;
    
    setPageStates(prevStates => {
      const newStates = {
        ...prevStates,
        [pageName]: {
          ...prevStates[pageName],
          ...state
        }
      };
      
      // 保存到localStorage
      try {
        localStorage.setItem('communityPageStates', JSON.stringify(newStates));
      } catch (error) {
        console.error('保存状态到localStorage时出错:', error);
      }
      
      return newStates;
    });
  }, []);

  // 更新页面缓存数据
  const updatePageCache = useCallback((pageName: string, state: Partial<PageFullState>) => {
    if (!isBrowser) return;
    
    setPageDataCache(prevCache => {
      const currentTime = Date.now();
      
      // 当前缓存的页面数据
      const currentPageData = prevCache[pageName] || { models: [], hasMore: true };
      
      // 合并模型数据，确保不丢失
      let mergedModels = currentPageData.models || [];
      
      // 只有当state包含models时才更新
      if (state.models) {
        mergedModels = state.models;
      }
      
      const newCache = {
        ...prevCache,
        [pageName]: {
          ...currentPageData,
          ...state,
          models: mergedModels,
          lastUpdated: currentTime
        } as PageFullState
      };
      
      // 确保models字段不为undefined
      if (!newCache[pageName].models) {
        newCache[pageName].models = [];
      }
      
      // 保存到sessionStorage
      saveCachedData(newCache);
      
      return newCache;
    });
  }, []);

  // 获取缓存的数据，考虑缓存过期
  const getCachedData = useCallback((pageName: string): PageFullState | null => {
    if (!isBrowser || !isInitialized) return null;
    
    const cachedData = pageDataCache[pageName];
    
    // 检查缓存是否存在且未过期
    if (cachedData && cachedData.lastUpdated) {
      const currentTime = Date.now();
      if (currentTime - cachedData.lastUpdated < CACHE_TTL) {
        // console.log(`获取${pageName}的缓存数据, 模型数量:`, cachedData.models?.length || 0);
        return cachedData;
      } else {
        // console.log(`${pageName}的缓存已过期`);
      }
    } else {
      // console.log(`${pageName}没有缓存数据`);
    }
    
    return null;
  }, [pageDataCache, isInitialized]);

  // 使指定页面或所有页面的缓存失效
  const invalidateCache = useCallback((pageName?: string) => {
    if (!isBrowser) return;
    
    if (pageName) {
      // 使特定页面的缓存失效
      console.log(`使${pageName}的缓存失效`);
      setPageDataCache(prevCache => {
        const newCache = { ...prevCache };
        delete newCache[pageName];
        saveCachedData(newCache);
        return newCache;
      });
    } else {
      // 使所有页面的缓存失效
      console.log('使所有页面的缓存失效');
      setPageDataCache({});
      sessionStorage.removeItem('communityPagesCache');
    }
  }, []);

  // 监听storage事件，实现跨标签页同步
  useEffect(() => {
    if (!isBrowser) return;
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'communityPageStates' && e.newValue) {
        try {
          const newStates = JSON.parse(e.newValue);
          setPageStates(newStates);
        } catch (error) {
          console.error('解析storage事件数据时出错:', error);
        }
      } else if (e.key === 'communityPagesCache' && e.newValue) {
        try {
          const newCache = JSON.parse(e.newValue);
          console.log('Storage事件: 更新缓存数据', Object.keys(newCache));
          setPageDataCache(newCache);
        } catch (error) {
          console.error('解析缓存数据时出错:', error);
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const contextValue = {
    pageStates,
    pageDataCache,
    updatePageState,
    updatePageCache,
    getCachedData,
    invalidateCache,
    forceRefresh
  };

  return (
    <PageStateContext.Provider value={contextValue}>
      {children}
    </PageStateContext.Provider>
  );
};

// 自定义Hook便于使用上下文
export const usePageState = () => {
  const context = useContext(PageStateContext);
  if (context === undefined) {
    throw new Error('usePageState must be used within a PageStateProvider');
  }
  return context;
}; 