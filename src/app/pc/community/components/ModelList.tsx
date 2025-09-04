'use client';

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import Image from 'next/image';
import CustomImage from '@/components/pc/models/customImage';
import { debounce } from '@/utils/utils';
import { formatCoinAmount, cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useUserStore } from '@/store/userStore';
import iconamoonSearchLight from '@/assets/images/iconamoon--search-light.svg';
import iconUsedCount from '@/assets/images/icon-used-count.svg';
import iconForkedCount from '@/assets/images/icon-forked-count.svg';
import iconLikedCount from '@/assets/images/icon-liked-count.svg';
import downloadIcon from '@/assets/images/icon-model-download.svg';
// import iconPlay from '@/assets/images/solar--play-outline.svg';

import { Model } from '../types';
import VTooltip from '@/components/pc/models/vTooltip';
import { Filter } from 'lucide-react';
// import { useRouter } from 'next/navigation';

interface ModelListProps {
  pageName: string;
  title: string;
  mode: string;
  pageState: any;
  updatePageState: (pageName: string, state: any) => void;
  getCachedData: (pageName: string) => any;
  updatePageCache: (pageName: string, data: any) => void;
  uploadButtonText?: string;
  searchPlaceholder?: string;
  modelTypes?: string[];
  onModelClick?: (modelId: string, modelData?: any) => void;
  defaultSelectedModelTypes?: string[]; // 默认选中的模型类型
  defaultSelectedBaseModels?: string[]; // 默认选中的基础模型
  // 批量操作相关props
  selectedModels?: Set<string>;
  isSelectAll?: boolean;
  showBatch?: boolean;
  onModelSelect?: (modelId: string, checked: boolean) => void;
  onSelectAll?: (checked: boolean) => void;
  onSelectAllModels?: (modelIds: string[]) => void;
  onModelsDataChange?: (models: any[]) => void;
  onReload?: () => void;
}

// 通用的错误处理函数
const handleApiError = (
  error: any,
  componentMounted: boolean,
  errorSetter: (msg: string | null) => void
) => {
  console.error('API请求失败:', error);
  if (componentMounted) {
    errorSetter('加载失败，请重试');
  }
};

// 简化异步操作的辅助函数
const safeAwait = async <T,>(promise: Promise<T>): Promise<[null, T] | [Error, null]> => {
  try {
    const data = await promise;
    return [null, data];
  } catch (error) {
    return [error as Error, null];
  }
};

