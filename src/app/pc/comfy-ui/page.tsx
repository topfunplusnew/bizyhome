'use client';
import { useRef, useEffect, useState } from 'react';
import Image from 'next/image';
import Cookies from 'js-cookie';
import { clientFetch } from '@/utils/clientFetch';
import { useSearchParams } from 'next/navigation';
import { useTaskStore } from '@/store/taskStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';
import { downloadJson } from '@/utils/downloadJson';
import HomeHead from '@/components/pc/models/homeHead';
import editTwotone from '@/assets/images/line-md--edit-twotone.svg';
import tdesignEnter from '@/assets/images/tdesign--enter.svg';
import downloadCloud from '@/assets/images/download-cloud.svg';
import uploadCloud from '@/assets/images/upload-cloud.svg';
import reloadIcon from '@/assets/images/full-screen.svg';
import convertToBizyAirIcon from '@/assets/images/bizyair-node.svg';
import aiChatIcon from '@/assets/images/ai-chat.svg';
import feedbackIcon from '@/assets/images/feedbackIcon.svg';
import qqIcon from '@/assets/images/QQ.svg';
import qqCode from '@/assets/images/qq-code.jpg';
import deleteIcon from '@/assets/images/material-symbols--delete-outline-rounded.svg';
import chevronLeft from '@/assets/images/chevron-left.svg';
import communityIcon from '@/assets/images/community.svg';
import VTooltip from '@/components/pc/models/vTooltip';

import { useToast } from '@/components/ui/use-toast';
import TaskSidebar, { TaskSidebarRef } from '@/components/pc/models/TaskSidebar';
import { WebSocketClient } from '@/utils/socket';

import { LoaderCircle, Plus } from 'lucide-react';
import { calculateHash } from '@/components/common/upload/computeHash';
import { vConfirm } from '@/components/vConfirm';
import { useUserStore } from '@/store/userStore';
import { useQueueStore } from '@/store/queueStore';
import { isLoginPermit, isWorkflowValid, uuid25 } from '@/utils/utils';
import ExportDialog, { ExportDialogRef } from '@/components/pc/models/ExportDialog';
import PublishWorkflowDialog from '@/components/pc/models/PublishWorkflowDialog';
import PublishChoiceDialog from '@/components/pc/models/PublishChoiceDialog';

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { saveWorkflowAndGetOssInfo } from '@/utils/workflow';
import RunWithQueueButton from '@/components/pc/models/RunWithQueueButton';
import { possibleWidgetNames } from '@/utils/maps';
import { showToast } from '@/utils/toast';
import { triggerErrorTour } from '@/hooks/useErrorToor';

