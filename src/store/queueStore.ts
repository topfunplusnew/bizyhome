import { create } from 'zustand';
import { clientFetch } from '@/utils/clientFetch';

export interface QueueSelection {
  queueType: 'share' | 'on_demand';
  queueId?: string | number;
  autoMode: boolean;
}

interface QueueStore {
  selections: Record<string, QueueSelection>; // key为type类型
  queueData: Record<string, any>; // 缓存队列数据
  getSelection: (type: string) => QueueSelection;
  // 设置选择状态
  setSelection: (type: string, selection: QueueSelection) => void;
  // 选择共享队列
  selectShareQueue: (type: string) => void;
  // 切换auto模式
  toggleAutoMode: (type: string, autoMode: boolean) => void;
  // 选择专属队列
  selectOnDemandQueue: (type: string, queueId: string | number) => void;
  loadFromStorage: (type: string) => void;
  saveToStorage: (type: string, selection: QueueSelection) => void;
  // 获取 backend_id 值
  getBackendId: (type: string) => number;
  // 验证并获取有效的 backend_id
  getValidBackendId: (type: string) => Promise<number>;
  // 检查队列是否有效
  validateQueueSelection: (type: string) => Promise<boolean>;
  // 获取队列数据
  fetchQueueData: (type: string) => Promise<any>;
  // 获取缓存的队列数据
  getQueueData: (type: string) => any;
  // 初始化队列数据
  initializeQueue: (type: string) => Promise<void>;
}

const defaultSelection: QueueSelection = {
  queueType: 'share',
  queueId: undefined,
  autoMode: true,
};

export const useQueueStore = create<QueueStore>((set, get) => ({
  selections: {},
  queueData: {},

  getSelection: (type: string) => {
    const { selections } = get();
    const cached = selections[type];
    if (cached) return cached;
    // 懒加载：若内存中无记录，则尝试从 localStorage 恢复一次
    if (typeof window !== 'undefined') {
      const storageKey = `queue_selection_${type}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as QueueSelection;
        // 使用setTimeout避免在渲染过程中更新状态
        setTimeout(() => {
          set(state => ({
            selections: {
              ...state.selections,
              [type]: parsed,
            },
          }));
        }, 0);
        return parsed;
      }
    }
    return defaultSelection;
  },

  setSelection: (type: string, selection: QueueSelection) => {
    set(state => ({
      selections: {
        ...state.selections,
        [type]: selection,
      },
    }));
    get().saveToStorage(type, selection);
  },

  selectShareQueue: (type: string) => {
    const currentSelection = get().getSelection(type);
    const newSelection: QueueSelection = {
      queueType: 'share',
      queueId: undefined,
      autoMode: currentSelection.autoMode,
    };
    get().setSelection(type, newSelection);
  },

  toggleAutoMode: (type: string, autoMode: boolean) => {
    const currentSelection = get().getSelection(type);
    const newSelection: QueueSelection = {
      queueType: 'on_demand',
      queueId: autoMode ? 0 : currentSelection.queueId,
      autoMode,
    };
    get().setSelection(type, newSelection);
  },

  selectOnDemandQueue: (type: string, queueId: string | number) => {
    const newSelection: QueueSelection = {
      queueType: 'on_demand',
      queueId,
      autoMode: false,
    };
    get().setSelection(type, newSelection);
  },

  loadFromStorage: (type: string) => {
    const storageKey = `queue_selection_${type}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved) as QueueSelection;
      // 使用setTimeout避免在渲染过程中更新状态
      setTimeout(() => {
        set(state => ({
          selections: {
            ...state.selections,
            [type]: parsed,
          },
        }));
      }, 0);
    }
  },

  saveToStorage: (type: string, selection: QueueSelection) => {
    const storageKey = `queue_selection_${type}`;
    localStorage.setItem(storageKey, JSON.stringify(selection));
  },

  getBackendId: (type: string) => {
    const selection = get().getSelection(type);
    if (selection.queueType === 'share') return 0;
    if (selection.queueType === 'on_demand') {
      if (selection.autoMode) return -1;
      return Number(selection.queueId) || -1;
    }
    return 0;
  },
  // 验证队列选择是否有效
  validateQueueSelection: async (type: string) => {
    const selection = get().getSelection(type);

    // 如果是共享队列，总是有效的
    if (selection.queueType === 'share') return true;

    // 如果是专属队列，需要验证队列列表
    if (selection.queueType === 'on_demand') {
      try {
        // 根据类型选择不同的API接口
        let apiUrl = '/w/v1/webapp/backends';
        if (type === 'ONLINE_COMFYUI') {
          apiUrl = '/w/v1/comfy/draft/backends';
        } else if (type === 'MCP_OPENAPI') {
          apiUrl = '/w/v1/webapp/task/openapi/backends';
        }

        const response = await clientFetch(apiUrl);
        const data = response?.data || response;

        const onDemandQueues = data?.on_demand || [];

        // 如果是自动模式，检查是否有专属队列可用
        if (selection.autoMode) {
          return onDemandQueues.length > 0;
        }

        // 如果不是自动模式，检查选择的队列ID是否仍然存在
        if (selection.queueId) {
          const queueExists = onDemandQueues.some((queue: any) => queue.id === selection.queueId);
          return queueExists;
        }
      } catch (error) {
        console.error('验证队列选择失败:', error);
        return false;
      }
    }

    return false;
  },

  // 获取有效的backend_id，如果当前选择无效则重置为共享队列
  getValidBackendId: async (type: string) => {
    const isValid = await get().validateQueueSelection(type);

    if (!isValid) {
      // 如果选择无效，重置为共享队列
      get().selectShareQueue(type);
      return 0;
    }

    return get().getBackendId(type);
  },

  // 获取队列数据
  fetchQueueData: async (type: string) => {
    // 根据类型选择不同的API接口
    let apiUrl = '/w/v1/webapp/backends';
    if (type === 'ONLINE_COMFYUI') {
      apiUrl = '/w/v1/comfy/draft/backends';
    } else if (type === 'MCP_OPENAPI') {
      apiUrl = '/w/v1/webapp/task/openapi/backends';
    }

    const res: any = await clientFetch(apiUrl);
    const payload = (res && res.data) || res;

    // 缓存队列数据
    set(state => ({
      queueData: {
        ...state.queueData,
        [type]: payload,
      },
    }));

    return payload;
  },

  // 获取缓存的队列数据
  getQueueData: (type: string) => {
    const { queueData } = get();
    return queueData[type] || null;
  },

  // 初始化队列数据
  initializeQueue: async (type: string) => {
    // 从 localStorage 加载选择状态
    get().loadFromStorage(type);

    // 获取队列数据
    await get().fetchQueueData(type);

    // 确保有默认选择
    const currentSelection = get().getSelection(type);
    const hasSelection =
      currentSelection.queueType === 'share' ||
      (currentSelection.queueType === 'on_demand' &&
        (currentSelection.autoMode || !!currentSelection.queueId));

    if (!hasSelection) {
      get().selectShareQueue(type);
    }
  },
}));
