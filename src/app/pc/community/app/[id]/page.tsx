'use client';
import HomeHead from '@/components/pc/models/homeHead';
// import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { canParseJson, formatCoinAmount } from '@/lib/utils';
import TaskSidebar, { TaskSidebarRef } from '@/components/pc/models/TaskSidebar';
import { useEffect, useRef, useState } from 'react';

import {
  Play,
  Star,
  ThumbsUp,
  Workflow,
  Edit,
  // Eye,
  ChevronsRight,
  Trash2,
  Info,
  CircleAlert,
  // MousePointerClick,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { uuid25 } from '@/utils/utils';
import McpIcon from '@/assets/images/MCP.svg';

import CodeDisplay from '@/components/pc/models/CodeDisplay';
import VTooltip from '@/components/pc/models/vTooltip';
import { clientFetch } from '@/utils/clientFetch';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/components/ui/use-toast';
import { WebSocketClient } from '@/utils/socket';
import { useTaskStore } from '@/store/taskStore';
import { useQueueStore } from '@/store/queueStore';
// import ThrottleButton from '@/components/common/throttleButton';
import RunWithQueueButton from '@/components/pc/models/RunWithQueueButton';
import Cookies from 'js-cookie';

// import SelectModel from '@/components/common/widgets/select-model';
import WidgetRenderer from '@/components/common/widgets/WidgetRenderer';
// import ReactMarkdown from 'react-markdown';
// import rehypeRaw from 'rehype-raw';
// import remarkGfm from 'remark-gfm';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/common/carousel';
import { useUserStore } from '@/store/userStore';
import MarkdownEditor from '@/components/common/markdown/Index';
import { vConfirm } from '@/components/vConfirm';
import { WebAppDetailData } from '@/types/webapp';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

export default function AppPage() {
  const { toast } = useToast();
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  const params = useParams();
  const searchParams = useSearchParams();
  const { id } = params as { id: string };
  const isFromMy = searchParams?.get('source') === 'my';
  const [isForked, setIsForked] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [detailData, setDetailData] = useState<WebAppDetailData | null>(null);
  const [inputValues, setInputValues] = useState<any>({});
  // const [showAuthor, setShowAuthor] = useState(false);
  const taskSidebarRef = useRef<TaskSidebarRef>(null);
  const [loading, setLoading] = useState(true);
  const [bigMarkdownHeight, setBigMarkdownHeight] = useState(false);
  const [previewResult, setPreviewResult] = useState<any>('');
  const [isAnyUploading, setIsAnyUploading] = useState(false);
  const [introHeight, setIntroHeight] = useState(0);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const introRef = useRef<HTMLDivElement>(null);
  const { fetchDictData, dictData } = useUserStore();
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();
  // const router = useRouter();

  // parent_id存在且大于0说明当前界面在我的克隆界面下
  const isFromMyFork = (detailData?.parent_id ?? 0) > 0;

  // fork状态监听
  useEffect(() => {
    // 在"我的收藏"界面下，如果 detailData.forked 明确为 false，则设置为 false
    // 否则保持为 true（因为URL参数表明这是forked状态）
    if (isFromMyFork) {
      setIsForked(detailData?.forked !== false);
    } else {
      // 在普通界面下，依赖 detailData.forked
      setIsForked(detailData?.forked === true);
    }
  }, [detailData]);

  // like状态监听
  useEffect(() => {
    setIsLiked(detailData?.liked === true);
  }, [detailData]);

  // 监听 intro 内容变化，计算高度
  useEffect(() => {
    if (introRef.current && detailData?.intro) {
      const resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
          // 获取实际内容高度，而不是容器高度
          const contentHeight = entry.target.scrollHeight;
          setIntroHeight(contentHeight);
        }
      });

      resizeObserver.observe(introRef.current);

      // 添加额外的定时器来确保在 ReactMarkdown 渲染完成后重新计算高度
      const timer = setTimeout(() => {
        if (introRef.current) {
          const contentHeight = introRef.current.scrollHeight;
          setIntroHeight(contentHeight);
        }
      }, 100);

      return () => {
        resizeObserver.disconnect();
        clearTimeout(timer);
      };
    }
  }, [detailData?.intro, bigMarkdownHeight]);

  // 监听展开/收起状态变化，重新计算高度
  useEffect(() => {
    if (introRef.current && detailData?.intro) {
      const timer = setTimeout(() => {
        if (introRef.current) {
          const contentHeight = introRef.current.scrollHeight;
          setIntroHeight(contentHeight);
        }
      }, 50); // 使用更短的延迟，因为只是状态切换

      return () => clearTimeout(timer);
    }
  }, [bigMarkdownHeight, detailData?.intro]);

  const safeApiCall = async <T,>(
    apiCall: () => Promise<T>,
    errorHandler: (error: any) => void
  ): Promise<T | null> => {
    try {
      return await apiCall();
    } catch (error) {
      errorHandler(error);
      return null;
    }
  };

  const { getValidBackendId } = useQueueStore();

  const handleRun = async () => {
    setPreviewResult('loading');

    const input_values: { [key: string]: any } = {};
    inputValues.forEach((item: any) => {
      let finalValue = item.field_value;

      // 对于 combo 类型，根据 options 中的原始类型恢复值的类型
      if (item.field_type?.toLowerCase() === 'combo') {
        // 解析 field_options
        let parsedOptions = item.field_options;
        if (typeof parsedOptions === 'string') {
          try {
            parsedOptions = JSON.parse(parsedOptions);
          } catch (e) {
            console.error('Failed to parse field_options:', e);
          }
        }

        // 检查 parsedOptions 的结构并提取 values
        if (parsedOptions?.values && Array.isArray(parsedOptions.values)) {
          const matchedOption = parsedOptions.values.find(
            (opt: any) => String(opt) === String(finalValue)
          );
          if (matchedOption !== undefined) {
            finalValue = matchedOption;
          }
        }
      }

      input_values[item.variable_name] = finalValue;
    });
    await clientFetch('/w/v1/webapp/task/create', {
      method: 'POST',
      body: {
        web_app_id: detailData?.id,
        backend_id: await getValidBackendId('WEBAPP'),
        client_id: sessionStorage.getItem('LCLink'),
        suppress_preview_output: localStorage.getItem('suppress_preview_output') === 'true',
        input_values,
      },
    }).catch(() => {
      setPreviewResult('');
    });
    setShowRightSidebar(true);
    setTimeout(() => {
      taskSidebarRef.current?.resetScroll();
    }, 100);
  };

  const handleFork = async () => {
    if (!detailData) return;

    const endpoint = `/bizy_models/versions/${detailData.id}/fork`;

    // 使用 isForked 状态来决定操作类型
    // isForked 已经通过 useEffect 正确监听了不同界面下的状态
    const method = isForked ? 'DELETE' : 'POST';

    const result = await safeApiCall(
      () =>
        clientFetch(`/x/v1${endpoint}`, {
          method,
          body: { model_version_id: detailData.id },
        }),
      error => {
        console.error('Fork操作失败:', error);
      }
    );

    if (result) {
      // 更新当前版本状态
      setDetailData((prev: any) => {
        if (!prev) return null;

        const currentForkedCount = prev.counter?.forked_count || 0;
        const newForkedCount = isForked
          ? Math.max(0, currentForkedCount - 1) // 取消收藏，计数减1
          : currentForkedCount + 1; // 添加收藏，计数加1
        return {
          ...prev,
          forked: !isForked, // 切换状态
          counter: {
            ...prev.counter,
            forked_count: newForkedCount,
          },
        };
      });

      // 在"我的收藏"界面下取消收藏成功后，显示提示并跳转
      if (isFromMyFork && isForked) {
        toast({
          variant: 'default',
          title: '取消收藏成功',
          className: 'bg-green-500/60 text-white border-green-600',
          duration: 3000,
        });
        // 延迟跳转，让用户看到成功提示
        setTimeout(() => {
          router.push('/community?path=my');
        }, 1500);
      }
    }
  };
  const handleLike = async () => {
    if (!detailData) return;

    try {
      await clientFetch(`/x/v1/bizy_models/versions/${detailData.id}/like`, {
        method: 'POST',
        body: {
          model_version_id: detailData.id,
        },
      });

      // 更新状态
      setDetailData((prev: any) => {
        if (!prev) return null;

        const currentLikedCount = prev.counter?.liked_count || 0;
        const newLikedCount = prev.liked
          ? Math.max(0, currentLikedCount - 1)
          : currentLikedCount + 1;

        return {
          ...prev,
          liked: !prev.liked,
          counter: {
            ...prev.counter,
            liked_count: newLikedCount,
          },
        };
      });
    } catch (error) {
      console.error('Like操作失败:', error);
    }
  };

  // 删除应用
  const handleDeleteApp = async () => {
    if (!detailData) return;

    const res = await vConfirm('确定要删除该应用吗？删除后无法恢复。', {
      confirmText: '删除',
      cancelText: '取消',
    });

    if (!res) return;

    // try {
    await clientFetch(`/x/v1/webapp/${detailData.id}`, {
      method: 'DELETE',
    });

    toast({
      title: '删除成功',
      description: '应用已删除',
      duration: 3000,
      className: 'bg-green-500/60 text-white border-green-600',
    });

    // 删除成功后跳转回"我的"界面
    setTimeout(() => {
      router.push('/community?path=my');
    }, 1500);
    // } catch (error: any) {
    //   console.error('删除应用失败:', error);
    //   toast({
    //     title: '删除失败',
    //     description: error.message || '删除应用时发生错误，请稍后重试',
    //     variant: 'destructive',
    //   });
    // }
  };

  const tagname = (tagId: string) => {
    const tag = dictData?.tags?.find((tag: any) => tag.id === tagId);
    return tag?.label || tagId;
  };
  const getDetail = async () => {
    const taskId = searchParams?.get('taskId');
    let url = `/x/v1/webapp/${id}`;
    if (taskId) {
      url = `/x/v1/webapp/${id}?task_id=${taskId}`;
    }
    const res = await safeApiCall(
      () => clientFetch(url),
      () => {
        setLoading(false);
        return null;
      }
    );
    if (!res) return;
    setDetailData(res.data);
    const input_nodes = res.data.input_nodes
      ? res.data.input_nodes.map((e: any) => ({
          ...e,
          field_value: e.field_value || '',
          field_options: e.field_options || [],
        }))
      : [];
    setInputValues(input_nodes);
    setLoading(false);
  };

  const runTask = (url: string) => {
    const socket = new WebSocketClient(url);
    socket.onMessage = async (message: any) => {
      if (!canParseJson(message.data)) return;
      const data = JSON.parse(message.data);

      // if (previewResult == '') {
      //   setPreviewResult('loading');
      // }
      const state = useTaskStore.getState();
      const stateTaskList = state.tasksList;
      const index = stateTaskList.findIndex((task: any) => task.id === data.progress_info?.task_id);
      console.log(index);
      if (index !== -1) {
        // 正确处理 progress_info 字段
        stateTaskList[index].progress_info = data.progress_info;
        state.setTasksList(stateTaskList);
      }
      // 当 ws 的 type 为 load_start、load_end、prompt_id 时，更新任务的 preparingData
      if (data && ['load_start', 'load_end', 'prompt_id'].includes(data.type)) {
        const taskState = useTaskStore.getState();
        const listCopy = [...taskState.tasksList];
        if (listCopy[0]) {
          listCopy[0] = {
            ...listCopy[0],
            preparingData: data,
          };
          taskState.setTasksList(listCopy);
        }
      }
      if (data.type == 'error' || data.type == 'execution_error') {
        if (data.data.balance_not_enough) {
          setPreviewResult({
            type: 'error',
            message: '您的余额不足，请先充值 BZ 币再继续创作～',
          });
          return;
        }
        setErrorMessage(data.data.error_message || data.data.exception_message);
        // setPreviewResult({
        //   type: 'error',
        //   message: data.data.error_message || data.data.exception_message,
        // });
      }
    };
  };
  const handleEditWebapp = async () => {
    // 先创建新的 draft
    const resDraft = await clientFetch('/x/v1/comfy/draft', {
      method: 'POST',
      body: {
        name: detailData?.name,
        create_mode: 'COMMUNITY',
        bizy_model_version_id: detailData?.id,
        is_update: true,
      },
    });
    if (resDraft.data && resDraft.data.id) {
      window.open(`/pc/comfy-ui?load=local&id=${resDraft.data.id}&webapp_id=${id}`);
    }
  };
  useEffect(() => {
    sessionStorage.setItem('LCLink', uuid25());
    getDetail();
    fetchDictData();
    let socket: any;
    clientFetch('/x/v1/user/metadata').then(metadataResponse => {
      const userId = metadataResponse.data.id;
      socket = new WebSocketClient(
        `/comfy/draft/ws?userId=${userId}&type=WEBAPP&lang=zh&token=${Cookies.get('auth_token')}&client_id=${sessionStorage.getItem('LCLink')}`
      );
      socket.onMessage = async (message: any) => {
        if (!canParseJson(message.data)) return;
        const data = JSON.parse(message.data);
        if (data.clientId != sessionStorage.getItem('LCLink')) return;
        // 处理 progress_state 类型的消息
        if (data.type === 'progress_state' && data.progress_info) {
          const state = useTaskStore.getState();
          const stateTaskList = state.tasksList;
          const index = stateTaskList.findIndex(
            (task: any) => task.id === data.progress_info.task_id
          );
          if (index !== -1) {
            stateTaskList[index].progress_info = data.progress_info;
            state.setTasksList(stateTaskList);
          }
        }

        if (data.status) {
          // 当收到消息且有taskId时，更新对应任务
          if (data.taskId) {
            useTaskStore.getState().updateTaskById(data.taskId);
          }
        }
        if (data.status == 'Preparing') {
          runTask(
            `${data.wsUrl}&token=${Cookies.get('auth_token')}&lang=zh&client_id=${sessionStorage.getItem('LCLink')}`
          );
        }
        if (data.status == 'Running') {
          console.log('Running');
        }
        if (data.status == 'Failed') {
          setPreviewResult({
            type: 'error',
            message: data.message || '运行失败',
          });
        }
        if (data.status == 'Success') {
          const res = await clientFetch(`/w/v1/comfy/task/${data.taskId}/detail`);

          if (res.data && res.data.outputs && res.data.outputs.length > 0) {
            setPreviewResult(res.data.outputs);
          } else {
            setPreviewResult({
              type: 'error',
              message: (
                <div className="text-red-500">
                  <p className="w-full mb-2 font-bold text-center">【没有生成结果】</p>
                  <p className="w-full mb-2 text-sm text-center">
                    本次运行未产生任何生成结果，通常是任务设置或参数错误导致。
                  </p>
                  <p className="w-full mb-2 text-sm text-center">
                    调整参数或关闭「屏蔽Preview节点出图」后再跑一次看看吧！
                  </p>
                </div>
              ),
            });
          }
          setTimeout(() => {
            taskSidebarRef.current?.resetScroll();
          }, 100);
        }
      };
    });

    return () => {
      if (socket && socket.close) {
        socket.close();
      }
    };
  }, [id]);

  const StatItem = ({
    icon,
    className,
    count,
    onClick,
  }: {
    icon: any;
    className?: string;
    count?: number;
    alt: string;
    onClick?: () => void;
  }) => (
    <div
      className={`bg-slate-800 cursor-pointer rounded-full py-1 px-2 flex items-center gap-1 min-w-[40px] ${className}`}
      onClick={onClick}
    >
      {icon}
      <span className="text-xs">{formatCoinAmount(count ?? 0)}</span>
    </div>
  );
  if (loading)
    return (
      <div className="w-full h-screen flex items-center justify-center flex-col">
        <span className="text-white w-full text-center">加载中...</span>
      </div>
    );
  if (!detailData)
    return (
      <div className="w-full h-screen flex items-center justify-center flex-col">
        <span className="text-white w-full text-center">应用不存在</span>
        <Button
          variant="outline"
          onClick={() => router.push('/community?path=app')}
          className="mt-4"
        >
          返回应用列表
        </Button>
      </div>
    );

  const previewCoverUrls = (mediaUrl: string) => {
    return (
      <>
        {mediaUrl &&
          (() => {
            const isVideo = /\.(mp4|webm|ogg|mov|avi|mkv)(\?.*)?$/i.test(mediaUrl);

            return isVideo ? (
              <div className="w-full h-[calc(100vh-300px)] flex items-center justify-center">
                <video
                  src={mediaUrl}
                  className="rounded-lg mx-auto max-h-full max-w-full"
                  controls
                  preload="metadata"
                  poster=""
                />
              </div>
            ) : (
              <div className="w-full h-[calc(100vh-300px)]">
                <img
                  src={mediaUrl}
                  alt={detailData?.name || 'Preview'}
                  className="rounded-lg mx-auto  max-h-full"
                />
              </div>
            );
          })()}
      </>
    );
  };
  return (
    <>
      <HomeHead />
      <div className="w-full h-[calc(100vh-64px)] overflow-hidden box-border p-4 flex gap-6">
        <div
          className={`w-1/4 min-w-[400px] flex flex-col gap-4 h-full ${isFromMy ? 'w-1/2' : ''}`}
        >
          <div className="bg-slate-900 p-4 rounded-md">
            <div className="flex items-center justify-between">
              <p className="text-slate-100 text-lg font-bold">{detailData && detailData.name}</p>
              {detailData.tags && detailData.tags.length > 0 && (
                <span className="bg-rose-600 overflow-hidden rounded-md rounded-bl-none px-1 text-sm">
                  {tagname(detailData.tags[0])}
                </span>
              )}

              {detailData?.source === 'my' && !isFromMyFork && (
                <div className="flex flex-row">
                  <VTooltip content="编辑应用">
                    <Button
                      onClick={handleEditWebapp}
                      className="flex items-center gap-2 justify-center"
                      variant="ghost"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </VTooltip>
                  <VTooltip content="删除应用">
                    <Button
                      onClick={handleDeleteApp}
                      className="flex items-center gap-2 justify-center"
                      variant="ghost"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </VTooltip>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {detailData &&
                detailData.tags &&
                detailData.tags.map((tag: any, index: number) => {
                  if (index == 0) return;
                  return (
                    <span key={index} className="text-sm p-1 px-2 bg-slate-800 rounded-sm">
                      {tagname(tag)}
                    </span>
                  );
                })}
            </div>
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-2">
                <StatItem
                  icon={<Play className="w-3 h-3" />}
                  className="hover:text-[#02F5F6]"
                  count={(detailData && detailData.counter && detailData.counter.used_count) || 0}
                  alt="Play Count"
                />
                <StatItem
                  icon={<Star className="w-3 h-3" />}
                  className={`hover:text-[#FF9175] ${isForked ? 'text-[#FF9175]' : ''}`}
                  count={(detailData && detailData.counter && detailData.counter.forked_count) || 0}
                  onClick={() => handleFork()}
                  alt="Fork Count"
                />
                <StatItem
                  icon={<ThumbsUp className="w-3 h-3" />}
                  className={`hover:text-[#FFE501] ${isLiked ? 'text-[#FFE501]' : ''}`}
                  count={(detailData && detailData.counter && detailData.counter.liked_count) || 0}
                  onClick={handleLike}
                  alt="Like Count"
                />
              </div>
              <div className="flex items-center gap-2">
                <CodeDisplay
                  web_app_id={detailData.id}
                  inputValues={inputValues}
                  className="bg-[#6E29F6] hover:bg-[#6E29F6]/80"
                />
                {(detailData?.source === 'my' || detailData?.source === 'my_fork') &&
                  !detailData?.mcp_id && (
                    <VTooltip content="发布为MCP">
                      <Button
                        onClick={() => {
                          router.push(`/pc/publish/mcp?id=${id}`);
                        }}
                        variant="outline"
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white border-green-600"
                      >
                        <Image src={McpIcon} alt="MCP" className="w-3 h-3 mr-1" />
                        MCP
                      </Button>
                    </VTooltip>
                  )}
                {detailData?.mcp_id && (
                  <VTooltip content="查看MCP">
                    <Button
                      onClick={() => {
                        router.push(`/pc/community/mcp/${detailData.mcp_id}`);
                      }}
                      variant="outline"
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
                    >
                      <Image src={McpIcon} alt="MCP" className="w-3 h-3 mr-1" />
                      MCP
                    </Button>
                  </VTooltip>
                )}
              </div>
            </div>
            <p className="mt-4 text-slate-400 ml-1">
              基础模型: {detailData && detailData.base_model}
            </p>
          </div>

          <div className="bg-slate-900 p-4 rounded-md flex">
            <Image
              className="rounded-full"
              src={
                isFromMyFork
                  ? detailData.original_user_avatar ||
                    'https://storage.bizyair.cn/web/ViKdyI5vrD7XGNCXHuVTW4sPUXNusj3W.webp'
                  : detailData.user_avatar ||
                    'https://storage.bizyair.cn/web/ViKdyI5vrD7XGNCXHuVTW4sPUXNusj3W.webp'
              }
              alt="user avatar"
              width={40}
              height={40}
              unoptimized
            />
            <p className="flex flex-col pl-2.5">
              <span className="text-white">
                {isFromMyFork ? detailData.original_user_name : detailData.user_name}
              </span>
              <span className="text-slate-400 text-xs">
                发布时间: {detailData && detailData.created_at}
              </span>
            </p>
          </div>

          <div className="bg-slate-900 p-4 rounded-md flex flex-col min-h-0 flex-1">
            <div className="flex-1 overflow-y-auto -mr-3 pr-3 scrollbar-custom">
              {inputValues &&
                inputValues.length > 0 &&
                inputValues.map((item: any, index: number) => (
                  <div key={index} className="pb-4">
                    <div className="pb-2 flex items-center gap-2">
                      <p>{item.field_label}</p>
                      {item.field_tooltip && (
                        <VTooltip content={item.field_tooltip}>
                          <Info className="w-4 h-4 text-gray-400 hover:text-gray-300 cursor-help" />
                        </VTooltip>
                      )}
                    </div>
                    <WidgetRenderer
                      widget={{
                        node_id: item.node_id,
                        node_name: item.node_name,
                        node_type: item.node_type,
                        name: item.field_name,
                        type: item.field_type,
                        options: item.field_options,
                        label: item.field_label,
                        value: item.field_value,
                        variable_name: item.variable_name,
                      }}
                      onChange={e => {
                        setInputValues((prev: any) => {
                          const newValues = [...prev];
                          newValues[index] = {
                            ...newValues[index],
                            field_value: e,
                          };
                          return newValues;
                        });
                        // 只通过 onChange 判断上传状态：blob: 代表上传中
                        if (typeof e === 'string' && e.startsWith('blob:')) {
                          setIsAnyUploading(true);
                        } else {
                          // 若不是 blob，扫描是否仍有其他未完成项
                          const hasBlob = (inputValues || []).some((v: any) => {
                            return (
                              typeof v?.field_value === 'string' &&
                              v.field_value.startsWith('blob:')
                            );
                          });
                          setIsAnyUploading(hasBlob);
                        }
                      }}
                      key={index}
                      disabled={false} // 只用于展示，不允许编辑
                      className="w-full"
                    />
                  </div>
                ))}
            </div>

            <div className="flex gap-2 h-10 w-full py-2 flex-shrink-0">
              {detailData.workflow_id && (
                <Button
                  onClick={() => {
                    window.open(`/pc/comfy-ui?load=local&id=${detailData.draft_id}`);
                  }}
                  variant={'outline'}
                  className="hover:bg-slate-800/50 w-24"
                >
                  <Workflow className="w-4 h-4" />
                  工作流
                </Button>
              )}
              {isAnyUploading ? (
                <div className="w-full h-10 flex items-center justify-center rounded-md bg-slate-700/70 text-white opacity-80 cursor-not-allowed">
                  上传中...
                </div>
              ) : (
                <RunWithQueueButton onRun={handleRun} type="WEBAPP" className="flex-1" />
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 relative overflow-y-auto h-full scrollbar-custom">
          {detailData?.intro && (
            <div
              className={`absolute bg-slate-900 p-4 h-40 rounded-md max-w-[100%] w-full mx-auto transition-all duration-300 z-10 ${
                bigMarkdownHeight ? 'h-[80%]' : 'h-40'
              }`}
            >
              <p className="mb-2 text-lg font-bold">使用指南</p>
              <div
                ref={introRef}
                className={`h-[calc(100%-40px)] scrollbar-custom -mr-4 pr-4 ${
                  bigMarkdownHeight ? 'overflow-y-auto' : 'overflow-hidden'
                }`}
              >
                {/* <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {detailData.intro}
                </ReactMarkdown> */}
                <MarkdownEditor
                  previewMode={true}
                  value={detailData.intro}
                  onChange={() => {}}
                  className="h-full w-full bg-transparent"
                />
              </div>
              {introHeight > 100 && (
                <VTooltip content={`${bigMarkdownHeight ? '收起' : '展开'}`}>
                  <ChevronsRight
                    className={`absolute bottom-2 right-2 bg-slate-900 hover:bg-slate-900 w-6 h-6 cursor-pointer ${bigMarkdownHeight ? '-rotate-90' : 'rotate-90'}`}
                    onClick={() => {
                      if (bigMarkdownHeight) {
                        setBigMarkdownHeight(false);
                        introRef.current?.scroll(0, 0);
                      } else {
                        setBigMarkdownHeight(true);
                      }
                    }}
                  />
                </VTooltip>
              )}
            </div>
          )}
          {previewResult === '' && detailData?.cover_urls?.[0] && (
            <div className="md:w-[95%] mx-auto mt-40 pt-6">
              <Carousel className="w-full">
                <CarouselContent>
                  <CarouselItem>{previewCoverUrls(detailData.cover_urls[0])}</CarouselItem>
                </CarouselContent>
              </Carousel>
            </div>
          )}
          {previewResult === 'loading' && (
            <div className="md:w-[95%] mx-auto mt-40 pt-6 min-h-[400px] relative">
              {/* <p className="text-slate-300 text-center">正在生成图片...</p> */}
              <video
                src="/createImageLoading.mp4"
                className=" animate-pulse absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] "
                autoPlay
                loop
                muted
                preload="metadata"
              />
            </div>
          )}
          {previewResult && previewResult.type == 'error' && (
            <div className="md:w-[95%] mx-auto mt-40 pt-6 ">
              <div className="text-red-500 w-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                {previewResult.message}
                {errorMessage && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowErrorDialog(true);
                    }}
                    className="mx-auto mt-4 cursor-pointer flex items-center justify-center h-12"
                  >
                    <CircleAlert className="w-6 h-6 " />
                  </Button>
                )}
              </div>
            </div>
          )}
          {Array.isArray(previewResult) && previewResult.length > 0 && (
            <div className="md:w-[95%] mx-auto pt-48 pb-6 box-border ">
              <div className="relative">
                <Carousel onSlideChange={setCurrentImageIndex}>
                  <CarouselContent>
                    {previewResult.map(
                      (item: any, index: number) =>
                        item.object_url && (
                          <CarouselItem key={index}>
                            {previewCoverUrls(item.object_url)}
                          </CarouselItem>
                        )
                    )}
                  </CarouselContent>
                  {previewResult.length > 1 && (
                    <>
                      <CarouselPrevious className="-left-4" />
                      <CarouselNext className="-right-4" />
                      <div className="absolute left-1/2 top-[calc(100vh-300px)] -mt-10 -translate-x-1/2 -translate-y-1/2 text-white text-sm bg-black/70 px-4 py-2 rounded-md">
                        {currentImageIndex + 1} / {previewResult.length}
                      </div>
                    </>
                  )}
                </Carousel>
              </div>
            </div>
          )}
        </div>
        <TaskSidebar
          showRightSidebar={showRightSidebar}
          setShowRightSidebar={setShowRightSidebar}
          type="WEBAPP"
          ref={taskSidebarRef}
        />
      </div>
      <Dialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <DialogContent className="max-w-[80vw] max-h-[90vh] bg-black">
          <DialogTitle>错误信息</DialogTitle>
          <pre className="bg-slate-900 p-4 rounded-md text-red-500 whitespace-pre-wrap break-all h-[calc(90vh-100px)] overflow-y-auto scrollbar-custom">
            {errorMessage}
          </pre>
        </DialogContent>
      </Dialog>
    </>
  );
}
