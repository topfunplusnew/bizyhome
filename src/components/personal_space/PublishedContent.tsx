'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { userspaceApi } from '@/services/userspaceService';
import { clientFetch } from '@/utils/clientFetch';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Filter, Trash2, Eye, EyeClosed, Settings2 } from 'lucide-react';
import ModelItem from '@/app/pc/community/components/ModelItem';
import McpItem from '@/app/pc/search/components/McpItem';
import { Model, McpServer } from '@/app/pc/community/types';
import { useVirtualModelGrid } from '@/app/pc/community/hooks/useVirtualModelGrid';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import VTooltip from '@/components/pc/models/vTooltip';
import { vConfirm } from '@/components/vConfirm';
import { showErrorToast } from '@/utils/toast';
import iconamoonSearchLight from '@/assets/images/iconamoon--search-light.svg';
import noPublishIcon from '@/assets/images/user_space/noPublish.svg';

// 简化异步操作的辅助函数
const safeAwait = async <T,>(promise: Promise<T>): Promise<[null, T] | [Error, null]> => {
  try {
    const data = await promise;
    return [null, data];
  } catch (error) {
    return [error as Error, null];
  }
};

interface PublishedContentProps {
  userId: string;
  isOwner: boolean;
  type: 'published' | 'favorites'; // 我发布的 | 我收藏的
}

// 二级Tab选项
type SubTabType = 'application' | 'workflow' | 'model' | 'mcp';

const SUB_TABS: { value: SubTabType; label: string }[] = [
  { value: 'application', label: 'AI应用' },
  { value: 'workflow', label: '工作流' },
  { value: 'model', label: '模型' },
  { value: 'mcp', label: 'MCP' },
];

// 排序选项
const MODEL_SORT_OPTIONS = [
  { value: 'Recently', label: '最近' },
  { value: 'Most Forked', label: '最多收藏' },
  { value: 'Most Used', label: '最多使用' },
  { value: 'Most Liked', label: '最多点赞' },
  { value: 'Most Downloaded', label: '最多下载' },
];

const MCP_SORT_OPTIONS = [
  { value: 'Recently', label: '最近' },
  { value: 'Most Forked', label: '最多收藏' },
  { value: 'Most Used', label: '最多使用' },
  { value: 'Most Liked', label: '最多点赞' },
];

// 获取 model_types 参数
const getModelTypesForTab = (tab: SubTabType): string[] => {
  switch (tab) {
    case 'application':
      return ['Application'];
    case 'workflow':
      return ['Workflow'];
    case 'model':
      return [
        'LoRA',
        'Controlnet',
        'Checkpoint',
        'VAE',
        'UNet',
        'CLIP',
        'Upscaler',
        'Detection',
        'Other',
      ];
    default:
      return ['Application']; // 默认返回 Application
  }
};

