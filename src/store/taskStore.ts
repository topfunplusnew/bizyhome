import { create } from 'zustand';
import { clientFetch } from '@/utils/clientFetch';
import React from 'react';
import { vConfirm } from '@/components/vConfirm';
import { isLoginPermit } from '@/utils/utils';

interface TaskOutput {
  id: number;
  cost_time: number;
  error_type?: string;
  error_msg?: string;
  error_msg_url?: string;
}

interface TaskProgressInfo {
  total: number;
  [key: string]: any;
}

interface TaskCostTimes {
  inference_cost_time?: number;
  running_cost_time?: number;
  total_cost_time?: number;
  real_total_cost_time?: number;
  real_bizyair_cost_time?: number;
  real_cpu_cost_time?: number;
  real_gpu_cost_time?: number;
}

export interface TaskItem {
  id: number;
  status: 'Pending' | 'Preparing' | 'Queuing' | 'Running' | 'Success' | 'Failed';
  type: string;
  client_id: string;
  created_at: string;
  updated_at: string;
  draft_id?: number;
  draft_name?: string;
  executed_at?: string;
  running_at?: string;
  first_chunk_at?: string;
  ended_at?: string;
  expired_at?: string;
  outputs?: TaskOutput[];
  progress_info?: TaskProgressInfo;
  cost_times?: TaskCostTimes;
  group_id?: number;
  web_app_id?: number;
  ws_url?: string;
  wsUrl?: string; // 兼容不同命名
  preparingData?: any;
}

interface TaskListResponse {
  code: number;
  message: string;
  status: boolean;
  data: {
    total: number;
    current: number;
    page_size: number;
    list: TaskItem[];
  };
}

interface TaskState {
  tasksList: TaskItem[];
  selectedStatuses: string[];
  currentPage: number;
  hasMore: boolean;
  loading: boolean;
  pageSize: number;
  iframeRef: React.RefObject<HTMLIFrameElement | null> | null;
  workflowJsonName: string | null;
  type: string[]; // 新增 type 字段
  coverImageUrl: string | null; // 封面图片URL
  exportCurrentStep: number | null; // 发布应用对话框的步骤，用于控制缩略图图标显示
  setTasksList: (tasksList: TaskItem[]) => void;
  setSelectedStatuses: (statuses: string[]) => void;
  setCurrentPage: (page: number) => void;
  setHasMore: (hasMore: boolean) => void;
  setLoading: (loading: boolean) => void;
  setIframeRef: (ref: React.RefObject<HTMLIFrameElement | null>) => void;
  setWorkflowJsonName: (name: string | null) => void;
  setType: (type: string[]) => void; // 新增 setType 方法
  setCoverImageUrl: (url: string | null) => void; //设置图片封面
  setExportCurrentStep: (step: number | null) => void;
  getData: (page?: number, append?: boolean, type?: string[]) => Promise<void>;
  loadMoreTasks: (type?: string[]) => void;
  toggleStatus: (value: string) => void;
  cancelTask: (taskId: string, index: number) => Promise<void>;
  interruptTask: (taskId: string, index: number) => Promise<void>;
  removeTask: (taskId: string, index: number) => Promise<void>;
  updateTaskById: (taskId: string | number, type?: string[]) => Promise<void>;
  postMessage: (method: string, params: any) => void;
  postMessageSafely: (method: string, params: any, waitForReady?: boolean) => Promise<void>;
  loadWorkflow: (json: any) => void;
  saveWorkflow: () => void;
  clearCanvas: (noPrompt?: string) => void;
  runWorkflow: () => void;
  saveApiJson: () => void;
  fitView: () => void;
  clickAssistant: () => void;
  clickCommunity: () => void;
  getWorkflow: () => void;
  toPublish: () => void;
  getWorkflowNotSave: () => void;
}

// 用于跟踪最新的 updateTaskById 请求，避免竞态条件
let lastUpdateRequestId = 0;