export default function ModelList({
  pageName,
  title,
  mode,
  pageState,
  updatePageState,
  getCachedData,
  updatePageCache,
  // uploadButtonText = "上传模型",
  searchPlaceholder = '搜索内容...',
  modelTypes = [],
  onModelClick,
  defaultSelectedModelTypes = [],
  defaultSelectedBaseModels = [],
  // 批量操作相关props
  selectedModels,
  isSelectAll,
  showBatch,
  onModelSelect,
  onSelectAll,
  onSelectAllModels,
  onModelsDataChange,
}: ModelListProps) {
  // 从缓存或初始状态获取数据
  const cachedData = getCachedData(pageName);
  const initialPage = cachedData?.currentPage || pageState?.[pageName]?.currentPage || 1;

  const [models, setModels] = useState<Model[]>(cachedData?.models || []);
  const [loading, setLoading] = useState(!cachedData);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState(cachedData?.keyword || '');
  const [sort, setSort] = useState(cachedData?.sort || 'Recently');
  const [baseModel] = useState(cachedData?.baseModel || '');
  const [selectedModelTypes, setSelectedModelTypes] = useState<string[]>(
    // cachedData?.selectedModelTypes ||
    //   (defaultSelectedModelTypes.length > 0 ? defaultSelectedModelTypes : modelTypes)
    cachedData?.selectedModelTypes || defaultSelectedModelTypes
  );
  const [selectedBaseModels, setSelectedBaseModels] = useState<string[]>(
    cachedData?.selectedBaseModels || defaultSelectedBaseModels
  );
  const [baseModels, setBaseModels] = useState<{ label: string; value: string }[]>([]);
  const { fetchDictData, dictData } = useUserStore();

  // 使用保存的状态初始化
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(
    cachedData?.hasMore !== undefined ? cachedData.hasMore : true
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageWidth, setImageWidth] = useState(300);
  const [gridCols, setGridCols] = useState(4);
  const initialLoadRef = useRef(false);
  const isComponentMounted = useRef(true);
  const loadingRef = useRef(false);
  const prevScrollPositionRef = useRef<number>(cachedData?.scrollPosition || 0);
  const lastSaveTimeRef = useRef<number>(Date.now());
  const baseModelsLoadedRef = useRef(false);
  const lastLoadedPageRef = useRef<number>(initialPage);
  const userManualFilterRef = useRef(false); // 标记用户是否手动修改了筛选条件
  const [hasDraft, setHasDraft] = useState<string | boolean | null>('');
  // const router = useRouter();

  // 批量操作相关状态
  // const [selectedModels, setSelectedModels] = useState<Set<string>>(new Set());
  // const [isSelectAll, setIsSelectAll] = useState(false);
  // const [showBatch, setShowBatch] = useState(false);
  // const [batchDeleteLoading, setBatchDeleteLoading] = useState(false);

  // 防抖处理的保存状态函数
  const debouncedSaveStateToCache = useMemo(
    () =>
      debounce(() => {
        if (containerRef.current) {
          const scrollPos = containerRef.current.scrollTop;

          // 更新状态
          updatePageState(pageName, {
            currentPage,
            scrollPosition: scrollPos,
            keyword,
            sort,
            baseModel,
            selectedModelTypes,
            selectedBaseModels,
          });

          // 同时更新完整缓存数据，确保滚动位置在两个地方都保存
          if (models.length > 0) {
            updatePageCache(pageName, {
              models,
              hasMore,
              currentPage,
              scrollPosition: scrollPos,
              keyword,
              sort,
              baseModel,
              selectedModelTypes,
              selectedBaseModels,
            });
          }

          lastSaveTimeRef.current = Date.now();
        }
      }, 200),
    [
      pageName,
      currentPage,
      sort,
      baseModel,
      updatePageState,
      selectedModelTypes,
      selectedBaseModels,
      models,
      hasMore,
      updatePageCache,
    ]
  );

  // 组件挂载和卸载处理
  useEffect(() => {
    isComponentMounted.current = true;

    // 组件挂载时重置用户手动筛选标记，确保新页面能正确应用默认筛选条件
    userManualFilterRef.current = false;

    // 添加消息监听器
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'reload') {
        // 重置状态并重新加载数据
        setCurrentPage(1);
        setModels([]);
        setHasMore(true);
        if (containerRef.current) {
          containerRef.current.scrollTop = 0;
        }
        // 清除缓存
        updatePageCache(pageName, {
          models: [],
          hasMore: true,
          currentPage: 1,
          scrollPosition: 0,
          keyword,
          sort,
          baseModel,
          selectedModelTypes,
          selectedBaseModels,
        });
        // 重新加载数据
        fetchModels(1, selectedModelTypes, selectedBaseModels, sort, keyword);
      }
    };

    window.addEventListener('message', handleMessage);

    // 添加beforeunload事件，确保页面刷新或关闭前保存状态
    const handleBeforeUnload = () => {
      if (containerRef.current) {
        const currentScrollPosition = containerRef.current.scrollTop;
        // 同步更新状态信息
        updatePageState(pageName, {
          currentPage,
          scrollPosition: currentScrollPosition,
          keyword,
          sort,
          baseModel,
        });

        // 同步更新完整缓存
        if (models.length > 0) {
          updatePageCache(pageName, {
            models,
            hasMore,
            currentPage,
            scrollPosition: currentScrollPosition,
            keyword,
            sort,
            baseModel,
          });
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    document.documentElement.style.overflow = 'hidden';
    // 返回清理函数
    return () => {
      // 标记组件为已卸载，阻止任何后续的异步更新
      isComponentMounted.current = false;

      document.documentElement.style.overflowY = 'auto';
      // 移除事件监听器
      window.removeEventListener('beforeunload', handleBeforeUnload);

      // 只在有容器引用时执行
      if (containerRef.current) {
        const currentScrollPosition = containerRef.current.scrollTop;
        // 同步更新状态信息
        updatePageState(pageName, {
          currentPage,
          scrollPosition: currentScrollPosition,
          keyword,
          sort,
          baseModel,
        });

        // 同步更新完整缓存
        if (models.length > 0) {
          // 强制同步方式更新缓存，确保在卸载前完成
          updatePageCache(pageName, {
            models,
            hasMore,
            currentPage,
            scrollPosition: currentScrollPosition,
            keyword,
            sort,
            baseModel,
          });
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBaseModels = async () => {
    if (baseModelsLoadedRef.current) return;

    const [error, res] = await safeAwait(clientFetch('/special/community/base_model_types'));

    if (error) {
      console.error('获取基础模型列表失败:', error);
      return;
    }

    setBaseModels(res.data);
    baseModelsLoadedRef.current = true;
  };

  // 获取模型数据
  const fetchModels = useCallback(
    debounce(
      async (
        page = 1,
        newModelTypes: string[] = [],
        baseModels: string[] = [],
        sort: string = 'Recently',
        keyword: string = '',
        hasDraft?: string | boolean | null
      ) => {
        // 如果组件已卸载，不执行任何操作
        if (!isComponentMounted.current) return;

        // 更新记录和状态
        lastLoadedPageRef.current = page;
        loadingRef.current = true;

        // 设置加载状态
        if (page === 1) {
          setLoading(true);
        } else {
          setPageLoading(true);
        }

        // 捕获当前的筛选值，避免闭包问题
        const currentKeyword = keyword;
        const currentSort = sort;
        const currentBaseModel = baseModel;

        const api = () => {
          let url = '/x/v1/bizy_models/official';
          if (mode === 'publicity' || mode === 'app') {
            url = `/x/v1/bizy_models/community`;
          } else if (mode === 'my' || mode === 'my_fork') {
            url = `/x/v1/bizy_models/${mode}`;
          }
          const param: any = {
            current: page.toString(),
            page_size: '28',
            keyword: currentKeyword,
            sort: currentSort,
            model_types: newModelTypes.length > 0 ? newModelTypes : modelTypes,
            base_models: baseModels,
          };
          if (hasDraft !== '' && hasDraft !== null) {
            param.has_draft = hasDraft;
          }
          if (mode === 'official') {
            param.mode = mode;
          }
          return clientFetch(url, {
            method: 'get',
            param,
          });
        };

        // 发起API请求
        const [error, res] = await safeAwait(api());

        // 重置加载状态的函数
        const resetLoadingState = () => {
          if (isComponentMounted.current) {
            setLoading(false);
            setPageLoading(false);
          }
          loadingRef.current = false;
        };

        // 处理错误情况
        if (error) {
          handleApiError(error, isComponentMounted.current, setError);
          resetLoadingState();
          return;
        }

        // 如果组件已卸载，不处理响应
        if (!isComponentMounted.current) {
          resetLoadingState();
          return;
        }

        // 处理API响应
        const newModels = res?.data?.list || [];
        const totalCount = res?.data?.total || 0;

        // 如果没有数据，更新状态并返回
        if (!newModels || newModels.length === 0) {
          setModels([]);
          setHasMore(false);
          resetLoadingState();
          return;
        }

        // 声明 totalLoaded 在函数作用域内
        let totalLoaded = 0;

        // 使用批量更新减少渲染次数
        try {
          // 更新模型数据
          if (page === 1) {
            setModels(newModels);
            totalLoaded = newModels.length;
          } else {
            // 使用函数式更新，安全地获取最新值，避免依赖 models
            setModels(prevModels => {
              const combinedModels = [...prevModels, ...newModels];
              totalLoaded = combinedModels.length;
              return combinedModels;
            });
          }

          const newHasMore = totalLoaded < totalCount;
          setHasMore(newHasMore);

          // 异步保存缓存，避免渲染期间更新状态
          setTimeout(() => {
            if (isComponentMounted.current) {
              const updatedModels = page === 1 ? newModels : [...models, ...newModels];

              updatePageCache(pageName, {
                models: updatedModels,
                hasMore: newHasMore,
                currentPage: page,
                keyword: currentKeyword,
                sort: currentSort,
                baseModel: currentBaseModel,
              });
            }
          }, 0);
        } catch (e) {
          console.error('更新状态时出错:', e);
        } finally {
          // 重置加载状态
          resetLoadingState();
        }
      },
      300
    ),
    [mode, modelTypes, pageName]
  );

  // 初始加载数据
  useEffect(() => {
    // 先标记初始加载已执行，防止后续多次触发
    if (initialLoadRef.current) return;
    initialLoadRef.current = true;

    // 加载基础模型
    fetchBaseModels();

    // 处理初始加载
    const initializeModelList = async () => {
      // 检查是否有缓存数据
      if (cachedData && cachedData.models && cachedData.models.length > 0) {
        // 检查缓存数据的筛选条件是否与当前的默认值匹配
        const cacheFilterMatch =
          JSON.stringify(cachedData.selectedModelTypes) ===
            JSON.stringify(defaultSelectedModelTypes) &&
          JSON.stringify(cachedData.selectedBaseModels) ===
            JSON.stringify(defaultSelectedBaseModels);

        if (cacheFilterMatch) {
          // 恢复hasMore状态
          if (cachedData.hasMore !== undefined) {
            setHasMore(cachedData.hasMore);
          }

          // 确保lastLoadedPageRef与缓存页码同步
          lastLoadedPageRef.current = cachedData.currentPage || 1;

          // 异步恢复滚动位置
          if (cachedData.scrollPosition && containerRef.current) {
            const scrollPosition = cachedData.scrollPosition;
            const restoreScroll = () => {
              if (containerRef.current && isComponentMounted.current) {
                containerRef.current.scrollTop = scrollPosition;
                prevScrollPositionRef.current = scrollPosition;
              }
            };

            // 多次尝试设置滚动位置以确保成功
            restoreScroll(); // 立即尝试
            setTimeout(restoreScroll, 50);
            setTimeout(restoreScroll, 150);
            setTimeout(restoreScroll, 300);
            setTimeout(restoreScroll, 500);
          }
          return; // 有缓存且筛选条件匹配，不重新加载
        } else {
          setModels([]);
          setHasMore(true);
          setCurrentPage(1);
        }
      }

      // 无缓存或缓存不匹配，恢复保存的页码和滚动位置
      const savedState = pageState[pageName];
      if (savedState) {
        // 使用函数式更新，确保获取最新状态
        const newPage = savedState.currentPage || 1;
        setCurrentPage(newPage);
        lastLoadedPageRef.current = newPage;

        // 异步恢复滚动位置
        if (savedState.scrollPosition && containerRef.current) {
          const scrollPosition = savedState.scrollPosition;
          const restoreScroll = () => {
            if (containerRef.current && isComponentMounted.current) {
              containerRef.current.scrollTop = scrollPosition;
              prevScrollPositionRef.current = scrollPosition;
            }
          };

          // 多次尝试设置滚动位置以确保成功
          restoreScroll(); // 立即尝试
          setTimeout(restoreScroll, 50);
          setTimeout(restoreScroll, 150);
          setTimeout(restoreScroll, 300);
          setTimeout(restoreScroll, 500);
        }
      }

      // 使用本地变量而不是状态来读取页码，避免重复触发
      const pageToLoad = savedState?.currentPage || 1;

      // 延迟加载数据，确保不在渲染周期内
      setTimeout(() => {
        if (isComponentMounted.current) {
          // 使用当前的筛选条件（如果defaultSelectedModelTypes已经更新了selectedModelTypes）
          // 或者使用默认的筛选条件
          const currentSelectedTypes =
            selectedModelTypes.length > 0 ? selectedModelTypes : defaultSelectedModelTypes;
          const currentSelectedBaseModels =
            selectedBaseModels.length > 0 ? selectedBaseModels : defaultSelectedBaseModels;
          fetchModels(pageToLoad, currentSelectedTypes, currentSelectedBaseModels, sort, keyword);
        }
      }, 100);
    };

    // 执行初始化
    initializeModelList();

    // 获取字典数据
    getDictData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 监听页面名称变化，重置用户手动筛选标记
  useEffect(() => {
    userManualFilterRef.current = false;
  }, [pageName]);

  // 监听defaultSelectedModelTypes和defaultSelectedBaseModels的变化
  useEffect(() => {
    // 只在组件初始加载时或者默认值真正变化时才更新
    // 避免用户手动筛选时触发重新加载
    if (!initialLoadRef.current) return;

    // 如果用户已经手动修改了筛选条件，不自动应用默认值
    if (userManualFilterRef.current) {
      return;
    }

    // 检查是否需要更新筛选条件
    let shouldUpdate = false;
    let needsDataRefresh = false;

    // 检查是否需要更新selectedModelTypes
    if (
      defaultSelectedModelTypes.length > 0 &&
      JSON.stringify(selectedModelTypes) !== JSON.stringify(defaultSelectedModelTypes)
    ) {
      // 只有在没有缓存数据，或者缓存数据中的筛选条件与新的默认值不同时才更新
      if (
        !cachedData ||
        JSON.stringify(cachedData.selectedModelTypes) !== JSON.stringify(defaultSelectedModelTypes)
      ) {
        setSelectedModelTypes(defaultSelectedModelTypes);
        shouldUpdate = true;
        needsDataRefresh = true;
      }
    }

    // 检查是否需要更新selectedBaseModels
    if (
      defaultSelectedBaseModels.length > 0 &&
      JSON.stringify(selectedBaseModels) !== JSON.stringify(defaultSelectedBaseModels)
    ) {
      // 只有在没有缓存数据，或者缓存数据中的筛选条件与新的默认值不同时才更新
      if (
        !cachedData ||
        JSON.stringify(cachedData.selectedBaseModels) !== JSON.stringify(defaultSelectedBaseModels)
      ) {
        setSelectedBaseModels(defaultSelectedBaseModels);
        shouldUpdate = true;
        needsDataRefresh = true;
      }
    }

    // 如果筛选条件更新了，重新加载数据
    if (shouldUpdate && needsDataRefresh) {
      setCurrentPage(1);
      setModels([]);
      setHasMore(true);
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }

      // 清除旧的缓存数据，确保使用新的筛选条件
      updatePageCache(pageName, {
        models: [],
        hasMore: true,
        currentPage: 1,
        scrollPosition: 0,
        keyword,
        sort,
        baseModel,
        selectedModelTypes: defaultSelectedModelTypes,
        selectedBaseModels: defaultSelectedBaseModels,
      });

      // 使用最新的筛选条件重新加载数据
      setTimeout(() => {
        fetchModels(1, defaultSelectedModelTypes, defaultSelectedBaseModels, sort, keyword);
      }, 100);
    }
  }, [defaultSelectedModelTypes, defaultSelectedBaseModels, cachedData]);

  // 获取字典数据
  const getDictData = async () => {
    await fetchDictData();
  };

  const tagname = (tagId: string) => {
    const tag = dictData?.tags?.find((tag: any) => tag.id === tagId);
    return tag?.label || tagId;
  };

  // 响应式布局处理
  useEffect(() => {
    const updateImageWidth = () => {
      const width = window.innerWidth;
      if (width < 480) {
        setImageWidth(150);
        setGridCols(1);
      } else if (width < 640) {
        setImageWidth(180);
        setGridCols(1);
      } else if (width < 768) {
        setImageWidth(200);
        setGridCols(2);
      } else if (width < 1024) {
        setImageWidth(220);
        setGridCols(3);
      } else if (width < 1280) {
        setImageWidth(240);
        setGridCols(4);
      } else if (width < 1440) {
        setImageWidth(280);
        setGridCols(4);
      } else if (width < 1600) {
        setImageWidth(300);
        setGridCols(5);
      } else if (width < 1920) {
        setImageWidth(320);
        setGridCols(5);
      } else if (width < 2160) {
        setImageWidth(350);
        setGridCols(6);
      } else {
        setImageWidth(380);
        setGridCols(6);
      }
    };

    updateImageWidth();
    const handleResize = debounce(updateImageWidth, 300);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleModelClick = (modelId: string) => {
    // 保存当前状态，然后跳转
    if (containerRef.current) {
      const currentScrollPosition = containerRef.current.scrollTop;

      // 强制同步更新状态和缓存，确保在跳转前完成
      updatePageState(pageName, {
        currentPage,
        scrollPosition: currentScrollPosition,
        keyword,
        sort,
        baseModel,
      });

      // 同步更新完整缓存
      if (models.length > 0) {
        updatePageCache(pageName, {
          models,
          hasMore,
          currentPage,
          scrollPosition: currentScrollPosition,
          keyword,
          sort,
          baseModel,
        });
      }
    }

    // 查找对应的模型数据
    const modelData = models.find(m => m.id === modelId);

    // 确定模型类型路由参数
    let modelType = 'models';
    switch (pageName) {
      case 'models':
        modelType = 'models';
        break;
      case 'official':
        modelType = 'official';
        break;
      case 'publicity':
        modelType = 'publicity';
        break;
      case 'my':
        modelType = 'my';
        break;
      default:
        // 如果页面名称与上述不匹配，尝试从mode获取
        if (mode === 'official') modelType = 'official';
        else if (mode === 'publicity') modelType = 'publicity';
        else if (mode === 'my') modelType = 'my';
        break;
    }

    // 延迟一点再跳转，确保状态已保存
    setTimeout(() => {
      if (onModelClick) {
        onModelClick(modelId, modelData);
      } else {
        // router.push(`/community/models/${modelType}/${modelId}`);
        window.open(`/community/models/${modelType}/${modelId}`, '_blank');
      }
    }, 50);
  };

  const handleModelTypeClick = (modelType: string) => {
    let newSelectedTypes: string[];

    if (selectedModelTypes.includes(modelType)) {
      // 如果已选中，则移除
      newSelectedTypes = selectedModelTypes.filter(type => type !== modelType);
    } else {
      // 如果未选中，则添加
      newSelectedTypes = [...selectedModelTypes, modelType];
    }

    setSelectedModelTypes(newSelectedTypes);

    // 标记用户手动修改了筛选条件
    userManualFilterRef.current = true;

    // 清空选择状态
    // setSelectedModels(new Set()); // This is now passed as a prop
    // setIsSelectAll(false); // This is now passed as a prop

    // 重置页面状态并请求数据
    setCurrentPage(1);
    fetchModels(1, newSelectedTypes, selectedBaseModels, sort, keyword, hasDraft);
  };

  const handleBaseModelChange = useCallback(
    (value: string) => {
      let newSelectedBaseModels: string[];

      if (selectedBaseModels.includes(value)) {
        // 如果已选中，则移除
        newSelectedBaseModels = selectedBaseModels.filter(model => model !== value);
      } else {
        // 如果未选中，则添加
        newSelectedBaseModels = [...selectedBaseModels, value];
      }

      setSelectedBaseModels(newSelectedBaseModels);

      // 标记用户手动修改了筛选条件
      userManualFilterRef.current = true;

      // 清空选择状态 - 由父组件处理

      // 重置页面状态并请求数据
      setCurrentPage(1);
      fetchModels(1, selectedModelTypes, newSelectedBaseModels, sort, keyword, hasDraft);
    },
    [selectedModelTypes, selectedBaseModels, hasDraft]
  );
  const handleHasDraftChange = useCallback(
    (value: string | boolean) => {
      if (hasDraft === value) {
        // 如果当前按钮已经被选中，则取消选中（置为空字符串）
        setHasDraft('');
        // 清空选择状态 - 由父组件处理
        fetchModels(1, selectedModelTypes, selectedBaseModels, sort, keyword);
      } else {
        // 否则选中该按钮
        setHasDraft(value);
        // 清空选择状态 - 由父组件处理
        fetchModels(1, selectedModelTypes, selectedBaseModels, sort, keyword, value);
      }
    },
    [selectedBaseModels, hasDraft, selectedModelTypes, sort, keyword]
  );

  // 处理单个模型的选择
  const handleModelSelect = useCallback(
    (model: any, checked: boolean) => {
      if (!isComponentMounted.current) return;

      // 传递 model.id 而不是 model.versions[0].id
      const modelId = model.id;
      console.log(selectedModels);
      onModelSelect?.(modelId, checked);
    },
    [onModelSelect]
  );

  // 同步全选状态 - 现在由父组件处理
  useEffect(() => {
    if (models.length > 0 && selectedModels && onSelectAll) {
      const allSelected = models.every(model => selectedModels.has(model.id));
      if (allSelected !== isSelectAll) {
        onSelectAll(allSelected);
      }
    }
  }, [selectedModels, models, isSelectAll, onSelectAll]);

  // 处理全选逻辑
  useEffect(() => {
    if (isSelectAll && models.length > 0 && onSelectAllModels) {
      const modelIds = models.map(model => model.id);
      onSelectAllModels(modelIds);
    }
  }, [isSelectAll, models, onSelectAllModels]);

  // 当模型数据变化时通知父组件
  useEffect(() => {
    if (onModelsDataChange && models.length > 0) {
      onModelsDataChange(models);
    }
  }, [models, onModelsDataChange]);

  // 修改搜索框的onChange
  const handleKeywordChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newKeyword = e.target.value;
      setKeyword(newKeyword);
      // 使用新的值直接更新状态和发送请求
      setCurrentPage(1);
      // setModels([]);
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
      // setHasMore(true); // This is now passed as a prop
      // 清空选择状态 - 由父组件处理
      updatePageState(pageName, {
        currentPage: 1,
        keyword: newKeyword,
        sort,
        baseModel,
      });
      fetchModels(1, selectedModelTypes, selectedBaseModels, sort, newKeyword);
    },
    [pageName, sort, baseModel, selectedModelTypes, selectedBaseModels]
  );

  // 修改排序的onChange
  const handleSortChange = useCallback(
    (newSort: string) => {
      setSort(newSort);
      // 使用新的值直接更新状态和发送请求
      setCurrentPage(1);
      // setModels([]);
      // setHasMore(true); // This is now passed as a prop
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
      // 清空选择状态 - 由父组件处理
      updatePageState(pageName, {
        currentPage: 1,
        keyword,
        sort: newSort,
        baseModel,
      });
      fetchModels(1, selectedModelTypes, selectedBaseModels, newSort, keyword);
    },
    [pageName, keyword, baseModel, selectedModelTypes, selectedBaseModels]
  );

  if (loading && models.length === 0) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }

  // useEffect(() => {
  //   postMessage({
  //     type: 'reload'
  //   })
  // }, [models])

  return (
    <div className="p-4 pr-0 h-[calc(100vh-100px)] box-border flex flex-col overflow-hidden relative">
      {pageLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
            <p className="text-white mt-4">加载中...</p>
          </div>
        </div>
      )}

      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap items-center gap-4 pr-4">
          <div className="flex items-center flex-1">
            <h3 className="font-bold text-xl w-32">{title}</h3>
            <div className={`relative flex-1 ${showBatch ? 'opacity-50 pointer-events-none' : ''}`}>
              <Input
                type="text"
                placeholder={searchPlaceholder}
                className="pl-8 pr-4 py-2 bg-slate-900 text-white rounded-full w-[70%] min-w-[300px]"
                value={keyword}
                onChange={handleKeywordChange}
                disabled={showBatch}
              />
              <Image
                className="absolute left-3 top-1/2 -translate-y-1/2"
                src={iconamoonSearchLight}
                alt="search"
                width={20}
                height={20}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* 批量操作UI已移至父组件 */}
            {/* <Button className='px-4 py-2 bg-[#6D28D9] text-white rounded hover:bg-[#6D28D9]/80'>{uploadButtonText}</Button> */}
            <div
              className={`bg-slate-900 py-[2px] rounded ${showBatch ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <Select value={sort} onValueChange={e => handleSortChange(e)} disabled={showBatch}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="排序" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Recently">最近</SelectItem>
                  {pageName !== 'official' && pageName !== 'workflows' && (
                    <SelectItem value="Most Used">最多使用</SelectItem>
                  )}
                  <SelectItem value="Most Forked">最多收藏</SelectItem>
                  {(pageName === 'official' || pageName === 'workflows') && (
                    <SelectItem value="Most Downloaded">最多下载</SelectItem>
                  )}
                  <SelectItem value="Most Liked">最多点赞</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div
              className={`bg-slate-900 rounded box-border border border-slate-800 ${showBatch ? 'opacity-50 pointer-events-none' : ''}`}
            >
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    className="h-9 text-sm bg-slate-900 hover:bg-slate-900 text-slate-100"
                    disabled={showBatch}
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    筛选
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-60 z-10">
                  {(pageName === 'models' || pageName === 'my' || pageName === 'my_fork') && (
                    <>
                      <div className="text-sm font-bold mb-2">模型类型</div>
                      <div className="flex gap-1 flex-wrap">
                        {modelTypes.map((modelType, i) => (
                          <div
                            key={i}
                            className={`px-2 py-1 cursor-pointer ${selectedModelTypes.includes(modelType) ? 'bg-[#6D28D9]' : 'hover:bg-[#3A3A3A]'}`}
                            onClick={() => handleModelTypeClick(modelType)}
                          >
                            {modelType}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  <div className="text-sm font-bold my-4">基础模型</div>
                  <div className="flex gap-1 flex-wrap">
                    {baseModels.map((baseModel, i) => (
                      <div
                        key={i}
                        className={`px-2 py-1 cursor-pointer ${selectedBaseModels.includes(baseModel.value) ? 'bg-[#6D28D9]' : 'hover:bg-[#3A3A3A]'}`}
                        onClick={() => handleBaseModelChange(baseModel.value)}
                      >
                        {baseModel.label}
                      </div>
                    ))}
                  </div>
                  {pageName === 'workflows' && (
                    <>
                      <div className="text-sm font-bold my-4">可在线运行</div>
                      <div className="flex gap-1 flex-wrap">
                        <div
                          className={`px-2 py-1 cursor-pointer ${hasDraft === true ? 'bg-[#6D28D9]' : 'hover:bg-[#3A3A3A]'}`}
                          onClick={() => handleHasDraftChange(true)}
                        >
                          已验证
                        </div>
                        <div
                          className={`px-2 py-1 cursor-pointer ${hasDraft === false ? 'bg-[#6D28D9]' : 'hover:bg-[#3A3A3A]'}`}
                          onClick={() => handleHasDraftChange(false)}
                        >
                          未验证
                        </div>
                      </div>
                    </>
                  )}
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex-1 pr-4 overflow-y-auto scrollbar-custom"
        onScroll={e => {
          // 保存状态
          debouncedSaveStateToCache();
          // 滚动加载逻辑
          const container = e.currentTarget;
          const { scrollTop, scrollHeight, clientHeight } = container;

          if (
            !loadingRef.current &&
            !loading &&
            !pageLoading &&
            hasMore &&
            isComponentMounted.current &&
            models.length > 0
          ) {
            // 放宽触发条件，距离底部300px就开始加载
            if (scrollHeight - scrollTop - clientHeight <= 300) {
              // 检查最近一次加载的页码是否与当前页码相同
              if (lastLoadedPageRef.current === currentPage) {
                // 计算下一页页码
                const nextPage = currentPage + 1;

                // 先设置加载标志，防止重复触发
                loadingRef.current = true;

                // 更新状态并加载下一页
                setCurrentPage(nextPage);
                updatePageState(pageName, {
                  currentPage: nextPage,
                  scrollPosition: scrollTop, // 同时更新滚动位置
                });
                lastLoadedPageRef.current = nextPage;
                fetchModels(nextPage, selectedModelTypes, selectedBaseModels, sort, keyword);
              }
            }
          }
        }}
      >
        {models.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-gray-400 mb-4">没有找到相关内容</p>
          </div>
        ) : (
          <div
            className="grid gap-4"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
              gap: '1rem',
            }}
          >
            {models.map((model: any, i) => (
              <div
                key={i}
                data-model-item
                className="bg-slate-900 rounded-lg overflow-hidden cursor-pointer hover:bg-[#3A3A3A] transition-colors relative"
              >
                <label
                  className={cn(
                    'absolute top-0 right-0 z-20 cursor-pointer w-full h-full flex box-border justify-end pr-4 pt-4 bg-black/40',
                    selectedModels?.has(model.id) && 'border-4 border-purple-500 rounded-lg',
                    !showBatch && 'hidden'
                  )}
                >
                  <Checkbox
                    className="rounded-full w-5 h-5 data-[state=checked]:border-purple-600 data-[state=checked]:bg-purple-600 data-[state=checked]:text-white dark:data-[state=checked]:border-purple-700 dark:data-[state=checked]:bg-purple-700"
                    // checked={selectedModels.has(model.id)} // This is now passed as a prop
                    checked={selectedModels?.has(model.id)}
                    onCheckedChange={checked => handleModelSelect(model, checked as boolean)}
                    onClick={e => e.stopPropagation()}
                  />
                </label>
                <div className="relative aspect-[4/3]" onClick={() => handleModelClick(model.id)}>
                  <CustomImage
                    picUrl={model.versions[0].cover_urls}
                    alt={model.name}
                    width={imageWidth}
                    className="object-cover w-full h-full"
                  />
                  <div className="absolute left-2 top-3 h-[34px] flex items-center justify-start z-10 text-white font-inter text-base font-bold bg-[#25252566] backdrop-blur-sm px-2 rounded-[6px]">
                    {model.type}
                  </div>
                  <div className="p-4 absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent">
                    <h3 className="text-white mb-2 truncate w-full flex items-center">
                      {model.tags ? (
                        <span className="text-xs text-white bg-[#c60003] px-1 inline-block h-[18px] rounded mr-2">
                          {tagname(model.tags[0])}
                        </span>
                      ) : (
                        model.type === 'Workflow' &&
                        model.versions.filter((version: any) => version.draft_id).length > 0 && (
                          <VTooltip content="可在线运行">
                            <span className="text-xs text-white bg-[#7C3AED] px-1 inline-block h-[18px] rounded mr-2">
                              ☁️
                            </span>
                          </VTooltip>
                        )
                      )}
                      <VTooltip content={model.name}>
                        <span>{model.name}</span>
                      </VTooltip>
                    </h3>

                    <div className="flex gap-3 text-sm text-gray-400">
                      {model.type === 'Workflow' ? (
                        <span className="flex items-center gap-2">
                          <Image src={downloadIcon} alt="used" width={16} height={16} />
                          {formatCoinAmount(model.counter?.downloaded_count || 0)}
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Image src={iconUsedCount} alt="used" width={16} height={16} />
                          {formatCoinAmount(model.counter?.used_count || 0)}
                        </span>
                      )}
                      <span className="flex items-center gap-2">
                        <Image src={iconForkedCount} alt="forked" width={16} height={16} />
                        {formatCoinAmount(model.counter?.forked_count || 0)}
                      </span>
                      <span className="flex items-center gap-2">
                        <Image src={iconLikedCount} alt="liked" width={16} height={16} />
                        {formatCoinAmount(model.counter?.liked_count || 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {loading && <div className="text-center py-4 text-gray-400">加载中...</div>}
        {!hasMore && models.length > 0 && (
          <div className="text-center py-4 text-gray-400">没有更多数据了</div>
        )}
      </div>
    </div>
  );
}
