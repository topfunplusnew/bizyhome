import { create } from 'zustand';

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
  counter?: {
    used_count?: number;
    forked_count?: number;
    liked_count?: number;
  };
  type?: string;
}

// 每个页面的状态类型
export interface PageState {
  currentPage: number;
  scrollPosition: number;
  keyword?: string;
  sort?: string;
  baseModel?: string;
  activeTab?: string;
}

// 每个页面的完整状态类型（包含缓存数据）
export interface PageCacheState extends PageState {
  models: Model[];
  hasMore: boolean;
}

// 总的状态类型
interface PageStoreState {
  // 状态数据
  pageStates: Record<string, PageState>;
  // 缓存数据
  pagesCache: Record<string, PageCacheState>;
  
  // 更新指定页面的状态
  updatePageState: (pageName: string, state: Partial<PageState>) => void;
  
  // 获取指定页面的缓存
  getCachedData: (pageName: string) => PageCacheState | null;
  
  // 更新指定页面的缓存
  updatePageCache: (pageName: string, state: Partial<PageCacheState>) => void;
  
  // 清除指定页面的缓存
  clearPageCache: (pageName: string) => void;
  
  // 清除所有缓存
  clearAllCache: () => void;
}

// 创建状态管理store
export const usePageStore = create<PageStoreState>()((set, get) => ({
  pageStates: {
    models: { currentPage: 1, scrollPosition: 0 },
    publicity: { currentPage: 1, scrollPosition: 0 },
    official: { currentPage: 1, scrollPosition: 0 },
    my: { currentPage: 1, scrollPosition: 0 },
  },
  pagesCache: {},
  
  // 更新指定页面的状态
  updatePageState: (pageName, state) => {
    set((prevState) => ({
      pageStates: {
        ...prevState.pageStates,
        [pageName]: {
          ...(prevState.pageStates[pageName] || { currentPage: 1, scrollPosition: 0 }),
          ...state,
        },
      },
    }));
  },
  
  // 获取指定页面的缓存
  getCachedData: (pageName) => {
    const cache = get().pagesCache[pageName];
    return cache || null;
  },
  
  // 更新指定页面的缓存
  updatePageCache: (pageName, state) => {
    set((prevState) => {
      const currentCache = prevState.pagesCache[pageName] || {
        models: [],
        hasMore: true,
        currentPage: 1,
        scrollPosition: 0,
      };
      
      return {
        pagesCache: {
          ...prevState.pagesCache,
          [pageName]: {
            ...currentCache,
            ...state,
          },
        },
      };
    });
  },
  
  // 清除指定页面的缓存
  clearPageCache: (pageName) => {
    set((prevState) => {
      const { [pageName]: _, ...rest } = prevState.pagesCache;
      console.log(_);
      return {
        pagesCache: rest,
      };
    });
  },
  
  // 清除所有缓存
  clearAllCache: () => {
    set({ pagesCache: {} });
  },
}));

// 添加一个便捷的hook用于获取全部状态
export const usePageState = () => {
  const { 
    pageStates, 
    updatePageState, 
    getCachedData, 
    updatePageCache,
    clearPageCache,
    clearAllCache
  } = usePageStore();
  
  return { 
    pageStates, 
    updatePageState, 
    getCachedData, 
    updatePageCache,
    clearPageCache,
    clearAllCache
  };
}; 