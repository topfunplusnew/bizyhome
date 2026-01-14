'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import type { ListItem } from './configs/BaseConfig';
import DialogCard from './DialogCard';
import { useVirtualModelGrid } from '@/app/pc/community/hooks/useVirtualModelGrid';
import { useSimpleVirtualList } from '@/app/pc/community/hooks/useSimpleVirtualList';
import { useDialogState } from '@/store/useDialogStore';
import { throttle } from '@/utils/utils';
import emptyStateIcon from '@/assets/images/dialog-empty-state.svg';

interface DialogGridProps {
  items: ListItem[];
  loading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onItemAction: (item: ListItem) => void;
  cacheKey: string;
  onDetailClick?: (item: ListItem) => void;
}

export default function DialogGrid({
  items,
  loading,
  hasMore,
  onLoadMore,
  onItemAction,
  cacheKey,
  onDetailClick,
}: DialogGridProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const loadMoreTriggerRef = useRef<HTMLDivElement>(null);
  const { currentContext, updateScrollPosition, getTabCache } = useDialogState();
  const hasRestoredScroll = useRef(false);
  const cacheKeyString = currentContext?.cacheKey || '';
  const tabCache = cacheKeyString ? getTabCache(cacheKeyString) : null;
  const restoreScrollPosition = tabCache?.scrollPosition;

  const { gridConfig } = useVirtualModelGrid({
    models: items,
    containerRef: scrollContainerRef,
  });

  const virtualListState = useSimpleVirtualList({
    items,
    containerRef: scrollContainerRef,
    itemHeight: gridConfig.itemHeight + gridConfig.gap,
    cols: gridConfig.gridCols,
    overscan: 2,
  });

  const updateScrollPositionThrottled = useCallback(
    throttle((scrollTop: number) => {
      if (cacheKeyString) {
        updateScrollPosition(cacheKeyString, scrollTop);
      }
    }, 50),
    [cacheKeyString, updateScrollPosition]
  );

  /** 处理滚动事件 */
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    virtualListState.handleScroll(e);
    const scrollTop = e.currentTarget.scrollTop;
    updateScrollPositionThrottled(scrollTop);
  };

  /** 恢复滚动位置 */
  useEffect(() => {
    if (
      restoreScrollPosition !== undefined &&
      restoreScrollPosition >= 0 &&
      scrollContainerRef.current &&
      !hasRestoredScroll.current &&
      items.length > 0
    ) {
      const restoreScroll = () => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop = restoreScrollPosition;
          hasRestoredScroll.current = true;
          virtualListState.handleScroll({
            currentTarget: {
              scrollTop: restoreScrollPosition,
            },
          } as any);
        }
      };
      restoreScroll();
      setTimeout(restoreScroll, 50);
      setTimeout(restoreScroll, 150);
      setTimeout(restoreScroll, 300);
      setTimeout(restoreScroll, 500);
    }
  }, []);

  /** cacheKey 变化时重置恢复标志 */
  useEffect(() => {
    hasRestoredScroll.current = false;
  }, [cacheKey]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          onLoadMore();
        }
      },
      {
        root: scrollContainerRef.current,
        threshold: 0.1,
        rootMargin: `${(gridConfig.itemHeight + gridConfig.gap) * 2}px`,
      }
    );

    if (loadMoreTriggerRef.current) {
      observer.observe(loadMoreTriggerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [hasMore, loading, onLoadMore]);

  if (items.length === 0 && !loading) {
    return (
      <div className="m-auto">
        <Image
          src={emptyStateIcon}
          alt="empty"
          width={64}
          height={64}
          className="h-16 w-16 mb-4 opacity-40 mx-auto"
        />
        <div className="text-lg font-medium text-center">暂无数据</div>
        <div className="text-sm text-center">请尝试选择其他基础模型或调整筛选条件</div>
      </div>
    );
  }
  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      {loading && items.length === 0 && (
        <div className="flex justify-center items-center h-full w-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      )}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto scrollbar-custom"
        onScroll={handleScroll}
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${gridConfig.gridCols}, 1fr)`,
            gap: `${gridConfig.gap}px`,
            width: '100%',
            transform: virtualListState.isVirtualized
              ? `translateY(${virtualListState.offsetY}px)`
              : 'none',
            padding: '0.5rem',
          }}
        >
          {(virtualListState.isVirtualized ? virtualListState.visibleItems : items).map(
            (item, index) => {
              if (!item) {
                return null;
              }

              const actualIndex = virtualListState.isVirtualized
                ? virtualListState.startIndex + index
                : index;

              return (
                <DialogCard
                  key={`${item.id}-${actualIndex}-${cacheKey}`}
                  item={item}
                  onAction={onItemAction}
                  onDetailClick={onDetailClick}
                  gridConfig={gridConfig}
                  root={scrollContainerRef}
                />
              );
            }
          )}
          <div ref={loadMoreTriggerRef} className="h-4" />
          {!hasMore && virtualListState.endIndex >= items.length - 1 && (
            <div className="lex justify-center items-center py-4 col-span-full text-center py-4 text-gray-400 pt-16">
              没有更多数据了
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
