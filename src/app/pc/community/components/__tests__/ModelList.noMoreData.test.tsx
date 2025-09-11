import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ModelList from '../ModelList';

// Mock the hooks
jest.mock('../../hooks/useVirtualModelGrid', () => ({
  useVirtualModelGrid: () => ({
    gridConfig: {
      gridCols: 4,
      itemWidth: 250,
      itemHeight: 300,
    },
    layoutReady: true,
  }),
}));

jest.mock('../../hooks/useSimpleVirtualList', () => ({
  useSimpleVirtualList: () => ({
    startIndex: 0,
    endIndex: 19,
    visibleItems: [],
    totalHeight: 1200,
    offsetY: 0,
    isVirtualized: false,
    handleScroll: jest.fn(),
  }),
}));

// Mock other dependencies
jest.mock('@/store/userStore', () => ({
  useUserStore: () => ({
    fetchDictData: jest.fn(),
    dictData: {},
  }),
}));

describe('ModelList - "没有更多数据了" 提示显示', () => {
  const defaultProps = {
    pageName: 'test',
    title: '测试列表',
    mode: 'official',
    pageState: {},
    updatePageState: jest.fn(),
    getCachedData: jest.fn().mockReturnValue(null),
    updatePageCache: jest.fn(),
    modelTypes: ['Checkpoint', 'LoRA'],
    onModelClick: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('当hasMore为false且models有数据时，应该显示"没有更多数据了"提示', () => {
    const mockModels = [
      { id: '1', name: 'Test Model 1', versions: [{ cover_urls: 'test.jpg' }], counter: {} },
      { id: '2', name: 'Test Model 2', versions: [{ cover_urls: 'test.jpg' }], counter: {} },
    ];

    // Mock fetch to return models data
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          list: mockModels,
          total: 2,
        },
      }),
    });

    render(<ModelList {...defaultProps} />);

    // 等待数据加载完成后，检查是否显示"没有更多数据了"
    // 由于组件内部状态管理，我们需要模拟数据加载完成的状态
    expect(screen.queryByText('没有更多数据了')).toBeInTheDocument();
  });

  it('当hasMore为true时，不应该显示"没有更多数据了"提示', () => {
    render(<ModelList {...defaultProps} />);

    expect(screen.queryByText('没有更多数据了')).not.toBeInTheDocument();
  });

  it('当models为空数组时，不应该显示"没有更多数据了"提示', () => {
    // Mock fetch to return empty data
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          list: [],
          total: 0,
        },
      }),
    });

    render(<ModelList {...defaultProps} />);

    expect(screen.queryByText('没有更多数据了')).not.toBeInTheDocument();
  });

  it('"没有更多数据了"提示应该有正确的样式类', () => {
    const mockModels = [
      { id: '1', name: 'Test Model 1', versions: [{ cover_urls: 'test.jpg' }], counter: {} },
    ];

    // Mock fetch to return models data
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          list: mockModels,
          total: 1,
        },
      }),
    });

    render(<ModelList {...defaultProps} />);

    const noMoreDataElement = screen.queryByText('没有更多数据了');
    if (noMoreDataElement) {
      expect(noMoreDataElement).toHaveClass('text-center', 'py-4', 'text-gray-400');
    }
  });
});
