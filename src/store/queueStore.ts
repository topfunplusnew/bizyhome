import { create } from 'zustand';

export interface QueueSelection {
  queueType: 'share' | 'on_demand';
  queueId?: string | number;
  autoMode: boolean;
}

interface QueueStore {
  selections: Record<string, QueueSelection>; // key为type类型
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
}

const defaultSelection: QueueSelection = {
  queueType: 'share',
  queueId: undefined,
  autoMode: true,
};

export const useQueueStore = create<QueueStore>((set, get) => ({
  selections: {},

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
        set(state => ({
          selections: {
            ...state.selections,
            [type]: parsed,
          },
        }));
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
      set(state => ({
        selections: {
          ...state.selections,
          [type]: parsed,
        },
      }));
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
}));
