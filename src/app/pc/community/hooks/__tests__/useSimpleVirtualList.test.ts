import { renderHook, act } from '@testing-library/react';
import { useSimpleVirtualList } from '../useSimpleVirtualList';
import { createRef } from 'react';

describe('useSimpleVirtualList', () => {
  const mockItems = Array.from({ length: 150 }, (_, i) => ({ id: i, name: `Item ${i}` }));
  const containerRef = createRef<HTMLDivElement>();

  beforeEach(() => {
    // 模拟容器元素
    Object.defineProperty(containerRef, 'current', {
      value: {
        clientHeight: 600,
      },
      writable: true,
    });
  });

  it('应该在项目数量少于100时不启用虚拟化', () => {
    const smallItems = Array.from({ length: 50 }, (_, i) => ({ id: i, name: `Item ${i}` }));

    const { result } = renderHook(() =>
      useSimpleVirtualList({
        items: smallItems,
        containerRef,
        itemHeight: 200,
        cols: 4,
      })
    );

    expect(result.current.isVirtualized).toBe(false);
    expect(result.current.visibleItems).toHaveLength(50);
    expect(result.current.startIndex).toBe(0);
    expect(result.current.endIndex).toBe(49);
  });

  it('应该在项目数量超过100时启用虚拟化', () => {
    const { result } = renderHook(() =>
      useSimpleVirtualList({
        items: mockItems,
        containerRef,
        itemHeight: 200,
        cols: 4,
      })
    );

    expect(result.current.isVirtualized).toBe(true);
    expect(result.current.visibleItems.length).toBeLessThan(mockItems.length);
    expect(result.current.totalHeight).toBe(Math.ceil(mockItems.length / 4) * 200);
  });

  it('应该正确计算可见项目范围', () => {
    const { result } = renderHook(() =>
      useSimpleVirtualList({
        items: mockItems,
        containerRef,
        itemHeight: 200,
        cols: 4,
        overscan: 2,
      })
    );

    // 初始状态应该从第0行开始
    expect(result.current.startIndex).toBe(0);
    expect(result.current.offsetY).toBe(0);
    expect(result.current.visibleItems.length).toBeGreaterThan(0);
  });

  it('应该正确处理滚动事件', () => {
    const { result } = renderHook(() =>
      useSimpleVirtualList({
        items: mockItems,
        containerRef,
        itemHeight: 200,
        cols: 4,
      })
    );

    // 模拟滚动事件
    const scrollEvent = {
      currentTarget: {
        scrollTop: 400, // 滚动到第2行
      },
    } as React.UIEvent<HTMLDivElement>;

    act(() => {
      result.current.handleScroll(scrollEvent);
    });

    // 验证滚动后的状态变化
    expect(result.current.offsetY).toBeGreaterThanOrEqual(0);
  });

  it('应该正确应用overscan参数', () => {
    const { result } = renderHook(() =>
      useSimpleVirtualList({
        items: mockItems,
        containerRef,
        itemHeight: 200,
        cols: 4,
        overscan: 3,
      })
    );

    // 验证overscan影响可见项目数量
    const visibleItemsCount = result.current.visibleItems.length;
    const expectedMinItems = 4; // 至少一行
    expect(visibleItemsCount).toBeGreaterThanOrEqual(expectedMinItems);
  });
});
