import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 定义PageType类型
export type PageType = 'community' | 'my' | 'recommended' | 'workflows' | 'quickStart' | 'mine';

// 定义PageStates接口
export interface PageStates {
  community: Record<string, any>;
  my: Record<string, any>;
  recommended: Record<string, any>;
  workflows: Record<string, any>;
  quickStart: Record<string, any>;
  [key: string]: Record<string, any>;
}

// 检查是否在浏览器环境
const isBrowser = typeof window !== 'undefined';

export function PageStateProvider({ children }: { children: ReactNode }) {
  const [pageStates, setPageStates] = useState<PageStates>({
    community: {},
    my: {},
    recommended: {},
    workflows: {},
    quickStart: {},
  });

  // 初始化时从localStorage加载状态
  useEffect(() => {
    if (isBrowser) {
      try {
        const savedStates = localStorage.getItem('pageStates');
        if (savedStates) {
          setPageStates(JSON.parse(savedStates));
        }
      } catch (error) {
        console.error('加载页面状态失败:', error);
      }
    }
  }, []);

  // 获取指定页面的缓存数据
  const getCachedData = (page: PageType) => {
    if (!isBrowser) return null;
    
    try {
      const cachedData = sessionStorage.getItem(`${page}_cache`);
      return cachedData ? JSON.parse(cachedData) : null;
    } catch (error) {
      console.error(`获取${page}缓存数据失败:`, error);
      return null;
    }
  };

  // 更新页面缓存
  const updatePageCache = (page: PageType, data: any) => {
    if (!isBrowser) return;
    
    try {
      // 合并现有缓存与新数据
      const existingCache = getCachedData(page) || {};
      const updatedCache = { ...existingCache, ...data };
      
      // 特殊处理models字段，避免覆盖
      if (existingCache.models && data.models && !data.resetModels) {
        updatedCache.models = data.appendModels 
          ? [...existingCache.models, ...data.models] 
          : data.models;
      }
      
      // 删除控制字段
      delete updatedCache.appendModels;
      delete updatedCache.resetModels;
      
      sessionStorage.setItem(`${page}_cache`, JSON.stringify(updatedCache));
    } catch (error) {
      console.error(`更新${page}缓存失败:`, error);
    }
  };

  // 清除指定页面的缓存
  const clearPageCache = (page: PageType) => {
    if (!isBrowser) return;
    
    try {
      sessionStorage.removeItem(`${page}_cache`);
    } catch (error) {
      console.error(`清除${page}缓存失败:`, error);
    }
  };

  // 更新指定页面的状态
  const updatePageState = (page: PageType, state: any) => {
    if (!isBrowser) return;
    
    setPageStates((prev: PageStates) => {
      const newState = {
        ...prev,
        [page]: {
          ...prev[page],
          ...state,
        },
      };
      
      try {
        localStorage.setItem('pageStates', JSON.stringify(newState));
      } catch (error) {
        console.error('保存页面状态失败:', error);
      }
      
      return newState;
    });
  };

  // ... existing code ...
} 