'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';

// 定义页面状态接口
interface PageState {
  currentPage: number;
  scrollPosition?: number;
}

// 定义上下文接口
interface PageStateContextType {
  pageStates: Record<string, PageState>;
  updatePageState: (pageName: string, state: Partial<PageState>) => void;
  forceRefresh: () => void;
}

// 创建上下文
const PageStateContext = createContext<PageStateContextType | undefined>(undefined);

// 从localStorage获取保存的状态
const getSavedState = (): Record<string, PageState> => {
  if (typeof window === 'undefined') {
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

// Provider组件
export const PageStateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [pageStates, setPageStates] = useState<Record<string, PageState>>(() => getSavedState());
  
  // 强制刷新状态
  const forceRefresh = useCallback(() => {
    const freshState = getSavedState();
    setPageStates(freshState);
  }, []);

  // 更新页面状态
  const updatePageState = useCallback((pageName: string, state: Partial<PageState>) => {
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
        if (typeof window !== 'undefined') {
          localStorage.setItem('communityPageStates', JSON.stringify(newStates));
        }
      } catch (error) {
        console.error('保存状态到localStorage时出错:', error);
      }
      
      return newStates;
    });
  }, []);

  // 监听storage事件，实现跨标签页同步
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'communityPageStates' && e.newValue) {
        try {
          const newStates = JSON.parse(e.newValue);
          setPageStates(newStates);
        } catch (error) {
          console.error('解析storage事件数据时出错:', error);
        }
      }
    };
    
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
      return () => window.removeEventListener('storage', handleStorageChange);
    }
  }, []);

  return (
    <PageStateContext.Provider value={{ pageStates, updatePageState, forceRefresh }}>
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