export const useTaskStore = create<TaskState>((set, get) => ({
  tasksList: [],
  selectedStatuses: [],
  currentPage: 1,
  hasMore: true,
  loading: false,
  pageSize: 20,
  iframeRef: null,
  workflowJsonName: null,
  type: ['ONLINE_COMFYUI'],
  coverImageUrl: null,
  exportCurrentStep: null,
  setTasksList: tasksList => set({ tasksList }),
  setSelectedStatuses: selectedStatuses => set({ selectedStatuses }),
  setCurrentPage: currentPage => set({ currentPage }),
  setHasMore: hasMore => set({ hasMore }),
  setLoading: loading => set({ loading }),
  setIframeRef: ref => set({ iframeRef: ref }),
  setWorkflowJsonName: name => set({ workflowJsonName: name }),
  setType: type => set({ type }),
  setCoverImageUrl: url => set({ coverImageUrl: url }),
  setExportCurrentStep: step => set({ exportCurrentStep: step }),

  getData: async (page = 1, append = false, type = get().type) => {
    set({ loading: true });

    const res = (await clientFetch('/w/v1/comfy/task/list', {
      method: 'POST',
      body: {
        status: get().selectedStatuses,
        page_size: get().pageSize,
        current: page,
        type: type,
      },
    })) as TaskListResponse;

    const newList = res.data?.list || [];
    set({ hasMore: newList.length >= get().pageSize });

    if (append) {
      set(state => {
        const existingIds = new Set(state.tasksList.map((task: any) => task.id));
        const uniqueNewTasks = newList.filter((task: any) => !existingIds.has(task.id));
        return { tasksList: [...state.tasksList, ...uniqueNewTasks] };
      });
    } else {
      set({ currentPage: page });

      const uniqueList = newList.filter(
        (task: any, index: number, arr: any[]) =>
          arr.findIndex((t: any) => t.id === task.id) === index
      );

      if (uniqueList.length !== newList.length) {
        console.warn('在新数据中发现重复的任务ID，已去重:', {
          original: newList.length,
          unique: uniqueList.length,
        });
      }

      set({ tasksList: uniqueList });
    }

    set({ loading: false });
  },

  loadMoreTasks: (type = get().type) => {
    const { loading, hasMore, currentPage, getData } = get();
    if (!loading && hasMore) {
      const nextPage = currentPage + 1;
      set({ currentPage: nextPage });
      getData(nextPage, true, type);
    }
  },

  toggleStatus: value => {
    set(state => {
      const prevStatuses = state.selectedStatuses;
      if (prevStatuses.includes(value)) {
        return {
          selectedStatuses: prevStatuses.filter(s => s !== value),
        };
      } else {
        return {
          selectedStatuses: [...prevStatuses, value],
        };
      }
    });
  },

  cancelTask: async (taskId, index) => {
    const res = await clientFetch(`/w/v1/comfy/task/${taskId}/cancel`, {
      method: 'PUT',
    });
    console.log(res);

    const { pageSize } = get();
    const deletedPageNumber = Math.floor(index / pageSize) + 1;

    set(state => {
      const newList = [...state.tasksList];
      newList.splice(index, 1);
      return { tasksList: newList, hasMore: true };
    });

    await get().getData(deletedPageNumber, false);
  },

  interruptTask: async (taskId, index) => {
    const res = await clientFetch(`/w/v1/comfy/task/${taskId}/interrupt`, {
      method: 'PUT',
    });
    console.log(res);

    const { pageSize } = get();
    const deletedPageNumber = Math.floor(index / pageSize) + 1;

    set(state => {
      const newList = [...state.tasksList];
      newList.splice(index, 1);
      return { tasksList: newList, hasMore: true };
    });

    await get().getData(deletedPageNumber, false);
  },

  removeTask: async (taskId, index) => {
    const res = await clientFetch(`/w/v1/comfy/task/${taskId}`, {
      method: 'DELETE',
    });
    console.log(res);

    const { pageSize } = get();
    const deletedPageNumber = Math.floor(index / pageSize) + 1;

    set(state => {
      const newList = [...state.tasksList];
      newList.splice(index, 1);
      return { tasksList: newList, hasMore: true };
    });

    await get().getData(deletedPageNumber, false);
  },

  updateTaskById: async (taskId, type = get().type) => {
    const { tasksList, pageSize, selectedStatuses } = get();

    const currentRequestId = ++lastUpdateRequestId;
    console.log(`[updateTaskById] 开始更新任务 ${taskId}，请求ID: ${currentRequestId}`);

    const taskIndex = tasksList.findIndex(task => String(task.id) === String(taskId));
    const pageNumber = taskIndex !== -1 ? Math.floor(taskIndex / pageSize) + 1 : 1;

    const res = await clientFetch('/w/v1/comfy/task/list', {
      method: 'POST',
      body: {
        status: selectedStatuses,
        page_size: pageSize,
        current: pageNumber,
        type: type,
      },
    });

    if (currentRequestId !== lastUpdateRequestId) {
      console.log(
        `[updateTaskById] 请求ID ${currentRequestId} 已过期（最新: ${lastUpdateRequestId}），忽略结果`
      );
      return;
    }

    const newPageData = res.data?.list || [];

    if (taskIndex !== -1) {
      set(state => {
        const newList = [...state.tasksList];
        const pageStartIndex = (pageNumber - 1) * pageSize;

        for (let i = 0; i < newPageData.length; i++) {
          if (pageStartIndex + i < newList.length) {
            newList[pageStartIndex + i] = newPageData[i];
          }
        }

        return { tasksList: newList };
      });
    } else {
      set({
        tasksList: newPageData,
        currentPage: 1,
        hasMore: true,
      });
    }
  },

  // iframe PostMessage 相关方法
  postMessage: (method: string, params: any) => {
    const { iframeRef } = get();

    const tryPostMessage = (attempt = 0, maxRetries = 3) => {
      if (!iframeRef?.current) {
        console.warn(`[postMessage] iframe ref is null (attempt ${attempt + 1})`);
        if (attempt < maxRetries) {
          setTimeout(() => tryPostMessage(attempt + 1, maxRetries), 100 * (attempt + 1));
        }
        return;
      }

      if (!iframeRef.current.contentWindow) {
        console.warn(`[postMessage] iframe contentWindow is null (attempt ${attempt + 1})`);
        if (attempt < maxRetries) {
          setTimeout(() => tryPostMessage(attempt + 1, maxRetries), 100 * (attempt + 1));
        }
        return;
      }

      try {
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'callMethod',
            method,
            params,
          },
          '*'
        );
        // console.log(`[postMessage] 成功发送: ${method}`, params);
      } catch (error) {
        console.error(`[postMessage] 发送失败 (attempt ${attempt + 1}):`, error);
        if (attempt < maxRetries) {
          setTimeout(() => tryPostMessage(attempt + 1, maxRetries), 200 * (attempt + 1));
        }
      }
    };

    tryPostMessage();
  },

  postMessageSafely: (method: string, params: any, waitForReady = true) => {
    return new Promise<void>(resolve => {
      const { iframeRef } = get();

      const sendMessage = () => {
        if (!iframeRef?.current?.contentWindow) {
          console.warn(`[postMessageSafely] iframe 未准备好，无法发送消息: ${method}`);
          resolve();
          return;
        }

        try {
          iframeRef.current.contentWindow.postMessage(
            {
              type: 'callMethod',
              method,
              params,
            },
            '*'
          );
          console.log(`[postMessageSafely] 安全发送成功: ${method}`, params);
          resolve();
        } catch (error) {
          console.error(`[postMessageSafely] 发送失败: ${method}`, error);
          resolve();
        }
      };

      if (waitForReady) {
        // 等待 iframe 准备好
        const checkReady = () => {
          if (iframeRef?.current?.contentWindow) {
            sendMessage();
            if (params.id) {
              useTaskStore.getState().updateTaskById(params.id);
            }
          } else {
            setTimeout(checkReady, 100);
          }
        };
        checkReady();
      } else {
        sendMessage();
      }
    });
  },

  loadWorkflow: (json: any) => {
    const { postMessage } = get();
    postMessage('loadWorkflow', { json });
  },

  saveWorkflow: () => {
    const { postMessage } = get();
    postMessage('saveWorkflow', {});
  },

  clearCanvas: async (noPrompt?: string) => {
    const { postMessage } = get();
    if (noPrompt === 'noPrompt') {
      postMessage('clearCanvas', {});
      return;
    }
    const res = await vConfirm('确定清空画布吗？', {
      cancelText: '再想想',
    });
    if (res) {
      postMessage('clearCanvas', {});
    }
  },

  runWorkflow: () => {
    const { postMessage } = get();
    postMessage('runWorkflow', {});
  },

  saveApiJson: () => {
    const { postMessage } = get();
    postMessage('saveApiJson', {});
  },

  fitView: () => {
    const { postMessage } = get();
    postMessage('fitView', {});
  },

  clickAssistant: () => {
    const { postMessage } = get();
    postMessage('clickAssistant', {});
  },

  clickCommunity: () => {
    isLoginPermit(() => {
      const { postMessage } = get();
      postMessage('clickCommunity', {});
    });
  },

  getWorkflow: () => {
    const { postMessage } = get();
    postMessage('getWorkflow', {});
  },

  toPublish: () => {
    const { postMessage } = get();
    postMessage('toPublish', {});
  },

  getWorkflowNotSave: () => {
    const { postMessage } = get();
    postMessage('getWorkflowNotSave', {});
  },
}));
