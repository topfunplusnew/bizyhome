'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Sidebar from '@/components/pc/models/Sidebar';
import HomeHeader from '@/components/pc/models/homeHead';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Plus, Clock3, Sparkles, FolderUp, Trash2 } from 'lucide-react';
import { clientFetch } from '@/utils/clientFetch';
import { imageToOss } from '@/components/common/upload/imageToOss';
import { cn, debounce } from '@/utils/utils';
import VTooltip from '@/components/pc/models/vTooltip';

// 假设这些是工作流卡片上的图标
import downloadIcon from '@/assets/images/icon-model-download.svg';
import copyIcon from '@/assets/images/icon-model-copy.svg';
import deleteIcon from '@/assets/images/material-symbols--delete-outline-rounded.svg';
import editTwotone from '@/assets/images/line-md--edit-twotone.svg';
import tdesignEnter from '@/assets/images/tdesign--enter.svg';
import { useRouter } from 'next/navigation';
import { useLocalFile } from '@/store/loadingWorkflow';
import { vConfirm } from '@/components/vConfirm';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { showErrorToast } from '@/utils/toast';
import { useUserStore } from '@/store/userStore';

// 定义安全异步函数，用于处理请求错误
const safeAwait = async <T,>(promise: Promise<T>): Promise<[Error | null, T | null]> => {
  try {
    const result = await promise;
    return [null, result];
  } catch (error) {
    return [error as Error, null];
  }
};

interface Workflow {
  content_url: string;
  id: number;
  name: string;
  updated_at: string;
  isEditing?: boolean;
  inputRef?: React.RefObject<HTMLInputElement>;
}

