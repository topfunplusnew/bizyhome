import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { debounce } from '@/utils/utils';

export interface UseVirtualModelGridProps {
  models: any[];
  containerRef: React.RefObject<HTMLDivElement | null>;
  initialScrollTop?: number;
  onScrollPositionChange?: (scrollTop: number) => void;
}

export interface VirtualGridConfig {
  gridCols: number;
  itemWidth: number;
  itemHeight: number;
  gap: number;
}

export function useVirtualModelGrid({
  models,
  containerRef,
  initialScrollTop = 0,
  // onScrollPositionChange,
}: UseVirtualModelGridProps) {
  // 简化状态：只保留必要的配置
  const [imageWidth, setImageWidth] = useState(300);
  const [gridCols, setGridCols] = useState(4);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [layoutReady, setLayoutReady] = useState(false); // 布局是否就绪状态
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const scrollRestored = useRef(false);

  // 计算响应式布局
  const updateLayout = useCallback(() => {
    if (!containerRef.current) {
      return;
    }

    const containerWidth = containerRef.current.clientWidth;
    const padding = 32; // 左右16px padding
    const availableWidth = containerWidth - padding;

    // 添加初始化调试信息

    // 如果容器宽度为0，跳过布局计算，等待后续的延迟计算
    if (containerWidth === 0) {
      return; // 直接返回，等待后续的延迟计算
    }

    // 计算列数
    let newCols: number;
    if (availableWidth < 480) {
      newCols = 1;
    } else if (availableWidth < 640) {
      newCols = 1;
    } else if (availableWidth < 768) {
      newCols = 2;
    } else if (availableWidth < 1024) {
      newCols = 3;
    } else if (availableWidth < 1280) {
      newCols = 4;
    } else if (availableWidth < 1600) {
      newCols = 5;
    } else {
      newCols = 6;
    }

    // 计算每列宽度
    const gapTotal = (newCols - 1) * 16;
    const newImageWidth = Math.floor((availableWidth - gapTotal) / newCols);

    // 只有真正变化时才更新状态
    if (newCols !== gridCols || Math.abs(newImageWidth - imageWidth) > 1) {
      setGridCols(newCols);
      setImageWidth(newImageWidth);

      // 布局更新后延迟设置就绪状态
      setTimeout(() => {
        setLayoutReady(true);
      }, 300);
    } else if (!layoutReady) {
      // 如果没有布局变化但还未设置就绪状态，也要设置
      setTimeout(() => {
        setLayoutReady(true);
      }, 500);
    }

    setContainerSize({
      width: containerWidth,
      height: containerRef.current.clientHeight || 0,
    });
  }, [containerRef, gridCols, imageWidth]);

  // 防抖更新
  const debouncedUpdateLayout = useMemo(
    () => debounce(updateLayout, 150), // 按照规范缩短到150ms提高响应性
    [updateLayout]
  );

  // ResizeObserver监听
  useEffect(() => {
    if (!containerRef.current) return;

    // 初始计算
    updateLayout();

    // 延迟计算，确保CSS加载完成
    const timers = [
      setTimeout(updateLayout, 50),
      setTimeout(updateLayout, 150),
      setTimeout(updateLayout, 300),
      setTimeout(updateLayout, 500), // 新增更长延迟
      setTimeout(updateLayout, 1000), // 新增更长延迟
    ];

    // ResizeObserver
    resizeObserverRef.current = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === containerRef.current) {
          debouncedUpdateLayout();
          break;
        }
      }
    });

    resizeObserverRef.current.observe(containerRef.current);

    // Window resize备用
    const handleWindowResize = () => {
      debouncedUpdateLayout();
    };

    // 页面焦点恢复检测
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setTimeout(updateLayout, 100);
      }
    };

    window.addEventListener('resize', handleWindowResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      // 清理定时器
      timers.forEach(timer => clearTimeout(timer));

      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
      window.removeEventListener('resize', handleWindowResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [containerRef, updateLayout, debouncedUpdateLayout]);

  // 监听数据加载完成事件，确保数据加载后重新计算布局
  useEffect(() => {
    if (models.length > 0 && containerRef.current) {
      // 延迟一下确保 DOM 更新完成
      setTimeout(updateLayout, 100);
      setTimeout(updateLayout, 300);

      // 数据加载完成后也设置布局就绪状态
      setTimeout(() => {
        setLayoutReady(true);
      }, 600);
    }
  }, [models.length, updateLayout]);

  // 处理有缓存数据的情况，立即设置布局就绪状态
  useEffect(() => {
    if (models.length > 0) {
      // 有数据的情况下，稍微延迟后设置就绪状态，避免布局闪烁
      setTimeout(() => {
        setLayoutReady(true);
      }, 200);
    } else {
      // 没有数据时重置布局状态
      setLayoutReady(false);
    }
  }, [models.length]);

  // 计算item高度（基于图片3:4比例）
  const itemHeight = useMemo(() => {
    const imageHeight = Math.floor(imageWidth * 1.3333); // 3:4比例 (4/3 = 1.3333)
    const textHeight = gridCols <= 2 ? 80 : gridCols <= 4 ? 70 : 65;
    return imageHeight + textHeight;
  }, [imageWidth, gridCols]);

  // 返回简化的配置，兼容原有接口
  const gridConfig = useMemo(
    () => ({
      gridCols,
      itemWidth: imageWidth,
      itemHeight,
      gap: 16,
    }),
    [gridCols, imageWidth, itemHeight]
  );

  // 虚拟配置（为了兼容）
  const virtualConfig = useMemo(() => {
    const totalRows = Math.ceil(models.length / gridCols);
    const totalHeight = totalRows * (itemHeight + 16) - 16;

    return {
      totalHeight,
      rowHeight: itemHeight + 16,
      itemsPerRow: gridCols,
      totalRows,
    };
  }, [models.length, gridCols, itemHeight]);

  // 恢复滚动位置
  useEffect(() => {
    if (
      !scrollRestored.current &&
      containerRef.current &&
      initialScrollTop > 0 &&
      models.length > 0
    ) {
      const restoreScroll = () => {
        if (containerRef.current) {
          containerRef.current.scrollTop = initialScrollTop;
          scrollRestored.current = true;
        }
      };

      restoreScroll();
      setTimeout(restoreScroll, 50);
      setTimeout(restoreScroll, 150);
      setTimeout(restoreScroll, 300);
    }
  }, [containerRef, initialScrollTop, models.length]);

  return {
    gridConfig,
    virtualConfig,
    containerSize,
    layoutReady, // 布局是否就绪状态
    // 额外返回原始状态，以防需要
    imageWidth,
    gridCols,
  };
}