export default function PublishedContent({ userId, isOwner, type }: PublishedContentProps) {
  // 二级Tab状态
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>('application');

  // 批量操作相关状态
  const [selectedModels, setSelectedModels] = useState<Set<string>>(new Set());
  const [isSelectAll, setIsSelectAll] = useState(false);
  const [showBatch, setShowBatch] = useState(false);
  const [batchOperationLoading, setBatchOperationLoading] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  // 搜索和筛选状态
  const [keyword, setKeyword] = useState('');
  const [sort, setSort] = useState('Recently');
  const [selectedBaseModels, setSelectedBaseModels] = useState<string[]>([]);
  const [baseModelOptions, setBaseModelOptions] = useState<{ label: string; value: string }[]>([]);
  const [publicStatus, setPublicStatus] = useState<string>('all');
  const [hasDraft, setHasDraft] = useState<boolean | ''>('');

  // 列表数据状态
  const [models, setModels] = useState<Model[]>([]);
  const [mcpServers, setMcpServers] = useState<McpServer[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const isComponentMounted = useRef(true);

  // 虚拟网格配置
  const { gridConfig } = useVirtualModelGrid({
    models,
    containerRef,
  });

  // 获取基础模型选项
  useEffect(() => {
    const fetchBaseModels = async () => {
      try {
        const res = await clientFetch('/special/community/base_model_types');
        if (res?.data) {
          setBaseModelOptions(res.data);
        }
      } catch (error) {
        console.error('Failed to fetch base models:', error);
      }
    };
    fetchBaseModels();
  }, []);

  // 组件挂载/卸载
  useEffect(() => {
    isComponentMounted.current = true;
    return () => {
      isComponentMounted.current = false;
    };
  }, []);

  // 获取模型列表 - 我发布的（使用新接口）
  const fetchPublishedModels = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);

      try {
        const modelTypes = getModelTypesForTab(activeSubTab);
        const params: any = {
          current: page,
          page_size: 20,
          keyword: keyword.trim(),
          sort,
        };

        if (modelTypes.length > 0) {
          params.model_types = modelTypes;
        }
        if (selectedBaseModels.length > 0) {
          params.base_models = selectedBaseModels;
        }

        // 公开状态筛选
        if (publicStatus === 'public') {
          params.public = true;
        } else if (publicStatus === 'private') {
          params.public = false;
        }

        // 工作流在线运行筛选
        if (activeSubTab === 'workflow' && hasDraft !== '') {
          params.has_draft = hasDraft;
        }

        const response = await userspaceApi.getUserBizyModels(userId, params);

        if (!isComponentMounted.current) return;

        if (response?.data) {
          const newModels = response.data.list || [];

          if (reset || page === 1) {
            setModels(newModels);
          } else {
            setModels(prev => [...prev, ...newModels]);
          }

          setHasMore(newModels.length === 20);
          setCurrentPage(page);
        }
      } catch (error) {
        console.error('Failed to fetch published models:', error);
      } finally {
        setLoading(false);
        loadingRef.current = false;
        if (isFirstLoad) setIsFirstLoad(false);
      }
    },
    [userId, keyword, sort, selectedBaseModels, activeSubTab, publicStatus, hasDraft]
  );

  // 获取模型列表 - 我收藏的（使用原接口）
  const fetchFavoriteModels = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);

      try {
        const modelTypes = getModelTypesForTab(activeSubTab);
        const params: any = {
          current: page.toString(),
          page_size: '20',
          keyword: keyword.trim(),
          sort,
          model_types: modelTypes.length > 0 ? modelTypes : undefined,
        };

        if (selectedBaseModels.length > 0) {
          params.base_models = selectedBaseModels;
        }

        // 工作流在线运行筛选 - 收藏列表也加上这个筛选比较好
        if (activeSubTab === 'workflow' && hasDraft !== '') {
          params.has_draft = hasDraft;
        }

        const response = await clientFetch('/x/v1/bizy_models/my_fork', {
          method: 'GET',
          param: params,
        });

        if (!isComponentMounted.current) return;

        if (response?.data) {
          const newModels = response.data.list || [];

          if (reset || page === 1) {
            setModels(newModels);
          } else {
            setModels(prev => [...prev, ...newModels]);
          }

          setHasMore(newModels.length === 20);
          setCurrentPage(page);
        }
      } catch (error) {
        console.error('Failed to fetch favorite models:', error);
      } finally {
        setLoading(false);
        loadingRef.current = false;
        if (isFirstLoad) setIsFirstLoad(false);
      }
    },
    [keyword, sort, selectedBaseModels, activeSubTab, hasDraft]
  );

  // 获取 MCP 服务器列表 - 我发布的
  const fetchPublishedMcpServers = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);

      try {
        const params: any = {
          current: page,
          page_size: 20,
          keyword: keyword.trim(),
          sort,
        };

        // 公开状态筛选
        if (publicStatus === 'public') {
          params.public = true;
        } else if (publicStatus === 'private') {
          params.public = false;
        }

        const response = await userspaceApi.getUserMcpServers(userId, params);

        if (!isComponentMounted.current) return;

        if (response?.data) {
          const newServers = response.data.list || [];

          if (reset || page === 1) {
            setMcpServers(newServers);
          } else {
            setMcpServers(prev => [...prev, ...newServers]);
          }

          setHasMore(newServers.length === 20);
          setCurrentPage(page);
        }
      } catch (error) {
        console.error('Failed to fetch MCP servers:', error);
      } finally {
        setLoading(false);
        loadingRef.current = false;
        if (isFirstLoad) setIsFirstLoad(false);
      }
    },
    [userId, keyword, sort, publicStatus]
  );

  // 获取 MCP 服务器列表 - 我收藏的
  const fetchFavoriteMcpServers = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      if (loadingRef.current) return;
      loadingRef.current = true;
      setLoading(true);

      try {
        const params: any = {
          current: page.toString(),
          page_size: '20',
          keyword: keyword.trim(),
          sort,
        };

        const response = await clientFetch('/x/v1/mcp_servers/my_fork', {
          method: 'GET',
          param: params,
        });

        if (!isComponentMounted.current) return;

        if (response?.data) {
          const newServers = response.data.list || [];

          if (reset || page === 1) {
            setMcpServers(newServers);
          } else {
            setMcpServers(prev => [...prev, ...newServers]);
          }

          setHasMore(newServers.length === 20);
          setCurrentPage(page);
        }
      } catch (error) {
        console.error('Failed to fetch favorite MCP servers:', error);
      } finally {
        setLoading(false);
        loadingRef.current = false;
        if (isFirstLoad) setIsFirstLoad(false);
      }
    },
    [keyword, sort]
  );

  // 统一获取数据的函数
  const fetchData = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      if (activeSubTab === 'mcp') {
        // MCP Tab
        if (type === 'published') {
          await fetchPublishedMcpServers(page, reset);
        } else {
          await fetchFavoriteMcpServers(page, reset);
        }
      } else {
        // 其他Tab (模型类)
        if (type === 'published') {
          await fetchPublishedModels(page, reset);
        } else {
          await fetchFavoriteModels(page, reset);
        }
      }
    },
    [
      activeSubTab,
      type,
      fetchPublishedModels,
      fetchFavoriteModels,
      fetchPublishedMcpServers,
      fetchFavoriteMcpServers,
    ]
  );

  // 处理单个模型选择
  const handleModelSelect = useCallback((modelId: string, checked: boolean) => {
    if (!isComponentMounted.current) return;
    setSelectedModels(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(modelId);
      } else {
        newSet.delete(modelId);
      }
      return newSet;
    });
  }, []);

  // 处理全选
  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (!isComponentMounted.current) return;
      setIsSelectAll(checked);
      if (!checked) {
        setSelectedModels(new Set());
      } else {
        const checkableIds = (activeSubTab === 'mcp' ? mcpServers : models).map(m => m.id);
        setSelectedModels(new Set(checkableIds));
      }
    },
    [activeSubTab, models, mcpServers]
  );

  // 通用批量操作函数
  const executeBatchOperation = useCallback(
    async (
      operationType: 'delete' | 'public' | 'private',
      confirmMessage: React.ReactNode,
      confirmText: string,
      apiEndpoint: string,
      method: 'DELETE' | 'PUT',
      body: any,
      errorMessage: string
    ) => {
      if (!isComponentMounted.current || selectedModels.size === 0) return;

      const res = await vConfirm(confirmMessage, {
        confirmText,
        cancelText: '取消',
        className: 'max-w-lg',
      });

      if (!res || !isComponentMounted.current) {
        return;
      }

      setBatchOperationLoading(true);

      try {
        const [error, result] = await safeAwait(
          clientFetch(apiEndpoint, {
            method,
            body,
          })
        );

        if (error || !result) {
          console.error(errorMessage, error);
          return;
        }

        setTimeout(() => {
          if (isComponentMounted.current) {
            if (result.data.err_cn_msg) {
              const errMsg = result.data.err_cn_msg.split('\n');
              const errMsgEle = errMsg.map((item: string) => <p key={item}>{item}</p>);
              showErrorToast(errMsgEle);
              setSelectedModels(new Set());
              setIsSelectAll(false);
            }
            // 重新加载并重置
            fetchData(1, true);
            setShowBatch(false);
            setSelectedModels(new Set());
            setIsSelectAll(false);
          }
        }, 2000);
      } catch (error) {
        console.error(errorMessage, error);
      } finally {
        setTimeout(() => {
          if (isComponentMounted.current) {
            setBatchOperationLoading(false);
          }
        }, 2000);
      }
    },
    [selectedModels, fetchData]
  );

  // 批量删除
  const deleteInBatches = useCallback(async () => {
    let endpoint = '/x/v1/bizy_models/batch_delete';
    if (activeSubTab === 'mcp') {
      endpoint = '/x/v1/mcp_servers/batch_delete';
    }

    await executeBatchOperation(
      'delete',
      <>
        确认删除选中的 {selectedModels.size} 个项目吗？
        <br />
        <br />
        <br />
        ⚠️ 所选项目删除后无法恢复
        <br />
        {activeSubTab !== 'mcp' && <>⚠️ 删除模型后引用该模型的工作流和AI应用将无法正常运行。</>}
      </>,
      '确认删除',
      endpoint,
      'DELETE',
      { ids: Array.from(selectedModels).map(id => parseInt(id)) },
      '批量删除失败:'
    );
  }, [selectedModels, executeBatchOperation, activeSubTab]);

  // 批量公开
  const batchUpdatePublic = useCallback(async () => {
    // 从 model.id 转换为所有版本的 id
    const versionIds = Array.from(selectedModels).flatMap(modelId => {
      const model = models.find(m => m.id === modelId);
      return model
        ? model.versions.map((version: any) => parseInt(version.id))
        : [parseInt(modelId)];
    });

    await executeBatchOperation(
      'public',
      `确认将选中的 ${selectedModels.size} 个项目设为公开吗？`,
      '确认公开',
      '/x/v1/bizy_models/versions/batch_update_public',
      'PUT',
      {
        ids: versionIds,
        public: true,
      },
      '批量公开失败:'
    );
  }, [selectedModels, models, executeBatchOperation]);

  // 批量设为私有
  const batchUpdatePrivate = useCallback(async () => {
    // 从 model.id 转换为所有版本的 id
    const versionIds = Array.from(selectedModels).flatMap(modelId => {
      const model = models.find(m => m.id === modelId);
      return model
        ? model.versions.map((version: any) => parseInt(version.id))
        : [parseInt(modelId)];
    });

    await executeBatchOperation(
      'private',
      `确认将选中的 ${selectedModels.size} 个项目设为私有吗？`,
      '确认设为私有',
      '/x/v1/bizy_models/versions/batch_update_public',
      'PUT',
      {
        ids: versionIds,
        public: false,
      },
      '批量设为私有失败:'
    );
  }, [selectedModels, models, executeBatchOperation]);

  // 切换 Tab 或筛选条件时重置并加载数据
  useEffect(() => {
    // setModels([]);
    // setMcpServers([]);
    setCurrentPage(1);
    setHasMore(true);
    // 重置批量相关
    setSelectedModels(new Set());
    setIsSelectAll(false);
    setShowBatch(false);
    fetchData(1, true);
  }, [activeSubTab, keyword, sort, selectedBaseModels, type, fetchData, publicStatus, hasDraft]);

  // 滚动加载更多 - 使用父级滚动容器
  useEffect(() => {
    const handleScroll = (e: Event) => {
      if (!hasMore || loadingRef.current || loading) return;

      const target = e.target as HTMLElement;
      const { scrollTop, scrollHeight, clientHeight } = target;

      if (scrollHeight - scrollTop - clientHeight < 300) {
        const nextPage = currentPage + 1;
        fetchData(nextPage);
      }
    };

    // 查找PC布局中的主滚动容器
    const scrollContainer = document.querySelector('.pc-layout .scrollbar-custom') as HTMLElement;

    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);

      return () => {
        scrollContainer.removeEventListener('scroll', handleScroll);
      };
    }
  }, [hasMore, currentPage, loading, fetchData]);

  // 处理基础模型筛选
  const handleBaseModelClick = (value: string) => {
    setSelectedBaseModels(prev =>
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
  };

  // 处理draft筛选
  const handleHasDraftChange = (value: boolean) => {
    if (hasDraft === value) {
      setHasDraft('');
    } else {
      setHasDraft(value);
    }
  };

  // 点击模型
  const handleModelClick = (modelId: string) => {
    const model = models.find(m => m.id === modelId);
    if (model?.type === 'Application') {
      window.open(`/community/app/${modelId}`, '_blank');
    } else {
      window.open(`/community/models/detail/${modelId}`, '_blank');
    }
  };

  // 点击 MCP
  const handleMcpClick = (mcpId: string) => {
    window.open(`/pc/community/mcp/${mcpId}`, '_blank');
  };

  const sortOptions = activeSubTab === 'mcp' ? MCP_SORT_OPTIONS : MODEL_SORT_OPTIONS;
  const isMcpTab = activeSubTab === 'mcp';

  return (
    <div className="space-y-4">
      {/* 批量操作加载状态 */}
      {batchOperationLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            <p className="text-white mt-4">批量操作中...</p>
          </div>
        </div>
      )}

      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between gap-4">
        {/* 左侧：二级 Tab - 下划线切换样式 */}
        <div className="flex items-center gap-0 border-b border-slate-700/50 overflow-x-auto no-scrollbar">
          {SUB_TABS.map(tab => (
            <button
              key={tab.value}
              className={cn(
                'px-4 py-2.5 text-sm font-medium transition-colors relative whitespace-nowrap',
                activeSubTab === tab.value ? 'text-white' : 'text-gray-400 hover:text-gray-200'
              )}
              onClick={() => setActiveSubTab(tab.value)}
            >
              {tab.label}
              {activeSubTab === tab.value && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500" />
              )}
            </button>
          ))}
        </div>

        {/* 右侧：搜索框、排序、筛选 */}
        <div className="flex items-center gap-3">
          {/* 批量操作管理 */}
          {isOwner && type === 'published' && !isMcpTab && (
            <div className="flex items-center gap-2">
              <div className={cn('flex items-center gap-3 mr-1', !showBatch && 'hidden')}>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="selectAll"
                    checked={isSelectAll}
                    onCheckedChange={handleSelectAll}
                    className="w-5 h-5 data-[state=checked]:border-purple-600 data-[state=checked]:bg-purple-600 data-[state=checked]:text-white dark:data-[state=checked]:border-purple-700 dark:data-[state=checked]:bg-purple-700"
                  />
                  <Label
                    htmlFor="selectAll"
                    className="text-sm cursor-pointer hover:text-white transition-colors"
                  >
                    全选
                  </Label>
                </div>
                <span className="text-sm text-gray-400">已选择 {selectedModels.size || 0} 项</span>

                <div className="flex items-center gap-1 border-l border-slate-700 pl-3">
                  <VTooltip content="批量删除">
                    <Button
                      disabled={selectedModels.size === 0}
                      onClick={deleteInBatches}
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-gray-400 hover:text-red-400 hover:bg-red-400/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </VTooltip>
                  {!isMcpTab && (
                    <>
                      <VTooltip content="批量公开">
                        <Button
                          disabled={selectedModels.size === 0}
                          onClick={batchUpdatePublic}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </VTooltip>
                      <VTooltip content="批量设为私有">
                        <Button
                          disabled={selectedModels.size === 0}
                          onClick={batchUpdatePrivate}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
                        >
                          <EyeClosed className="w-4 h-4" />
                        </Button>
                      </VTooltip>
                    </>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => setShowBatch(!showBatch)}
                className={cn(
                  'rounded-full h-9 transition-all duration-200',
                  showBatch
                    ? 'text-gray-400 hover:text-white hover:bg-[#334156] px-6 bg-[#1E1E2E]'
                    : 'bg-[#1E1E2E] text-gray-400 hover:text-white hover:bg-[#334156] px-4 gap-2'
                )}
              >
                {showBatch ? (
                  '取消'
                ) : (
                  <>
                    <Settings2 className="w-4 h-4" />
                    管理
                  </>
                )}
              </Button>
            </div>
          )}

          {/* 搜索框 */}
          <div className="relative w-[200px]">
            <Image
              className="absolute left-3 top-1/2 -translate-y-1/2"
              src={iconamoonSearchLight}
              alt="search"
              width={16}
              height={16}
            />
            <Input
              type="text"
              placeholder="搜索内容"
              className="pl-9 pr-4 py-2 bg-slate-900 text-white rounded-lg w-full border-slate-700 h-9 text-sm"
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
            />
          </div>
          {/* 公开状态筛选 - 仅在我发布的列表显示 */}
          {isOwner && type === 'published' && (
            <div className="bg-slate-900 rounded">
              <Select value={publicStatus} onValueChange={setPublicStatus}>
                <SelectTrigger className="w-[110px] h-9 text-sm bg-slate-900 border-slate-700">
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-600">
                  <SelectItem className="focus:bg-slate-700" value="all">
                    全部状态
                  </SelectItem>
                  <SelectItem className="focus:bg-slate-700" value="public">
                    公开
                  </SelectItem>
                  <SelectItem className="focus:bg-slate-700" value="private">
                    仅自己可见
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* 排序下拉框 */}
          <div className="bg-slate-900 rounded">
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-[100px] h-9 text-sm bg-slate-900 border-slate-700">
                <SelectValue placeholder="排序" />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border border-slate-600">
                {sortOptions.map(option => (
                  <SelectItem
                    key={option.value}
                    className="focus:bg-slate-700"
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 筛选按钮 - 仅在非MCP Tab显示 */}
          {!isMcpTab && (baseModelOptions.length > 0 || activeSubTab === 'workflow') && (
            <Popover>
              <PopoverTrigger asChild>
                <Button className="h-9 text-sm bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700">
                  <Filter className="w-4 h-4 mr-2" />
                  筛选
                  {(selectedBaseModels.length > 0 || hasDraft !== '') && (
                    <span className="ml-1 px-1.5 py-0.5 bg-purple-600 rounded-full text-xs">
                      {selectedBaseModels.length + (hasDraft !== '' ? 1 : 0)}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[280px] z-[100] text-xs bg-slate-900 border-slate-700">
                {baseModelOptions.length > 0 && (
                  <>
                    <div className="text-sm font-bold mb-3 text-white">基础模型</div>
                    <div className="flex gap-1 flex-wrap max-h-[200px] overflow-y-auto mb-3">
                      {baseModelOptions.map(option => (
                        <div
                          key={option.value}
                          className={cn(
                            'px-2 py-1 cursor-pointer rounded text-xs',
                            selectedBaseModels.includes(option.value)
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                          )}
                          onClick={() => handleBaseModelClick(option.value)}
                        >
                          {option.label}
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {activeSubTab === 'workflow' && (
                  <>
                    <div className="border-t border-slate-700 mb-3" />
                    <div className="text-sm font-bold my-3 text-white">可在线运行</div>
                    <div className="flex gap-2 flex-wrap ">
                      <div
                        className={cn(
                          'px-2 py-1 cursor-pointer rounded text-xs',
                          hasDraft === true
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                        )}
                        onClick={() => handleHasDraftChange(true)}
                      >
                        已验证
                      </div>
                      <div
                        className={cn(
                          'px-2 py-1 cursor-pointer rounded text-xs',
                          hasDraft === false
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
                        )}
                        onClick={() => handleHasDraftChange(false)}
                      >
                        未验证
                      </div>
                    </div>
                  </>
                )}

                {(selectedBaseModels.length > 0 || hasDraft !== '') && (
                  <button
                    className="mt-3 w-full py-1.5 text-xs text-gray-400 hover:text-white transition-colors border-t border-slate-700 pt-3"
                    onClick={() => {
                      setSelectedBaseModels([]);
                      setHasDraft('');
                    }}
                  >
                    清除筛选
                  </button>
                )}
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>

      {/* 列表内容 - 使用页面整体滚动 */}
      <div ref={containerRef} className="mt-4 relative min-h-[400px]">
        {loading && isFirstLoad ? (
          <div className="flex justify-center items-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
          </div>
        ) : (
          <div
            className={cn(
              'transition-opacity duration-300',
              loading ? 'opacity-50' : 'opacity-100'
            )}
          >
            {isMcpTab ? (
              // MCP 列表
              mcpServers.length === 0 ? (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-500">
                  <Image src={noPublishIcon} alt="暂无数据" width={240} height={240} />
                  <p>暂无数据</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {mcpServers.map(server => (
                      <McpItem key={server.id} server={server} onClick={handleMcpClick} />
                    ))}
                  </div>
                </>
              )
            ) : // 模型列表
            models.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-500">
                <Image src={noPublishIcon} alt="暂无数据" width={240} height={240} />
                <p>暂无数据</p>
              </div>
            ) : (
              <>
                <div
                  className="grid gap-4 px-4 pb-10"
                  style={{
                    gridTemplateColumns: `repeat(${gridConfig.gridCols}, 1fr)`,
                  }}
                >
                  {models.map((model, index) => (
                    <ModelItem
                      key={`${model.id}-${index}`}
                      model={model}
                      gridConfig={gridConfig}
                      selectedModels={selectedModels}
                      showBatch={showBatch}
                      onModelSelect={(_, checked) => handleModelSelect(model.id, checked)}
                      onModelClick={handleModelClick}
                      tagname={() => ''}
                      root={containerRef}
                    />
                  ))}
                </div>
              </>
            )}

            {loading && (isMcpTab ? mcpServers.length > 0 : models.length > 0) && (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
