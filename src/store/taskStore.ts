import { create } from 'zustand';
import { clientFetch } from '@/utils/clientFetch';
import React from 'react';
import { vConfirm } from '@/components/vConfirm';

interface TaskState {
  tasksList: any[];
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
  setTasksList: (tasksList: any[]) => void;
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

    const res = await clientFetch('/w/v1/comfy/task/list', {
      method: 'POST',
      body: {
        status: get().selectedStatuses,
        page_size: get().pageSize,
        current: page,
        type: type,
      },
    });

    const newList = res.data?.list || [];
    set({ hasMore: newList.length >= get().pageSize });

    if (append) {
      set(state => {
        // 合并数据并去重（基于任务ID）
        const existingIds = new Set(state.tasksList.map((task: any) => task.id));
        const uniqueNewTasks = newList.filter((task: any) => !existingIds.has(task.id));

        console.log('追加数据去重:', {
          existing: state.tasksList.length,
          new: newList.length,
          unique: uniqueNewTasks.length,
          filtered: newList.length - uniqueNewTasks.length,
        });

        return { tasksList: [...state.tasksList, ...uniqueNewTasks] };
      });
    } else {
      // 即使不是追加模式，也确保列表内部没有重复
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
    set(state => {
      const newList = [...state.tasksList];
      newList.splice(index, 1);
      return { tasksList: newList };
    });
  },

  interruptTask: async (taskId, index) => {
    const res = await clientFetch(`/w/v1/comfy/task/${taskId}/interrupt`, {
      method: 'PUT',
    });
    console.log(res);
    set(state => {
      const newList = [...state.tasksList];
      newList.splice(index, 1);
      return { tasksList: newList };
    });
  },

  removeTask: async (taskId, index) => {
    const res = await clientFetch(`/w/v1/comfy/task/${taskId}`, {
      method: 'DELETE',
    });
    console.log(res);
    set(state => {
      const newList = [...state.tasksList];
      newList.splice(index, 1);
      return { tasksList: newList };
    });
  },

  updateTaskById: async (taskId, type = get().type) => {
    const { tasksList, pageSize, selectedStatuses } = get();

    // 生成当前请求的唯一ID，用于避免竞态条件
    const currentRequestId = ++lastUpdateRequestId;
    console.log(`[updateTaskById] 开始更新任务 ${taskId}，请求ID: ${currentRequestId}`);

    // 查找任务在当前列表中的索引
    const taskIndex = tasksList.findIndex(task => task.id === taskId || task.taskId === taskId);

    // 计算页数和获取请求参数
    const pageNumber = taskIndex !== -1 ? Math.floor(taskIndex / pageSize) + 1 : 1;

    // 无论是否找到任务，都发送请求获取数据
    const res = await clientFetch('/w/v1/comfy/task/list', {
      method: 'POST',
      body: {
        status: selectedStatuses,
        page_size: pageSize,
        current: pageNumber,
        type: type,
      },
    });

    // 检查这个请求是否已经过期（有更新的请求已经发出）
    if (currentRequestId !== lastUpdateRequestId) {
      console.log(
        `[updateTaskById] 请求ID ${currentRequestId} 已过期（最新: ${lastUpdateRequestId}），忽略结果`
      );
      return;
    }

    const newPageData = res.data?.list || [];

    if (taskIndex !== -1) {
      // 如果找到任务，更新对应页的数据
      set(state => {
        const newList = [...state.tasksList];
        // 计算该页在整个列表中的起始索引
        const pageStartIndex = (pageNumber - 1) * pageSize;

        // 替换该页的数据，保持其他页数据不变
        for (let i = 0; i < newPageData.length; i++) {
          if (pageStartIndex + i < newList.length) {
            newList[pageStartIndex + i] = newPageData[i];
          }
        }

        return { tasksList: newList };
      });
    } else {
      // 如果未找到任务，直接替换整个列表
      set({ tasksList: newPageData });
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
    const { postMessage } = get();
    postMessage('clickCommunity', {});
  },

  getWorkflow: () => {
    const { postMessage } = get();
    postMessage('getWorkflow', {});
  },

  toPublish: () => {
    const { postMessage } = get();
    postMessage('toPublish', {});
  },
}));