export default function ComfyUiPage() {
  const ref = useRef<HTMLIFrameElement>(null);
  const taskSidebarRef = useRef<TaskSidebarRef>(null);
  const exportDialogRef = useRef<ExportDialogRef>(null);
  const [iframeSrc, setIframeSrc] = useState('');
  const searchParams = useSearchParams();
  const modelId = searchParams?.get('modelId');
  const editType = searchParams?.get('editType');
  const [showEditWorkflowDialog, setShowEditWorkflowDialog] = useState(editType === 'workflow');
  const iframeReady = useRef(false);
  const iframeLoaded = useRef(false);
  const [pendingWorkflow, setPendingWorkflow] = useState<any>(null);
  const [isEditName, setIsEditName] = useState(false);

  const router = useRouter();
  const { toast } = useToast();
  const workflowId = searchParams?.get('id');
  const webappId = searchParams?.get('webapp_id');
  const [showRightSidebar, setShowRightSidebar] = useState(true);
  const [iframeLoadedOver, setIframeLoadedOver] = useState(false);
  const { fetchUserMetadata } = useUserStore();
  const { getValidBackendId } = useQueueStore();
  // 添加发布选择对话框状态
  const [showPublishChoiceDialog, setShowPublishChoiceDialog] = useState(false);
  // 添加 ExportDialog 相关状态
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [isExportMode, setIsExportMode] = useState(false);
  // 添加应用信息状态
  const [appInfo, setAppInfo] = useState<any>(null);
  const [runChecksum, setRunChecksum] = useState<string>('');
  // 添加 popoverOpen 状态变量
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [convertPopoverOpen, setConvertPopoverOpen] = useState(false);
  const [qqPopoverOpen, setQqPopoverOpen] = useState(false);
  // 发布相关弹窗状态
  const [showPublishWorkflowDialog, setShowPublishWorkflowDialog] = useState(false);
  const [publishWorkflowDetail, setPublishWorkflowDetail] = useState<any>(null);
  const [isFrozen, setIsFrozen] = useState(false);
  // 判断编辑状态
  const isEditAppMode = !!webappId; // 编辑应用状态
  const isEditWorkflowMode = editType === 'workflow'; // 编辑工作流状态

  // 从 taskStore 获取 postMessage 相关方法和工作流名称状态
  const {
    setIframeRef,
    postMessage,
    postMessageSafely,
    loadWorkflow,
    saveWorkflow,
    clearCanvas,
    runWorkflow,
    saveApiJson,
    fitView,
    clickAssistant,
    clickCommunity,
    getWorkflow,
    workflowJsonName,
    setWorkflowJsonName,
  } = useTaskStore();
  // 设置 iframe ref 到 store
  useEffect(() => {
    setIframeRef(ref);
  }, [setIframeRef]);

  // 添加监听来自iframe的消息
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // 检查消息是否来自正确的 iframe
      if (event.source !== ref.current?.contentWindow) {
        return;
      }
      if (event.data && event.data.type === 'collapseParamSelector') {
        exportDialogRef.current?.collapseParamSelector();
      }
      if (event.data.type === 'iframeReady') {
        handleIframeLoad();
        // 查看tasklist是否有正在运行的任务，如果有，则自动运行
        const state = useTaskStore.getState();
        const stateTaskList = state.tasksList;
        const tasksWithWsUrl = stateTaskList.filter((item: any) => item.ws_url || item.wsUrl);
        for (const task of tasksWithWsUrl) {
          const wsUrl = task.ws_url || task.wsUrl;
          postMessage('customSocket', {
            url: `${wsUrl}&token=${Cookies.get('auth_token')}&lang=zh`,
          });
        }
      }
      // 收到消息时，标记iframe已准备好接收消息
      if (!iframeReady.current) {
        iframeReady.current = true;

        // 延迟一点时间确保 iframe 完全准备好
        setTimeout(() => {
          postMessage('setCookie', {
            name: 'bizy_token',
            value: Cookies.get('auth_token'),
            days: 30,
          });
          if (Cookies.get('auth_token')) {
            Cookies.set('bizy_token', Cookies.get('auth_token') as string, {
              expires: 30,
              domain: '.bizyair.cn',
            });
          }
          fetchUserMetadata().then(e => {
            postMessage('setCookie', {
              name: 'user_id',
              value: e?.id,
              days: 30,
            });
            if (e?.online_tester) {
              postMessage('setCookie', {
                name: 'abtest',
                value: 'bza-849c108f-3d91-4600-ae04-65e6d0bc1345',
                days: 1,
                domain: '.bizyair.cn',
              });
            } else {
              postMessage('removeCookie', {
                name: 'abtest',
                domain: '.bizyair.cn',
              });
            }
          });
        }, 100);
      }

      // 监听发布模式状态变化
      if (event.data && event.data.type === 'EXPORT_MODE_CHANGED') {
        setIsExportMode(event.data.enabled);
      }

      // 处理iframe返回的结果
      if (event.data && event.data.type === 'functionResult') {
        if (event.data.method === 'saveWorkflow') {
          downloadJson(event.data.result);
        }
        if (event.data.method === 'saveApiJson') {
          downloadJson(event.data.result);
        }
        if (event.data.method === 'getWorkflow') {
          saveWorkflowAndGetOssInfo(event.data.result, workflowId || '').then(async ({}) => {});
        }
        if (event.data.method === 'runWorkflow') {
          const prompt = event.data.result.prompt;
          if (prompt && prompt.error) {
            return;
          }
          saveWorkflowAndGetOssInfo(event.data.result.workflow, workflowId || '').then(
            async ({ checksum }) => {
              const jsonWorkflow = event.data.result.jsonWorkflow;
              // 自动上传最新workflow，不区分编辑/发布
              if (showEditWorkflowDialog || showPublishWorkflowDialog) {
                setPublishWorkflowDetail((prev: any) => ({
                  ...prev,
                  latestWorkflow: event.data.result.workflow,
                  latestWorkflowJson: event.data.result.jsonWorkflow,
                  workflowUpdated: true,
                }));
              }
              const suppress_preview_output =
                localStorage.getItem('suppress_preview_output') === 'true' ||
                !localStorage.getItem('suppress_preview_output');
              const filter_process_transform = Object.entries(jsonWorkflow).filter(
                ([key, item]: [string, any]) =>
                  item.inputs &&
                  item.inputs.model_version_id !== undefined &&
                  key &&
                  !item.class_type?.toLowerCase().includes('bizyair')
              );
              const process_transform: any[] = [];
              const possibleWidgetNamesVal = await possibleWidgetNames();
              filter_process_transform.forEach(([, item]: [string, any]) => {
                // 添加保险措施：检查 item.inputs 是否存在
                if (!item.inputs) {
                  return;
                }
                const otherFieldKeys = Object.keys(item.inputs).filter(inputKey => {
                  return possibleWidgetNamesVal.includes(inputKey);
                });
                const otherFieldVals = Object.keys(item.inputs).filter(
                  inputVal => inputVal.search('model_version_id') !== -1
                );
                otherFieldKeys.forEach((ele, index) => {
                  const key = otherFieldVals[index];
                  const field_value = item.inputs[key];
                  if (field_value) {
                    process_transform.push({
                      node_id: item._meta.id,
                      field_name: ele,
                      node_type: item._meta.class_type,
                      class_type: item.class_type,
                      field_value,
                    });
                  }
                });
              });
              const nodeId: any[] = [];

              let errorMessage = '';
              const inputs = filter_process_transform.map((item: any) => {
                // 添加保险措施：检查 item[1] 和 item[1].inputs 是否存在
                if (!item || !item[1] || !item[1].inputs) {
                  console.warn('Invalid item in filter_process_transform:', item);
                  return {
                    node_id: item?.[0] || '',
                    class_type: item?.[1]?.class_type || '',
                    field_name: '',
                  };
                }

                // 获取可能的字段名
                const otherFieldKeys = Object.keys(item[1].inputs).filter(inputKey =>
                  possibleWidgetNamesVal.includes(inputKey)
                );
                const otherFieldVals = Object.keys(item[1].inputs).filter(
                  inputVal => inputVal.search('model_version_id') !== -1
                );

                // 构建字段名映射
                const fieldNameMap: { [key: string]: string } = {};
                otherFieldKeys.forEach((ele, index) => {
                  const key = otherFieldVals[index];
                  if (key) {
                    fieldNameMap[key] = ele;
                  }
                });

                // 获取对应的field_name
                const modelVersionKey = otherFieldVals.find(
                  key => key.search('model_version_id') !== -1
                );
                const field_name = modelVersionKey ? fieldNameMap[modelVersionKey] : '';

                return {
                  ...item[1].inputs,
                  node_id: item[0],
                  class_type: item[1].class_type,
                  field_name,
                };
              });

              // 获取配置数据
              const configData = (possibleWidgetNamesVal as any).original();
              const weightLoadNodes = configData?.weight_load_nodes || {};

              // 验证必填字段
              const requiredValidationErrors: any[] = [];

              inputs.forEach((item: any) => {
                // 添加保险措施：检查 item 是否存在
                if (!item || !item.class_type) {
                  return;
                }
                const nodeClassType = item.class_type;
                const nodeConfig = weightLoadNodes[nodeClassType];

                // 添加更严格的检查
                if (nodeConfig && nodeConfig.inputs && typeof nodeConfig.inputs === 'object') {
                  // 检查每个必填字段
                  Object.entries(nodeConfig.inputs).forEach(
                    ([fieldName, fieldConfig]: [string, any]) => {
                      if (fieldConfig.required === true || fieldConfig.required === 'true') {
                        // 检查对应的输入值是否为空
                        const inputValue = item[fieldName];
                        if (
                          !inputValue ||
                          inputValue === '' ||
                          inputValue === null ||
                          inputValue === undefined
                        ) {
                          requiredValidationErrors.push({
                            node_id: item.node_id,
                            class_type: nodeClassType,
                            field_name: fieldName,
                            field_config: fieldConfig,
                          });
                        }
                      }
                    }
                  );
                }
              });

              // 原有的 model_version_id 验证
              const anIllegalList = inputs.filter((item: any) => item.model_version_id === '');
              anIllegalList.forEach((item: any) => {
                nodeId.push(item.node_id);
                errorMessage += `${item.class_type}
              - Custom validation failed for node: - Invalid file: ${item.field_name}
              `;
              });

              // 添加必填字段验证错误
              if (requiredValidationErrors.length > 0) {
                requiredValidationErrors.forEach((error: any) => {
                  nodeId.push(error.node_id);
                  errorMessage += `${error.class_type}
              - Required field validation failed: ${error.field_name} is required but empty
              `;
                });
              }

              if (nodeId.length > 0) {
                postMessage('clearAllCustomStyles', {});

                postMessage('openCustomError', {
                  nodeId,
                  nodeType: 'Prompt outputs failed validation',
                  errorMessage,
                });
                exportDialogRef.current?.collapseParamSelector();
                return;
              }
              // 处理 jsonWorkflow：移除 LoadImage 节点中 image 字段的 'clipspace/' 前缀
              const processedJsonWorkflow = { ...jsonWorkflow };
              Object.keys(processedJsonWorkflow).forEach(key => {
                const node = processedJsonWorkflow[key];
                if (node.class_type === 'LoadImage' && node.inputs?.image) {
                  processedJsonWorkflow[key] = {
                    ...node,
                    inputs: {
                      ...node.inputs,
                      image: node.inputs.image.replace('clipspace/', ''),
                    },
                  };
                }
              });
              await clientFetch('/w/v1/comfy/task/create', {
                method: 'POST',
                body: {
                  client_id: sessionStorage.getItem('LCLink') as string,
                  draft_id: Number(workflowId),
                  prompt_content: processedJsonWorkflow,
                  process_transform,
                  suppress_preview_output,
                  checksum,
                  backend_id: await getValidBackendId('ONLINE_COMFYUI'),
                },
              });
              // 更新编辑工作流组件的状态，将最新的工作流内容传递给组件
              if (isEditWorkflowMode && showEditWorkflowDialog) {
                setPublishWorkflowDetail((prev: any) => ({
                  ...prev,
                  latestWorkflow: event.data.result.workflow,
                  latestWorkflowJson: event.data.result.jsonWorkflow,
                  workflowUpdated: true,
                }));
              }
              setShowRightSidebar(true);
              // 重置任务列表滚动位置到顶部
              setTimeout(() => {
                taskSidebarRef.current?.resetScroll();
              }, 100);
            }
          );
        }
        if (event.data.method === 'progress_info_change') {
          const state = useTaskStore.getState();
          const stateTaskList = state.tasksList;
          const index = stateTaskList.findIndex(
            (task: any) => task.id && event.data.result && task.id === event.data.result.task_id
          );
          if (index !== -1) {
            stateTaskList[index].progress_info = event.data.result;
            state.setTasksList(stateTaskList);
          }
        }
        if (event.data.method === 'toPublish') {
          clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`).then(async res => {
            if (!res.data.run_succeed_at) {
              toast({
                title: '工作流没有运行过，请先运行工作流。',
                className: 'bg-red-500/60 text-white border-red-600',
                duration: 3000,
              });
              return;
            }
            const runSucceedAt = new Date(res.data.run_succeed_at);
            const saveAt = new Date(res.data.save_at);
            if (runSucceedAt < saveAt) {
              const resConfirm = await vConfirm(
                '您在上次成功运行后修改了工作流。建议重新运行测试后再发布以确保稳定性。仍要发布当前版本？',
                {
                  confirmText: '确认',
                  cancelText: '再想想',
                }
              );
              if (resConfirm) {
                // 修改：不直接跳转，而是打开选择对话框
                setShowPublishChoiceDialog(true);
              }
              return;
            }

            const hashObj = await calculateHash(
              new File([JSON.stringify(event.data.result)], 'workflow.json', {
                type: 'application/json',
              })
            );
            if (hashObj.sha256sum != res.data.checksum) {
              const isConfirm = await vConfirm('工作流未保存，是否保存？', {
                confirmText: '保存工作流并发布',
                cancelText: '再想想',
              });
              if (isConfirm) {
                await saveWorkflowAndGetOssInfo(event.data.result, workflowId || '');
                // 修改：不直接跳转，而是打开选择对话框
                setShowPublishChoiceDialog(true);
              }
            } else {
              // 修改：不直接跳转，而是打开选择对话框
              setShowPublishChoiceDialog(true);
            }
          });
        }
        if (event.data.method === 'graphToPrompt') {
          const workflow = event.data.result.workflow;
          if (!workflow) {
            toast({
              title: '转换失败',
              description: '工作流数据无效',
              className: 'bg-red-500/60 text-white border-red-600',
              duration: 3000,
            });
            return;
          }
          // 从params中提取来源信息
          const fromSource = event.data.params?.from || 'unknown';
          const isBizyAirParam = event.data.params?.isBizyAir;
          // 判断是否需要执行BizyAir节点转换
          const shouldConvert =
            fromSource === 'convertButton' ||
            (fromSource === 'unknown' && !isExportMode && !showExportDialog);
          if (shouldConvert) {
            const json = JSON.stringify(workflow, null, 2);
            clientFetch(`/special/comfy/node_converter?isBizyAir=${isBizyAirParam}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Iframe-Src': iframeSrc,
              },
              body: json,
            }).then(response => {
              if (response && response.data) {
                showToast({
                  title: '转换成功',
                  description: isBizyAirParam
                    ? '已成功转换为BizyAir节点'
                    : '已成功转换为ComfyUI节点',
                  className: 'bg-green-500/60 text-white border-green-600',
                  duration: 1000,
                });
                postMessage('loadGraphData', {
                  json: response.data,
                  clear: true,
                  center: false,
                  workflow_name: 'convert_test',
                });
              }
            });
          }
        }
        if (event.data.method === 'loadWorkflow') {
          if (webappId) {
            clientFetch(`/x/v1/webapp/${webappId}?source=my`).then(res => {
              if (res.data) {
                setAppInfo(res.data);
              }
            });
          }
          setTimeout(() => {
            setIframeLoadedOver(true); // 临时解决一下
          }, 2000);
          postMessage('getWorkflowNotSave', {});
        }
        // 处理hookLoadImage完成的消息
        if (event.data.method === 'hookLoadImageCompleted') {
          // 重新获取工作流并更新runChecksum
          const handleWorkflowUpdate = (event: MessageEvent) => {
            if (
              event.data &&
              event.data.type === 'functionResult' &&
              event.data.method === 'getWorkflowNotSave'
            ) {
              window.removeEventListener('message', handleWorkflowUpdate);
              const workflow = event.data.result;
              calculateHash(
                new File([JSON.stringify(workflow)], 'workflow.json', {
                  type: 'application/json',
                })
              ).then(hashObj => {
                setRunChecksum(hashObj.sha256sum);
              });
            }
          };
          window.addEventListener('message', handleWorkflowUpdate);
          postMessage('getWorkflowNotSave', {});
          // 设置超时，避免无限等待
          setTimeout(() => {
            window.removeEventListener('message', handleWorkflowUpdate);
          }, 3000);
        }
        if (event.data.method === 'preparingStatus') {
          const state = useTaskStore.getState();
          const stateTaskList = [...state.tasksList]; // 创建新数组以触发更新

          // 优先使用 task_id 查找任务，如果没有则更新最新的 Preparing 状态任务
          let targetIndex = -1;
          if (event.data.result?.task_id) {
            // 如果消息中包含 task_id，根据 task_id 查找
            targetIndex = stateTaskList.findIndex(
              (task: any) => task.id === event.data.result.task_id
            );
          } else {
            targetIndex = stateTaskList.findIndex((task: any) => task.status === 'Preparing');
          }

          if (targetIndex !== -1) {
            stateTaskList[targetIndex] = {
              ...stateTaskList[targetIndex],
              preparingData: event.data.result,
            };
            // 使用 setTasksList 方法更新状态
            state.setTasksList(stateTaskList);
          } else {
            console.warn('⚠️ [ComfyUI] 未找到对应的任务进行更新');
          }
        }
        if (event.data.method === 'balanceNotEnough') {
          toast({
            description: '您的余额不足，请先充值 BZ 币再继续创作～',
            className: 'bg-red-500/60 text-white border-red-600',
            duration: 1500,
          });
          // 通知用户信息组件打开充值弹窗
        }
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  // 当iframe加载完成且准备好接收消息时，处理待加载的工作流
  useEffect(() => {
    if (iframeReady.current && iframeLoaded.current && pendingWorkflow) {
      loadWorkflow(pendingWorkflow);
      setPendingWorkflow(null);
    }
  });

  // 新增：在编辑模式进入页面时获取 checksum
  useEffect(() => {
    if (isEditAppMode && iframeReady.current) {
      const handleMessage = (event: MessageEvent) => {
        if (
          event.data &&
          event.data.type === 'functionResult' &&
          event.data.method === 'getWorkflowNotSave'
        ) {
          window.removeEventListener('message', handleMessage);
          const workflow = event.data.result;
          calculateHash(
            new File([JSON.stringify(workflow)], 'workflow.json', {
              type: 'application/json',
            })
          ).then(hashObj => {
            setRunChecksum(hashObj.sha256sum);
          });
        }
      };
      window.addEventListener('message', handleMessage);
      return () => {
        window.removeEventListener('message', handleMessage);
      };
    }
  }, [isEditAppMode, webappId]);

  useEffect(() => {
    sessionStorage.setItem('LCLink', uuid25());
    setIframeSrc(
      `${process.env.NEXT_PUBLIC_COMFY_URL}?t=${new Date().getTime() / 3600 / 24 / 1000}`
    );
    let socket: any;
    clientFetch('/x/v1/user/metadata').then(metadataResponse => {
      const userId = metadataResponse?.data?.id;
      socket = new WebSocketClient(
        `/comfy/draft/ws?userId=${userId}&type=ONLINE_COMFYUI&lang=zh&token=${Cookies.get('auth_token')}`
      );
      socket.onMessage = async (message: any) => {
        const data = JSON.parse(message.data);
        if (data.status) {
          // 当收到消息且有taskId时，更新对应任务
          if (data.taskId) {
            useTaskStore.getState().updateTaskById(data.taskId);
          }
        }
        if (data.status == 'Preparing') {
          if (data.clientId == sessionStorage.getItem('LCLink')) {
            postMessage('customSocket', {
              url: `${data.wsUrl}&token=${Cookies.get('auth_token')}&lang=zh`,
            });
          }
        }
        if (data.status == 'Failed') {
          // 这里给store添加一个toor的状态 来控制任务列表的聚焦
          triggerErrorTour();
          if (data.balanceNotEnough) {
            toast({
              description: data.message,
              className: 'bg-red-500/60 text-white border-red-600',
              duration: 3000,
            });
          }
          exportDialogRef.current?.collapseParamSelector();
        }
        if (data.status == 'Success') {
          // 新增：运行成功后，获取工作流并计算新的 checksum
          if (isEditAppMode && webappId) {
            // 发送消息获取工作流数据
            const handleMessage = (event: MessageEvent) => {
              if (
                event.data &&
                event.data.type === 'functionResult' &&
                event.data.method === 'getWorkflowNotSave'
              ) {
                window.removeEventListener('message', handleMessage);
                const workflow = event.data.result;

                calculateHash(
                  new File([JSON.stringify(workflow)], 'workflow.json', {
                    type: 'application/json',
                  })
                ).then(hashObj => {
                  setRunChecksum(hashObj.sha256sum);
                });
              }
            };
            window.addEventListener('message', handleMessage);
            postMessage('getWorkflowNotSave', {});
            // 设置超时，避免无限等待
            setTimeout(() => {
              window.removeEventListener('message', handleMessage);
            }, 5000);
          }
        }
      };
    });
    setTimeout(() => {
      setIframeLoadedOver(true);
    }, 30000);
    return () => {
      if (socket && socket.close) {
        socket.close();
      }
      // 组件卸载时安全地清空画布
      postMessageSafely('clearCanvas', {}, false);
    };
  }, []);

  const callCustomSocket = () => {
    runWorkflow();
  };

  const convertToBizyAir = async (isBizyAir: boolean = true) => {
    postMessage('graphToPrompt', { from: 'convertButton', isBizyAir });
  };

  const handleSetWorkflowName = async (value: string) => {
    if (value.length > 0) {
      setWorkflowJsonName(value);
    } else {
      setWorkflowJsonName('未命名工作流');
    }

    await clientFetch(`/x/v1/comfy/draft/${workflowId}/rename`, {
      method: 'PUT',
      body: {
        name: value,
      },
    });
  };

  const uploadWorkflow = async () => {
    const res = await vConfirm('该操作会清空现在的画布，确定上传吗？', {
      cancelText: '再想想',
    });
    if (!res) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      if (e.target?.files?.[0]) {
        const file = e.target.files[0];
        if (file.size > 10 * 1024 * 1024) {
          toast({
            title: '文件大小超过10MB',
            description: '请检查文件大小',
            className: 'bg-red-500/60 text-white border-red-600',
            duration: 3000,
          });
          return;
        }
        const reader = new FileReader();
        reader.onload = e => {
          if (isWorkflowValid(e.target?.result as string)) {
            const json = JSON.parse(e.target?.result as string);
            loadWorkflow(json);
          } else {
            toast({
              title: '工作流格式错误',
              description: '请检查工作流格式',
              className: 'bg-red-500/60 text-white border-red-600',
              duration: 3000,
            });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };
  const saveWorkflowWithoutToast = async () => {
    getWorkflow();
    toast({
      title: '保存成功',
      className: 'bg-green-500/60 text-white border-green-600',
      duration: 3000,
    });
  };

  const toBack = () => {
    // 检查是否有浏览历史记录
    const hasHistory = window.history.length > 1;

    // 检查来源页面是否为同域
    const referrer = document.referrer;
    const currentOrigin = window.location.origin;
    const isSameOrigin = referrer && new URL(referrer).origin === currentOrigin;

    // 如果有历史记录且是同域，则返回上一页；否则跳转到 workbench
    if (hasHistory && isSameOrigin) {
      router.back();
    } else {
      router.push('/workbench');
    }
  };
  // iframe加载完成时的处理函数
  const handleIframeLoad = async () => {
    if (!iframeLoaded.current) {
      iframeLoaded.current = true;
      // 等待iframe内部环境准备好
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (searchParams) {
        const loadParam = searchParams.get('load');
        const idParam = searchParams.get('id');

        postMessage('clearCanvas', {});
        // 检查是否需要加载本地工作流
        if (loadParam && idParam) {
          try {
            const res = await clientFetch(`/x/v1/comfy/draft/${idParam}/detail`);
            sessionStorage.setItem('workflowHash', res.data.checksum);
            setWorkflowJsonName(res.data.name);

            const resJson = await fetch(res.data.content_url);
            const workflowJsonData = await resJson.json();

            if (workflowJsonData) {
              // 等待iframe准备好再发送消息
              const waitForIframeReady = async () => {
                if (iframeReady.current) {
                  loadWorkflow(workflowJsonData);
                } else {
                  await postMessageSafely('clearCanvas', {}, true);
                  setPendingWorkflow(workflowJsonData);
                }
              };

              // 给iframe一点时间来初始化消息监听器
              setTimeout(waitForIframeReady, 200);
            } else {
              toast({
                title: '工作流加载失败',
                description: '请稍后再试',
                className: 'bg-red-500/60 text-white border-red-600',
                duration: 3000,
              });
              setTimeout(() => {
                postMessage('clearCanvas', {});
              }, 300);
            }
          } catch (error) {
            console.error('[handleIframeLoad] 处理工作流时发生错误:', error);
            if (
              error instanceof Error &&
              (error.message.includes('30037') || error.message.includes('画布不存在'))
            ) {
              router.push('/not-found?from=comfy');
              return;
            }

            postMessage('clearCanvas', {});
          }
          return;
        }
      }
    }
  };

  // 处理 ExportDialog 的打开/关闭
  const handleOpenExportDialog = () => {
    setShowExportDialog(true);
  };

  const handleCloseExportDialog = () => {
    // 确保关闭导出模式，恢复节点颜色状态
    postMessage('toggleExportMode', { enable: false });
    setShowExportDialog(false);
  };

  // 添加消息监听，处理打开 ExportDialog 的消息
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'openExportDialog') {
        handleOpenExportDialog();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  // 发布弹窗相关逻辑
  const handlePublishBtnClick = () => {
    isLoginPermit(() => {
      setShowPublishChoiceDialog(true);
      setIsFrozen(true);
    });
  };
  // 用户选择发布工作流
  const handlePublishWorkflowSelect = async () => {
    setShowPublishChoiceDialog(false);
    const res = await clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`);
    setPublishWorkflowDetail(res.data);
    setShowPublishWorkflowDialog(true);
  };
  // 用户选择发布AI应用
  const handlePublishAIAppSelect = async () => {
    setShowPublishChoiceDialog(false);
    setShowExportDialog(true);
  };
  // 关闭选择弹窗时解冻
  const handleClosePublishChoiceDialog = () => {
    setShowPublishChoiceDialog(false);
    setIsFrozen(false);
  };
  // 关闭发布工作流弹窗时解冻
  const handleClosePublishWorkflowDialog = () => {
    setShowPublishWorkflowDialog(false);
    setIsFrozen(false);
  };
  // 发布工作流成功后解冻
  const handlePublishWorkflowSuccess = () => {
    setIsFrozen(false);
    setShowPublishWorkflowDialog(false);
    refreshPublishWorkflowDetail();
  };
  // 运行后刷新detail
  const refreshPublishWorkflowDetail = async () => {
    const res = await clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`);
    setPublishWorkflowDetail(res.data);
  };

  return (
    <div className="w-screen h-screen flex flex-col">
      {!iframeLoadedOver && (
        <div className="w-screen h-screen flex justify-center items-center fixed top-0 left-0 z-[100] bg-black">
          <LoaderCircle className="w-20 h-20 animate-spin stroke-white/40 stroke-1" />
        </div>
      )}
      <div className="w-screen h-14 flex justify-between items-center pl-1 pr-6 box-border bg-slate-950 border-b border-slate-800">
        <div className="flex gap-2 items-center">
          <Button
            className="w-10 h-10 p-0 bg-slate-900 hover:bg-slate-950 text-white"
            variant="outline"
            onClick={() => toBack()}
          >
            <Image src={chevronLeft} alt="user" className="w-4 h-4 cursor-pointer" />
          </Button>
          <div className="w-56">
            {isEditName ? (
              <span className="relative w-full h-6 flex items-center gap-1">
                <Input
                  value={workflowJsonName || ''}
                  onChange={e => setWorkflowJsonName(e.target.value)}
                  type="text"
                  className="h-6 "
                  placeholder="请输入工作流名称"
                />
                <Image
                  src={tdesignEnter}
                  onClick={() => {
                    const name = workflowJsonName?.trim() || '';
                    if (name.length === 0) {
                      handleSetWorkflowName('未命名工作流');
                    } else {
                      handleSetWorkflowName(name);
                    }
                    setIsEditName(false);
                  }}
                  alt="save"
                  className="w-4 h-4 cursor-pointer"
                />
              </span>
            ) : (
              <span className="flex gap-2 items-center pl-2 w-full overflow-hidden text-ellipsis whitespace-nowrap">
                <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap">
                  {workflowJsonName || '未命名工作流'}
                </span>
                {!isEditWorkflowMode && (
                  <Image
                    src={editTwotone}
                    onClick={() => setIsEditName(true)}
                    alt="edit"
                    className="w-4 h-4 cursor-pointer"
                  />
                )}
              </span>
            )}
            <Button
              className="text-white w-12 h-6"
              variant={'secondary'}
              onClick={() => saveWorkflowWithoutToast()}
              disabled={isEditAppMode}
            >
              保存
            </Button>
          </div>
        </div>
        <div className="flex items-center">
          <VTooltip content={isExportMode ? '发布模式下不可用' : '上传'}>
            <Button
              onClick={() => uploadWorkflow()}
              className={`cursor-pointer rounded-full h-8 ${
                isExportMode
                  ? 'bg-slate-950/50 cursor-not-allowed'
                  : 'bg-slate-950 hover:bg-slate-800'
              }`}
              disabled={isExportMode}
            >
              <Image
                src={uploadCloud}
                alt="user"
                className={`w-4 h-4 ${isExportMode ? 'opacity-50' : ''}`}
              />
            </Button>
          </VTooltip>
          <VTooltip disabled={popoverOpen} content={isExportMode ? '发布模式下不可用' : '导出'}>
            <div>
              <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    className={`cursor-pointer rounded-full h-8 ${
                      isExportMode
                        ? 'bg-slate-950/50 cursor-not-allowed'
                        : 'bg-slate-950 hover:bg-slate-800'
                    }`}
                    disabled={isExportMode}
                  >
                    <Image
                      src={downloadCloud}
                      alt="user"
                      className={`w-4 h-4 cursor-pointer ${isExportMode ? 'opacity-50' : ''}`}
                    />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[176px] p-2 bg-slate-800">
                  <div className="w-40 flex flex-col gap-2">
                    <Button
                      onClick={() => {
                        saveWorkflow();
                        setPopoverOpen(false);
                      }}
                      className="rounded-sm h-8 bg-slate-950 hover:bg-slate-900 text-white flex gap-2 items-center"
                    >
                      导出工作流
                    </Button>
                    <Button
                      onClick={() => {
                        saveApiJson();
                        setPopoverOpen(false);
                      }}
                      className="rounded-sm h-8 bg-slate-950 hover:bg-slate-900 text-white flex gap-2 items-center"
                    >
                      导出工作流API
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </VTooltip>
          <VTooltip content="清空">
            <Button
              onClick={() => clearCanvas()}
              className={`rounded-full h-8 ${
                isExportMode
                  ? 'bg-slate-950/50 cursor-not-allowed'
                  : 'bg-slate-950 hover:bg-slate-800'
              }`}
              disabled={isExportMode}
            >
              <Image
                src={deleteIcon}
                alt="user"
                className={`w-4 h-4 ${isExportMode ? 'opacity-50' : ''}`}
              />
            </Button>
          </VTooltip>
          <VTooltip content="重置">
            <Button onClick={fitView} className="rounded-full h-8 bg-slate-950 hover:bg-slate-800">
              <Image src={reloadIcon} alt="user" className="w-4 h-4 cursor-pointer" />
            </Button>
          </VTooltip>
          <VTooltip content={isExportMode ? '发布模式下不可用' : '社区'}>
            <Button
              className={`rounded-full h-8 ${
                isExportMode
                  ? 'bg-slate-950/50 cursor-not-allowed'
                  : 'bg-slate-950 hover:bg-slate-800'
              }`}
              onClick={() => clickCommunity()}
              disabled={isExportMode}
            >
              {/* onClick={() => isLoginPermit(() => clickCommunity())} */}
              <Image
                src={communityIcon}
                alt="user"
                className={`w-3.5 h-3.5 ${isExportMode ? 'opacity-50' : ''}`}
              />
            </Button>
          </VTooltip>
          <VTooltip
            disabled={convertPopoverOpen}
            content={isExportMode ? '发布模式下不可用' : '转换为BizyAir节点'}
          >
            <div>
              <Popover open={convertPopoverOpen} onOpenChange={setConvertPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    className={`cursor-pointer rounded-full h-8 ${
                      isExportMode
                        ? 'bg-slate-950/50 cursor-not-allowed'
                        : 'bg-slate-950 hover:bg-slate-800'
                    }`}
                    disabled={isExportMode}
                  >
                    <Image
                      src={convertToBizyAirIcon}
                      alt="user"
                      className={`w-4 h-4 cursor-pointer ${isExportMode ? 'opacity-50' : ''}`}
                    />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[176px] p-2 bg-slate-800">
                  <div className="w-40 flex flex-col gap-2">
                    <Button
                      onClick={() => {
                        convertToBizyAir(true);
                        setConvertPopoverOpen(false);
                      }}
                      className="rounded-sm h-8 bg-slate-950 hover:bg-slate-900 text-white flex gap-2 items-center"
                    >
                      转换为BizyAir节点
                    </Button>
                    <Button
                      onClick={() => {
                        convertToBizyAir(false);
                        setConvertPopoverOpen(false);
                      }}
                      className="rounded-sm h-8 bg-slate-950 hover:bg-slate-900 text-white flex gap-2 items-center"
                    >
                      转换为ComfyUI节点
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </VTooltip>
          <VTooltip content={isExportMode ? '发布模式下不可用' : 'BizyBot'}>
            <Button
              className={`rounded-full h-8 ${
                isExportMode
                  ? 'bg-slate-950/50 cursor-not-allowed'
                  : 'bg-slate-950 hover:bg-slate-800'
              }`}
              onClick={() => clickAssistant()}
              disabled={isExportMode}
            >
              <Image src={aiChatIcon} alt="user" className="w-4 h-4 cursor-pointer" />
            </Button>
          </VTooltip>
          <div className="w-px h-6 bg-purple-600 mx-3 flex-shrink-0"></div>
          <VTooltip content={isExportMode ? '发布模式下不可用' : '反馈意见'}>
            <Button
              className={`rounded-full h-8 ${
                isExportMode
                  ? 'bg-slate-950/50 cursor-not-allowed'
                  : 'bg-slate-950 hover:bg-slate-800'
              }`}
              onClick={() =>
                window.open(
                  'https://siliconflow.feishu.cn/share/base/form/shrcnhYZZpLLsLZpLiTqdvzqcCh',
                  '_blank'
                )
              }
              disabled={isExportMode}
            >
              <Image src={feedbackIcon} alt="user" className="w-4 h-4 cursor-pointer" />
            </Button>
          </VTooltip>
          <VTooltip content={isExportMode ? '发布模式下不可用' : '加入qq群'}>
            <div>
              <Popover open={qqPopoverOpen} onOpenChange={setQqPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    className={`rounded-full h-8 ${isExportMode ? 'bg-slate-950/50 cursor-not-allowed' : 'bg-slate-950 hover:bg-slate-800'}`}
                    disabled={isExportMode}
                  >
                    <Image src={qqIcon} alt="user" className="w-4 h-4 cursor-pointer" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <div className="p-2">
                    <Image src={qqCode} alt="QQ群二维码" width={200} height={200} />
                    <p className="text-center mt-2 text-sm">加入官方QQ群</p>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </VTooltip>
        </div>
        <div className="flex gap-2 items-center justify-between">
          <RunWithQueueButton
            onRun={callCustomSocket}
            type="ONLINE_COMFYUI"
            loadingTime={2500}
            dropdownDirection="down"
            className="h-8"
          />

          {!isEditAppMode ? (
            <VTooltip content={isExportMode ? '请先继续或取消未完成的发布' : '发布'}>
              <div style={{ display: 'inline-block' }}>
                <Button
                  onClick={handlePublishBtnClick}
                  disabled={isExportMode || isEditWorkflowMode}
                  className={`rounded-full h-8 flex gap-2 items-center 
                  ${
                    isExportMode
                      ? 'bg-slate-950/50 cursor-not-allowed text-white'
                      : 'bg-purple-700 hover:bg-purple-600 text-white'
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  发布
                </Button>
              </div>
            </VTooltip>
          ) : (
            <VTooltip content={isExportMode ? '请先继续或取消未完成的更新' : '更新'}>
              <div style={{ display: 'inline-block' }}>
                <Button
                  onClick={async () => {
                    setShowExportDialog(true);
                  }}
                  disabled={isExportMode}
                  className={`rounded-full h-8 flex gap-2 items-center 
                  ${
                    isExportMode
                      ? 'bg-slate-950/50 cursor-not-allowed text-white'
                      : 'bg-purple-700 hover:bg-purple-600 text-white'
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  更新
                </Button>
              </div>
            </VTooltip>
          )}

          <HomeHead isMini={true} />
        </div>
      </div>
      <div className="w-full flex-1 flex gap-2 overflow-hidden">
        {/* 发布 AI 应用面板 */}
        {showExportDialog && (
          <div
            className="h-full bg-[#232734] transition-all duration-300"
            style={{ width: '303px' }}
          >
            <ExportDialog
              ref={exportDialogRef}
              isOpen={showExportDialog}
              onClose={handleCloseExportDialog}
              iframeRef={ref as React.RefObject<HTMLIFrameElement>}
              appInfo={appInfo}
              isEditAppMode={isEditAppMode}
              runChecksum={runChecksum}
            />
          </div>
        )}

        {/* ComfyUI iframe */}
        <div className="h-full flex-1 transition-all duration-300">
          {iframeSrc && (
            <iframe
              ref={ref}
              key={iframeSrc}
              width="100%"
              height="100%"
              src={iframeSrc}
              allow="clipboard-read; clipboard-write"
              sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
            />
          )}
        </div>
        <TaskSidebar
          showRightSidebar={showRightSidebar}
          setShowRightSidebar={setShowRightSidebar}
          type="ONLINE_COMFYUI"
          isExportMode={isExportMode}
          isEditWorkflowMode={isEditWorkflowMode}
          onToggleClick={() => postMessage('getClientId', {})}
          ref={taskSidebarRef}
        />
      </div>

      {/* 添加发布选择对话框 */}
      <PublishChoiceDialog
        isOpen={showPublishChoiceDialog}
        onClose={handleClosePublishChoiceDialog}
        onPublishWorkflow={handlePublishWorkflowSelect}
        onPublishAIApp={handlePublishAIAppSelect}
      />

      {/* 发布工作流侧边栏弹窗 */}
      <PublishWorkflowDialog
        isOpen={showPublishWorkflowDialog}
        onClose={handleClosePublishWorkflowDialog}
        workflowId={workflowId as string}
        detail={publishWorkflowDetail}
        onRun={async () => {
          await callCustomSocket();
        }}
        onPublishSuccess={handlePublishWorkflowSuccess}
        frozen={isFrozen}
        refreshDetail={refreshPublishWorkflowDetail}
        iframeRef={ref as React.RefObject<HTMLIFrameElement>}
      />
      <PublishWorkflowDialog
        isOpen={showEditWorkflowDialog}
        onClose={() => setShowEditWorkflowDialog(false)}
        modelId={modelId as string}
        isEdit={true}
        detail={publishWorkflowDetail}
      />
    </div>
  );
}