export default function WorkbenchPage() {
  const router = useRouter();
  const { setWorkflowJson, setWorkflowJsonName } = useLocalFile();
  const { fetchUserMetadata } = useUserStore();

  // 工作流数据
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);

  // 搜索关键词
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showCreateWorkflowDialog, setShowCreateWorkflowDialog] = useState(false);

  // 批量删除相关状态
  const [selectedWorkflows, setSelectedWorkflows] = useState<Set<number>>(new Set());
  const [isSelectAll, setIsSelectAll] = useState(false);

  // 引用和状态跟踪
  const containerRef = useRef<HTMLDivElement>(null);
  const initialLoadRef = useRef(false);
  const isComponentMounted = useRef(true);
  const loadingRef = useRef(false);
  const lastLoadedPageRef = useRef<number>(0);
  const isInitialLoadingRef = useRef(false);
  const lastRequestTimeRef = useRef<number>(0);
  const lastRequestParamsRef = useRef<string>('');
  const timeoutRefs = useRef<Set<NodeJS.Timeout>>(new Set());
  const abortControllerRef = useRef<AbortController | null>(null);

  const [showInner, setShowInner] = useState(false);
  const [showBatch, setShowBatch] = useState(false);
  // 安全的状态更新函数
  const safeSetState = useCallback((updateFn: () => void) => {
    if (isComponentMounted.current) {
      updateFn();
    }
  }, []);

  // 清理函数
  const cleanup = useCallback(() => {
    // 清理所有定时器
    timeoutRefs.current.forEach(timeout => clearTimeout(timeout));
    timeoutRefs.current.clear();
    // 取消进行中的请求
    if (abortControllerRef.current && !abortControllerRef.current.signal.aborted) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = null;

    // 重置所有refs
    loadingRef.current = false;
    isInitialLoadingRef.current = false;
    lastLoadedPageRef.current = 0;
    lastRequestTimeRef.current = 0;
    lastRequestParamsRef.current = '';
  }, []);

  // 安全的setTimeout
  const safeSetTimeout = useCallback((callback: () => void, delay: number) => {
    const timeoutId = setTimeout(() => {
      timeoutRefs.current.delete(timeoutId);
      if (isComponentMounted.current) {
        callback();
      }
    }, delay);
    timeoutRefs.current.add(timeoutId);
    return timeoutId;
  }, []);

  // 组件挂载和卸载处理
  useEffect(() => {
    isComponentMounted.current = true;
    document.documentElement.style.overflow = 'hidden';

    safeSetTimeout(() => {
      safeSetState(() => setShowInner(true));
    }, 1000);

    return () => {
      isComponentMounted.current = false;
      document.documentElement.style.overflowY = 'auto';
      cleanup();
    };
  }, [cleanup, safeSetTimeout, safeSetState]);

  // 监听滚动事件，实现无限滚动加载
  useEffect(() => {
    const handleScroll = () => {
      if (!isComponentMounted.current || !containerRef.current || !hasMore || loadingRef.current)
        return;

      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;

      // 滚动到底部时加载更多，优化触发条件，距离底部200px时就开始加载
      if (scrollHeight - scrollTop - clientHeight < 200) {
        // 检查最近一次加载的页码是否与当前页码相同，避免重复加载
        if (lastLoadedPageRef.current === currentPage) {
          // 加载下一页
          const nextPage = currentPage + 1;

          // 先设置加载标志，防止重复触发
          loadingRef.current = true;

          // 更新状态并加载下一页
          safeSetState(() => setCurrentPage(nextPage));
        }
      }
    };

    const currentContainer = containerRef.current;
    if (currentContainer) {
      currentContainer.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (currentContainer) {
        currentContainer.removeEventListener('scroll', handleScroll);
      }
    };
  }, [hasMore, currentPage, safeSetState]);

  // 监听页码变化，加载对应页数据
  useEffect(() => {
    // 只有在初始化完成后且不在初始加载期间且页码大于已加载页码时才请求
    if (
      initialLoadRef.current &&
      !isInitialLoadingRef.current &&
      currentPage > lastLoadedPageRef.current &&
      hasMore &&
      isComponentMounted.current
    ) {
      fetchWorkflows(currentPage);
    }
  }, [currentPage, hasMore]);

  // 初始加载数据 - 使用更严格的控制
  useEffect(() => {
    // 防止严格模式下的重复执行
    let isCancelled = false;

    const initLoad = async () => {
      if (initialLoadRef.current || isInitialLoadingRef.current) return;

      initialLoadRef.current = true;
      isInitialLoadingRef.current = true;

      // 延迟一点确保状态稳定
      await new Promise(resolve => {
        safeSetTimeout(() => resolve(undefined), 10);
      });

      if (!isCancelled && isComponentMounted.current) {
        fetchWorkflows(1);
      }
    };

    initLoad();

    return () => {
      isCancelled = true;
    };
  }, [safeSetTimeout]);

  // 搜索关键词变化的标志
  const [searchInitialized, setSearchInitialized] = useState(false);

  // 处理搜索关键词变化
  useEffect(() => {
    // 跳过初始化时的搜索，避免重复请求
    if (!initialLoadRef.current || !searchInitialized) {
      if (initialLoadRef.current && !searchInitialized) {
        safeSetState(() => setSearchInitialized(true));
      }
      return;
    }

    // 使用防抖，避免频繁搜索
    const timeoutId = safeSetTimeout(() => {
      if (!isComponentMounted.current) return;

      // 重置分页并刷新数据
      safeSetState(() => {
        setCurrentPage(1);
        setWorkflows([]);
        setHasMore(true);
        setSelectedWorkflows(new Set());
        setIsSelectAll(false);
      });

      lastLoadedPageRef.current = 0;
      // 重置初始加载标志，因为这是一次新的搜索
      isInitialLoadingRef.current = true;

      // 重置滚动位置
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }

      fetchWorkflows(1);
    }, 300);

    return () => {
      if (timeoutRefs.current.has(timeoutId)) {
        clearTimeout(timeoutId);
        timeoutRefs.current.delete(timeoutId);
      }
    };
  }, [searchKeyword, searchInitialized, safeSetTimeout, safeSetState]);

  const fetchWorkflows = async (page = 1) => {
    // 如果组件已卸载，不执行任何操作
    if (!isComponentMounted.current) return;

    // 获取当前的搜索关键词
    const currentKeyword = searchKeyword;

    const param = {
      name: currentKeyword,
      current: page.toString(),
      page_size: '24',
    };

    // 生成请求参数的唯一标识
    const requestKey = JSON.stringify(param);
    const currentTime = Date.now();

    // 简化防重复逻辑：只检查200ms内的相同请求
    if (
      currentTime - lastRequestTimeRef.current < 200 &&
      lastRequestParamsRef.current === requestKey
    ) {
      return;
    }

    // 更新请求时间和参数记录
    lastRequestTimeRef.current = currentTime;
    lastRequestParamsRef.current = requestKey;

    // 更新记录和状态
    lastLoadedPageRef.current = page;
    loadingRef.current = true;

    // 创建新的AbortController
    if (abortControllerRef.current && !(abortControllerRef.current.signal as any).aborted) {
      abortControllerRef.current?.abort();
    }
    abortControllerRef.current = new AbortController();

    // 设置加载状态
    if (page === 1) {
      safeSetState(() => setLoading(true));
    } else {
      safeSetState(() => setPageLoading(true));
    }

    try {
      // 检查用户是否已登录，如果未登录则不调用接口
      const currentMetadata = await fetchUserMetadata();
      if (!currentMetadata) {
        // 用户未登录，设置空数据并完成加载
        safeSetState(() => {
          setWorkflows([]);
          setHasMore(false);
          setLoading(false);
          setPageLoading(false);
        });
        loadingRef.current = false;
        if (page === 1) {
          isInitialLoadingRef.current = false;
        }
        return;
      }

      // 使用safeAwait处理API请求
      const [error, result] = await safeAwait(
        clientFetch(`/x/v1/comfy/draft`, {
          method: 'GET',
          param,
          signal: abortControllerRef.current.signal,
        })
      );

      // 检查组件是否已卸载或请求被取消
      if (!isComponentMounted.current || abortControllerRef.current?.signal.aborted) {
        return;
      }

      // 重置加载状态
      const resetLoadingState = () => {
        safeSetState(() => {
          setLoading(false);
          setPageLoading(false);
        });
        loadingRef.current = false;
        // 如果是第一页，标记初始加载完成
        if (page === 1) {
          isInitialLoadingRef.current = false;
        }
      };

      // 错误处理
      if (error || !result) {
        if (error) console.error('获取工作流失败:', error);
        resetLoadingState();
        return;
      }

      const newWorkflows = result.data.list || [];
      const totalCount = result.data.total || 0;

      if (newWorkflows.length === 0) {
        safeSetState(() => setHasMore(false));
      } else {
        // 更新数据
        if (page === 1) {
          safeSetState(() => setWorkflows(newWorkflows));
        } else {
          safeSetState(() => setWorkflows(prevWorkflows => [...prevWorkflows, ...newWorkflows]));
        }

        // 更新是否有更多数据
        const totalLoaded = (page === 1 ? 0 : workflows.length) + newWorkflows.length;
        safeSetState(() => setHasMore(totalLoaded < totalCount));
      }

      resetLoadingState();
    } catch (error) {
      if (!isComponentMounted.current) return;
      console.error('获取工作流失败:', error);
      safeSetState(() => {
        setLoading(false);
        setPageLoading(false);
      });
      loadingRef.current = false;
      if (page === 1) {
        isInitialLoadingRef.current = false;
      }
    } finally {
      // 清理AbortController
      if (abortControllerRef.current) {
        abortControllerRef.current = null;
      }
    }
  };

  const createWorkflow = useCallback(
    async (e: any) => {
      const file = e.target.files[0];
      if (!file || !isComponentMounted.current) return;

      // 检查用户是否已登录
      const currentMetadata = await fetchUserMetadata();
      if (!currentMetadata) {
        showErrorToast('请先登录后再创建工作流');
        return;
      }

      const reader = new FileReader();
      let isReaderCancelled = false;

      // 设置读取完成回调
      reader.onload = async event => {
        if (isReaderCancelled || !isComponentMounted.current) return;

        try {
          const jsonContent = JSON.parse(event.target?.result as string);
          if (isComponentMounted.current) {
            setWorkflowJson(jsonContent);
            setWorkflowJsonName(file.name);
            router.push(`/comfy-ui?load=local&id=${(window as any).draftId}`);
          }
        } catch (error) {
          console.error('JSON解析错误:', error);
        }
      };

      reader.onerror = () => {
        if (!isReaderCancelled && isComponentMounted.current) {
          console.error('文件读取错误');
        }
      };

      try {
        // 使用safeAwait处理上传请求
        const [uploadError, uploadResult] = await safeAwait(imageToOss(file, 'drafts'));
        if (uploadError || !uploadResult || !isComponentMounted.current) {
          console.error('上传文件失败:', uploadError);
          isReaderCancelled = true;
          return;
        }

        // 创建草稿
        const [draftError, draftResult] = await safeAwait(
          clientFetch('/x/v1/comfy/draft', {
            method: 'POST',
            body: {
              name: file.name,
              create_mode: 'LOCAL',
              content_key: uploadResult.ossTokenFile.object_key,
            },
          })
        );

        if (draftError || !draftResult || !isComponentMounted.current) {
          console.error('创建草稿失败:', draftError);
          isReaderCancelled = true;
          return;
        }

        // 保存草稿ID供后续使用
        (window as any).draftId = draftResult.data.id;

        // 开始读取文件
        reader.readAsText(file);
      } catch (error) {
        isReaderCancelled = true;
        console.error('创建工作流失败:', error);
      }
    },
    [router, setWorkflowJson, setWorkflowJsonName]
  );

  const createWorkflowLocal = useCallback(async () => {
    if (!isComponentMounted.current) return;

    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = createWorkflow;
    input.click();
  }, [createWorkflow]);

  const createWorkflowBlank = useCallback(
    async (create_mode: string) => {
      if (!isComponentMounted.current) return;

      // 检查用户是否已登录
      const currentMetadata = await fetchUserMetadata();
      if (!currentMetadata) {
        showErrorToast('请先登录后再创建工作流');
        return;
      }

      const [error, result] = await safeAwait(
        clientFetch('/x/v1/comfy/draft', {
          method: 'POST',
          body: {
            name: '未命名工作流',
            create_mode,
          },
        })
      );

      if (error || !result || !isComponentMounted.current) {
        console.error('创建空白工作流失败:', error);
        return;
      }

      setWorkflowJsonName('未命名工作流');
      router.push(`/comfy-ui?load=blank&id=${result.data.id}`);
    },
    [router, setWorkflowJsonName]
  );

  const toComfyUI = useCallback(
    async ({ id }: { id: number; content_url: string; name: string }) => {
      if (!isComponentMounted.current) return;
      router.push(`/comfy-ui?load=local&id=${id}`);
    },
    [router]
  );

  // 创建带有清理机制的debounce函数
  const debouncedRename = useCallback(
    debounce(async (id: number, name: string) => {
      if (!isComponentMounted.current) return;

      const [error] = await safeAwait(
        clientFetch(`/x/v1/comfy/draft/${id}/rename`, {
          method: 'PUT',
          body: {
            name,
          },
        })
      );

      if (error || !isComponentMounted.current) {
        console.error('重命名工作流失败:', error);
        return;
      }

      safeSetState(() => {
        setWorkflows(prevWorkflows =>
          prevWorkflows.map(workflow =>
            workflow.id === id ? { ...workflow, isEditing: false, name } : workflow
          )
        );
      });
    }, 500),
    [safeSetState]
  );

  const copyWorkflow = useCallback(
    async (id: number) => {
      if (!isComponentMounted.current) return;

      const [error] = await safeAwait(
        clientFetch(`/x/v1/comfy/draft/${id}/copy`, {
          method: 'POST',
        })
      );

      if (error || !isComponentMounted.current) {
        console.error('复制工作流失败:', error);
        return;
      }

      // 复制成功后刷新数据
      safeSetState(() => {
        setCurrentPage(1);
        setWorkflows([]);
        setHasMore(true);
        setSelectedWorkflows(new Set());
        setIsSelectAll(false);
      });
      lastLoadedPageRef.current = 0;
      isInitialLoadingRef.current = true;
      fetchWorkflows(1);
    },
    [safeSetState]
  );

  const downloadWorkflow = useCallback(({ content_url }: { content_url: string }) => {
    if (content_url && isComponentMounted.current) {
      window.open(content_url, '_blank');
    }
  }, []);

  const deleteWorkflow = useCallback(
    async (id: number) => {
      if (!isComponentMounted.current) return;

      const res = await vConfirm('删除之后无法恢复，确认删除吗？', {
        confirmText: '确认',
        cancelText: '再想想',
      });

      if (!res || !isComponentMounted.current) {
        return;
      }

      const [error] = await safeAwait(
        clientFetch(`/x/v1/comfy/draft/${id}`, {
          method: 'DELETE',
        })
      );

      if (error || !isComponentMounted.current) {
        console.error('删除工作流失败:', error);
        return;
      }

      // 删除后刷新数据
      safeSetState(() => {
        setCurrentPage(1);
        setWorkflows([]);
        setHasMore(true);
        setSelectedWorkflows(new Set());
        setIsSelectAll(false);
      });
      lastLoadedPageRef.current = 0;
      isInitialLoadingRef.current = true;
      fetchWorkflows(1);
    },
    [safeSetState]
  );

  // 处理单个工作流的选择
  const handleWorkflowSelect = useCallback(
    (workflowId: number, checked: boolean) => {
      if (!isComponentMounted.current) return;

      safeSetState(() => {
        setSelectedWorkflows(prev => {
          const newSet = new Set(prev);
          if (checked) {
            newSet.add(workflowId);
          } else {
            newSet.delete(workflowId);
          }
          return newSet;
        });
      });
    },
    [safeSetState]
  );

  // 处理全选
  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (!isComponentMounted.current) return;

      safeSetState(() => {
        setIsSelectAll(checked);
        if (checked) {
          setSelectedWorkflows(new Set(workflows.map(w => w.id)));
        } else {
          setSelectedWorkflows(new Set());
        }
      });
    },
    [workflows, safeSetState]
  );

  // 批量删除
  const deleteInBatches = useCallback(async () => {
    if (!isComponentMounted.current || selectedWorkflows.size === 0) return;

    const res = await vConfirm(
      `确认删除选中的 ${selectedWorkflows.size} 个工作流吗？删除之后无法恢复。`,
      {
        confirmText: '确认删除',
        cancelText: '取消',
      }
    );

    if (!res || !isComponentMounted.current) {
      return;
    }

    // 显示加载状态
    safeSetState(() => setLoading(true));

    try {
      // 使用新的批量删除接口
      const [error, result] = await safeAwait(
        clientFetch('/x/v1/comfy/draft/batch_delete', {
          method: 'DELETE',
          body: {
            ids: Array.from(selectedWorkflows),
          },
        })
      );

      if (error || !result) {
        console.error('批量删除失败:', error);
        return;
      }

      // 清空选择状态
      safeSetState(() => {
        setSelectedWorkflows(new Set());
        setIsSelectAll(false);
      });
      console.log(result);
      if (result.data && result.data.err_cn_msg) {
        const errMsg = result.data.err_cn_msg.split('\n');
        const errMsgEle = errMsg.map((item: string) => <p key={item}>{item}</p>);
        showErrorToast(errMsgEle);
      }

      // 刷新数据
      safeSetState(() => {
        setCurrentPage(1);
        setWorkflows([]);
        setHasMore(true);
      });
      lastLoadedPageRef.current = 0;
      isInitialLoadingRef.current = true;
      fetchWorkflows(1);
    } catch (error) {
      console.error('批量删除失败:', error);
    } finally {
      safeSetState(() => setLoading(false));
    }
  }, [selectedWorkflows, safeSetState]);

  const setIsEditing = useCallback(
    (id: number, isEditing: boolean) => {
      if (!isComponentMounted.current) return;

      safeSetState(() => {
        setWorkflows(prevWorkflows =>
          prevWorkflows.map(workflow =>
            workflow.id === id ? { ...workflow, isEditing } : workflow
          )
        );
      });
    },
    [safeSetState]
  );

  // 同步全选状态
  useEffect(() => {
    if (workflows.length > 0) {
      const allSelected = workflows.every(workflow => selectedWorkflows.has(workflow.id));
      if (allSelected !== isSelectAll) {
        safeSetState(() => setIsSelectAll(allSelected));
      }
    } else {
      safeSetState(() => setIsSelectAll(false));
    }
  }, [selectedWorkflows, workflows, isSelectAll, safeSetState]);

  // 处理搜索输入
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isComponentMounted.current) return;
    setSearchKeyword(e.target.value);
  }, []);

  return (
    <>
      <HomeHeader />
      <div className="flex-1 flex h-[calc(100vh-64px)] box-border">
        <Sidebar currentPath="models" />
        <div className="flex-1 py-4 pr-2 bg-black text-white h-full flex flex-col">
          <div className="flex justify-between items-center mb-6 pr-2">
            <h1 className="text-2xl font-bold">我的工作流</h1>
            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="搜索"
                  value={searchKeyword}
                  onChange={handleSearchChange}
                  className="py-2 px-4 pl-10 rounded-full bg-slate-800 text-white border border-slate-700 focus:outline-none focus:border-purple-500"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              </div>
              <div className={cn('flex items-center gap-2', !showBatch && 'hidden')}>
                <Checkbox
                  id="selectAll"
                  checked={isSelectAll}
                  onCheckedChange={handleSelectAll}
                  className="w-5 h-5 data-[state=checked]:border-purple-600 data-[state=checked]:bg-purple-600 data-[state=checked]:text-white dark:data-[state=checked]:border-purple-700 dark:data-[state=checked]:bg-purple-700"
                />
                <Label htmlFor="selectAll" className="text-sm">
                  全选
                </Label>
                {/* {selectedWorkflows.size > 0 && (
                  <> */}
                <span className="text-sm text-gray-400">
                  已选择 {selectedWorkflows.size || 0} 项
                </span>
                <VTooltip content="批量删除">
                  <Button
                    disabled={selectedWorkflows.size === 0}
                    onClick={deleteInBatches}
                    variant="ghost"
                    size="icon"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </VTooltip>
                {/* </>
                )} */}
              </div>
              <Button
                onClick={() => safeSetState(() => setShowBatch(!showBatch))}
                className="rounded-full text-white bg-purple-700 hover:bg-purple-600 px-6"
              >
                {showBatch ? '取消' : '管理'}
              </Button>
              <Button
                onClick={() => safeSetState(() => setShowCreateWorkflowDialog(true))}
                className="rounded-full text-white bg-purple-700 hover:bg-purple-600 px-6"
              >
                <Plus className="w-4 h-4 mr-2" />
                新建工作流
              </Button>
            </div>
          </div>

          <div
            ref={containerRef}
            className="grid grid-flow-row auto-rows-max sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 overflow-y-auto -mr-6 pr-6 scrollbar-custom"
          >
            {/* 初始加载状态 */}
            {loading && workflows.length === 0 && (
              <div className="col-span-full flex justify-center items-center p-12">
                <div className="flex flex-col items-center gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
                  <p className="text-gray-400">加载中...</p>
                </div>
              </div>
            )}

            {showInner && (
              <>
                {workflows.map(workflow => (
                  <div
                    key={workflow.id}
                    className="h-28 cursor-pointer bg-[#1E293B]/50 rounded-lg p-4 border border-slate-600 hover:bg-[#1E293B]/0 transition-all relative"
                  >
                    <label
                      className={cn(
                        'w-full h-full absolute left-0 top-0 flex box-border justify-end pr-4 pt-4 cursor-pointer bg-black/40',
                        selectedWorkflows.has(workflow.id) &&
                          'border-4 border-purple-500 rounded-lg',
                        !showBatch && 'hidden'
                      )}
                    >
                      <Checkbox
                        className="rounded-full w-5 h-5 data-[state=checked]:border-purple-600 data-[state=checked]:bg-purple-600 data-[state=checked]:text-white dark:data-[state=checked]:border-purple-700 dark:data-[state=checked]:bg-purple-700"
                        checked={selectedWorkflows.has(workflow.id)}
                        onCheckedChange={checked =>
                          handleWorkflowSelect(workflow.id, checked as boolean)
                        }
                        onClick={e => e.stopPropagation()}
                      />
                    </label>
                    <div onClick={() => toComfyUI(workflow)}>
                      {workflow.isEditing ? (
                        <Input
                          ref={workflow.inputRef}
                          onClick={e => e.stopPropagation()}
                          className="flex-1 h-8 mr-8"
                          type="text"
                          value={workflow.name}
                          onBlur={e => debouncedRename(workflow.id, e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              debouncedRename(workflow.id, workflow.name);
                            }
                          }}
                          onChange={e =>
                            safeSetState(() => {
                              setWorkflows(prevWorkflows =>
                                prevWorkflows.map(w =>
                                  w.id === workflow.id ? { ...w, name: e.target.value } : w
                                )
                              );
                            })
                          }
                        />
                      ) : (
                        <h3 className="h-8 text-lg font-semibold truncate max-w-[95%]">
                          {workflow.name}
                        </h3>
                      )}

                      <div className="flex justify-between items-center mt-3 gap-2">
                        <p className="text-sm text-gray-400 flex items-center flex-1 overflow-hidden">
                          <Clock3 className="w-4 h-4 mr-2" />
                          <span className="whitespace-nowrap text-ellipsis overflow-hidden flex-1">
                            更新时间: {workflow.updated_at}
                          </span>
                        </p>
                        <div className="flex items-center w-32 gap-1">
                          {!workflow.isEditing ? (
                            <VTooltip content="重命名">
                              <Button
                                onClick={e => {
                                  e.stopPropagation();
                                  setIsEditing(workflow.id, true);
                                }}
                                className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7"
                              >
                                <Image src={editTwotone} alt="重命名" width={16} height={16} />
                              </Button>
                            </VTooltip>
                          ) : (
                            <VTooltip content="保存">
                              <Button
                                onClick={e => {
                                  e.stopPropagation();
                                  debouncedRename(workflow.id, workflow.name);
                                }}
                                className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7"
                              >
                                <Image src={tdesignEnter} alt="保存" width={16} height={16} />
                              </Button>
                            </VTooltip>
                          )}
                          <VTooltip content="复制">
                            <Button
                              onClick={e => {
                                e.stopPropagation();
                                copyWorkflow(workflow.id);
                              }}
                              className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7"
                            >
                              <Image src={copyIcon} alt="复制" width={16} height={16} />
                            </Button>
                          </VTooltip>
                          <VTooltip content="下载">
                            <Button
                              onClick={e => {
                                e.stopPropagation();
                                downloadWorkflow(workflow);
                              }}
                              className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7"
                            >
                              <Image src={downloadIcon} alt="下载" width={16} height={16} />
                            </Button>
                          </VTooltip>
                          <VTooltip content="删除">
                            <Button
                              onClick={e => {
                                e.stopPropagation();
                                deleteWorkflow(workflow.id);
                              }}
                              className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7"
                            >
                              <Image src={deleteIcon} alt="删除" width={16} height={16} />
                            </Button>
                          </VTooltip>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* 加载状态提示 */}
            {pageLoading && (
              <div className="col-span-full flex justify-center p-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              </div>
            )}

            {/* 无数据提示 */}
            {!loading && workflows.length === 0 && (
              <div className="col-span-full flex justify-center items-center p-8 text-slate-400">
                暂无工作流数据
              </div>
            )}
          </div>
        </div>
      </div>
      {showCreateWorkflowDialog && (
        <div
          onClick={() => safeSetState(() => setShowCreateWorkflowDialog(false))}
          className="w-screen h-screen flex justify-center items-center fixed top-0 left-0 z-50 bg-black/90"
        >
          <div className="w-96">
            <h2 className="text-center text-2xl font-bold">创建新的工作流</h2>
            <p className="text-center text-sm text-gray-400 mt-4">选择你想要的开始的方式</p>
            <div className="flex justify-center items-center gap-4 mt-8">
              <div
                onClick={e => {
                  e.stopPropagation();
                  createWorkflowBlank('DEFAULT');
                }}
                className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-all duration-300 p-10 bg-purple-900/20 rounded-xl border border-slate-700"
              >
                <div className="w-24 h-24 bg-gradient-to-br from-purple-800 to-purple-400 flex justify-center items-center rounded-xl">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-sm font-bold">新建工作流</h3>
              </div>
              <div
                onClick={e => {
                  e.stopPropagation();
                  createWorkflowLocal();
                }}
                className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-all duration-300 p-10 bg-blue-900/20 rounded-xl border border-slate-700"
              >
                <div className="w-24 h-24 bg-gradient-to-bl from-blue-800 to-blue-400 flex justify-center items-center rounded-xl">
                  <FolderUp className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-sm font-bold">打开本地工作流</h3>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
