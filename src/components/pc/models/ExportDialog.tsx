'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, RefreshCw, Edit2, ArrowRight, GripVertical, ChevronLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from '@/components/ui/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { publishAIApp } from '@/utils/publishAIApp';
import { clientFetch } from '@/utils/clientFetch';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
// 1. 顶部引入VUploadImage组件
import VUploadImage from '@/components/common/upload/vUploadImage';
// 导入工作流验证工具函数
import { validateWorkflowWithChecksum } from '@/utils/workflowValidation';
import ParamSelectorDialog from './ParamSelectorDialog';
// 导入 WidgetRenderer 组件，删除不再直接使用的组件导入
import WidgetRenderer from '@/components/common/widgets/WidgetRenderer';
// import { saveWorkflowAndGetOssInfo } from '@/utils/workflow';
import MarkdownEditor from '@/components/common/markdown/Index';
import { useTaskStore } from '@/store/taskStore';
import { useWorkflowInfoStore } from '@/store/workflowInfoStore';
import { useWorkflowColorStore } from '@/store/workflowColorStore';
// import { vAlert } from '@/components/vAlert';
import { vConfirm } from '@/components/vConfirm';
import { possibleWidgetNames } from '@/utils/maps';
import { calculateHash } from '@/components/common/upload/computeHash';

// 定义基础模型类型接口
interface BaseModelType {
  label: string;
  value: string;
}

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  iframeRef: React.RefObject<HTMLIFrameElement>;
  appInfo?: any; // 添加应用信息属性
  isEditAppMode?: boolean;
  runChecksum?: string;
}

interface NodeWidget {
  name: string;
  value: any;
  type: string;
  displayName?: string; // 添加用于显示的自定义名称
  tooltip?: string;
  options?: {
    values?: string[];
    min?: number;
    max?: number;
    step?: number;
    step2?: number;
    precision?: number;
    round?: number;
    [key: string]: any; // 添加索引签名以支持更多可能的属性
  };
}

interface Node {
  id: number;
  title: string;
  type: string;
  comfyClass: string;
  widgets: NodeWidget[];
  _hideWidgets?: boolean;
}

// 定义拖拽参数项接口
interface ParamItem {
  nodeId: number;
  widgetIndex: number;
  widget: NodeWidget;
  order: number; // 用于存储排序位置
}

export interface ExportDialogRef {
  collapseParamSelector: () => void;
}
const ExportDialog = React.forwardRef<ExportDialogRef, ExportDialogProps>(
  ({ isOpen, onClose, iframeRef, appInfo, isEditAppMode, runChecksum }, ref) => {
    const [selectedNodes, setSelectedNodes] = useState<Node[]>([]);
    const [currentStep, setCurrentStep] = useState(1); // 当前步骤：1-输入节点，2-应用信息
    const [appName, setAppName] = useState('');
    const [appDescription, setAppDescription] = useState('');
    const [coverImage, setCoverImage] = useState<string | undefined>(undefined);
    const { coverImageUrl, setExportCurrentStep, setCoverImageUrl } = useTaskStore();
    const [baseModel, setBaseModel] = useState('');
    const [isPublic, setIsPublic] = useState(true);
    const [isEditMode, setIsEditMode] = useState(false); // 添加编辑模式状态
    const [isUploading, setIsUploading] = useState(false); // 添加上传状态
    const dialogRef = useRef<HTMLDivElement>(null);
    const sidebarWidth = 380;
    const router = useRouter();

    const [editingParamName, setEditingParamName] = useState<{
      nodeId: number;
      widgetIndex: number;
    } | null>(null);
    // 拖拽相关状态
    const [paramItems, setParamItems] = useState<ParamItem[]>([]);
    const [draggedItem, setDraggedItem] = useState<ParamItem | null>(null);
    const [dropTargetId, setDropTargetId] = useState<string | null>(null);
    const [dropPosition, setDropPosition] = useState<'above' | 'below' | null>(null);
    // 添加工作流相关状态
    const [workflowData, setWorkflowData] = useState<any>(null);
    const [isAutoCreateWorkflow, setIsAutoCreateWorkflow] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    // 基础模型类型
    const [baseModelTypes, setBaseModelTypes] = useState<BaseModelType[]>([]);
    const searchParams = useSearchParams();
    const draftId = searchParams?.get('id');

    // 新增：参数选择弹窗相关状态
    const [paramSelectorOpen, setParamSelectorOpen] = useState(false);
    const [paramSelectorCollapsed, setParamSelectorCollapsed] = useState(false);
    const [availableParams, setAvailableParams] = useState<any[]>([]); // [{ nodeId, nodeName, widgetName, widgetLabel }]
    const [paramSelectorChecked, setParamSelectorChecked] = useState<Record<string, boolean>>({});
    const [paramSelectorLoading, setParamSelectorLoading] = useState(false);
    const [workflowIoProcessed, setWorkflowIoProcessed] = useState(false); // 新增：标记 workflow_io 是否已处理
    const [highlightedNodeId, setHighlightedNodeId] = useState<string | null>(null); // 新增：高亮节点ID
    // 从状态管理获取 checksum 和 content_key
    const { checksum, md5Hash } = useWorkflowInfoStore();
    // 获取工作流颜色存储
    const { saveWorkflowColors, clearWorkflowColors } = useWorkflowColorStore();
    // 编辑模式下：防止重复重新计算参数值
    const recalculatedRef = useRef(false);

    // 暴露方法给父组件
    React.useImperativeHandle(ref, () => ({
      collapseParamSelector: () => {
        setParamSelectorCollapsed(true);
      },
    }));
    // 获取图片真实尺寸的工具函数
    const getImageDimensions = (url: string): Promise<{ width: number; height: number } | null> => {
      return new Promise(resolve => {
        const img = new Image();
        img.onload = () => {
          resolve({ width: img.naturalWidth, height: img.naturalHeight });
        };
        img.onerror = () => {
          resolve(null);
        };
        img.src = url;
      });
    };

    // 当 coverImage 改变时，如果是 URL 且没有 image_size 参数，则拼接真实尺寸
    useEffect(() => {
      if (coverImage && typeof coverImage === 'string') {
        // 检查是否是 URL（http/https/blob）
        const isUrl =
          coverImage.startsWith('http://') ||
          coverImage.startsWith('https://') ||
          coverImage.startsWith('blob:');

        if (isUrl) {
          // 检查是否已经有 image_size 参数
          const hasImageSize = coverImage.includes('image_size=');

          if (!hasImageSize) {
            // 获取图片尺寸并拼接参数
            getImageDimensions(coverImage).then(dimensions => {
              if (dimensions) {
                const { width, height } = dimensions;
                const separator = coverImage.includes('?') ? '&' : '?';
                const newUrl = `${coverImage}${separator}image_size=${width}*${height}`;
                setCoverImage(newUrl);
              }
            });
          }
        }
      }
    }, [coverImage]);
    //编辑时的回显逻辑
    // 当appInfo变化时，使用其数据初始化状态
    useEffect(() => {
      if (appInfo) {
        // 判断是否为编辑模式
        setIsEditMode(!!appInfo.id);
        // 初始化应用基本信息
        setAppName(appInfo.name || '');
        setAppDescription(appInfo.intro || '');
        setCoverImage(appInfo.cover_urls?.[0] || undefined);
        setBaseModel(appInfo.base_model || '');
        if (typeof appInfo.public === 'boolean') {
          setIsPublic(appInfo.public);
        } else {
          setIsPublic(false);
        }
        if (typeof appInfo.auto_create_workflow === 'boolean') {
          setIsAutoCreateWorkflow(appInfo.auto_create_workflow);
        } else {
          setIsAutoCreateWorkflow(false);
        }
        // 处理input_nodes，构建完整的节点数据
        if (appInfo.input_nodes && appInfo.input_nodes.length > 0) {
          // 1. 按节点ID分组
          const nodeGroups = new Map();
          appInfo.input_nodes.forEach((nodeInput: any) => {
            const nodeId = nodeInput.node_id;
            if (!nodeGroups.has(nodeId)) {
              nodeGroups.set(nodeId, {
                id: nodeId,
                title: nodeInput.node_name,
                type: nodeInput.node_type,
                comfyClass: nodeInput.node_type,
                widgets: [],
              });
            }
            // 添加widget
            const widgetOptions = nodeInput.field_options
              ? typeof nodeInput.field_options === 'string'
                ? JSON.parse(nodeInput.field_options)
                : nodeInput.field_options
              : {};

            nodeGroups.get(nodeId).widgets.push({
              id: nodeInput.id, // 保存原始id，用于编辑模式
              name: nodeInput.field_name,
              value: nodeInput.field_value,
              displayName: nodeInput.field_label || nodeInput.field_name,
              tooltip: nodeInput.field_tooltip || '',
              type: nodeInput.field_type || 'string',
              options: widgetOptions,
            });
          });

          // 2. 转换为数组
          const nodes = Array.from(nodeGroups.values());

          // 3. 更新selectedNodes状态
          setSelectedNodes(nodes);

          // 4. 设置参数勾选状态
          const newChecked: Record<string, boolean> = {};
          appInfo.input_nodes.forEach((node: any) => {
            const key = `${node.node_id}-${node.field_name}`;
            newChecked[key] = true;
          });

          setParamSelectorChecked(newChecked);
        }
      }
    }, [appInfo]);

    // 在编辑模式下，同步 selectedNodes 和 availableParams
    useEffect(() => {
      if (isEditAppMode && appInfo && appInfo.input_nodes && availableParams.length > 0) {
        // 创建可用参数的映射
        const availableParamsMap = new Map();
        availableParams.forEach(param => {
          const key = `${param.nodeId}-${param.widgetName}`;
          availableParamsMap.set(key, param);
        });

        // 过滤 selectedNodes，只保留在 availableParams 中存在的参数
        setSelectedNodes(prev => {
          const filteredNodes = prev
            .map(node => {
              const filteredWidgets = node.widgets.filter(widget => {
                const key = `${node.id}-${widget.name}`;
                return availableParamsMap.has(key);
              });
              return { ...node, widgets: filteredWidgets };
            })
            .filter(node => node.widgets.length > 0);

          return filteredNodes;
        });
      }
    }, [isEditAppMode, appInfo, availableParams]);

    // 监听store中的封面图片变化
    useEffect(() => {
      if (coverImageUrl) {
        setCoverImage(coverImageUrl);
      }
    }, [coverImageUrl]);
    // 同步当前步骤到全局，以供 TaskListImage 控制图标显示
    useEffect(() => {
      setExportCurrentStep(currentStep);
    }, [currentStep, setExportCurrentStep]);
    // 关闭或卸载时重置步骤状态和清除全局封面状态
    useEffect(() => {
      if (!isOpen) {
        setExportCurrentStep(null);
        setCoverImageUrl(null);
      }
      return () => {
        setExportCurrentStep(null);
        setCoverImageUrl(null);
      };
    }, [isOpen, setExportCurrentStep, setCoverImageUrl]);

    // 调用iframe中的方法
    const postMessage = (method: string, params: any = {}) => {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'callMethod',
            method,
            params,
          },
          '*'
        );
      }
    };

    // 处理来自iframe的消息
    useEffect(() => {
      const handleMessage = (event: MessageEvent) => {
        if (event.data && event.data.type === 'functionResult') {
          switch (event.data.method) {
            case 'toggleExportMode': //切换工作流的导出模式
              break;
            case 'deselectExportNode': //取消选择特定节点
              break;
            case 'getExportNodes': //获取当前选中的所有节点信息
              break;
            case 'updateExportNodeWidget': //更新选中节点的widget参数值
              break;
            case 'clearExportNodes': //清除所有选中的节点
              break;
          }
        }
        // 处理原始节点颜色保存响应
        if (event.data && event.data.type === 'ORIGINAL_NODE_COLORS_SAVED') {
          const { workflowId, nodeColors } = event.data;
          if (workflowId && nodeColors) {
            // 将数组转换回Map，确保类型正确
            const colorsMap = new Map<number, { color: string | null; bgcolor: string | null }>();
            nodeColors.forEach(([nodeId, colorInfo]: [any, any]) => {
              colorsMap.set(Number(nodeId), {
                color: colorInfo.color,
                bgcolor: colorInfo.bgcolor,
              });
            });
            saveWorkflowColors(workflowId, colorsMap);
          }
        }

        // 处理画布节点点击消息
        if (event.data && event.data.type === 'CANVAS_NODE_CLICKED') {
          const { nodeId } = event.data;
          setHighlightedNodeId(nodeId);
          // // 3秒后清除高亮
          setTimeout(() => {
            setHighlightedNodeId(null);
          }, 3000);
        }
      };

      window.addEventListener('message', handleMessage);

      return () => {
        window.removeEventListener('message', handleMessage);
      };
    }, [saveWorkflowColors]);
    // 获取工作流数据
    useEffect(() => {
      if (isOpen && draftId) {
        // 常规模式，使用draftId获取工作流数据
        clientFetch(`/x/v1/comfy/draft/${draftId}/detail`).then(res => {
          if (res.data) {
            setWorkflowData(res.data);
          }
        });
      }
    }, [isOpen, draftId, isEditMode, appInfo]);

    // 获取基础模型类型
    useEffect(() => {
      if (isOpen) {
        // 获取基础模型类型
        clientFetch('/special/community/base_model_types')
          .then(res => {
            if (res.data) {
              setBaseModelTypes(res.data);
            }
          })
          .catch(err => {
            console.error('获取基础模型类型失败:', err);
            toast({
              title: '获取基础模型类型失败',
              variant: 'destructive',
            });
          });
      }
    }, [isOpen]);

    // 当选中节点变化时，更新参数列表
    useEffect(() => {
      // 提取所有参数到一个扁平列表，并分配顺序号
      const allParams = selectedNodes.flatMap(node => {
        return node.widgets.map((widget, index) => {
          return {
            nodeId: node.id,
            widgetIndex: index,
            widget: {
              ...widget,
              node_type: node.type,
            },
            order: 0, // 临时占位，会在下面更新
          };
        });
      });

      // 为新参数分配顺序号
      const newParamItems = allParams.map((param, index) => {
        // 尝试保留已有参数的顺序
        const existingParam = paramItems.find(
          p => p.nodeId === param.nodeId && p.widgetIndex === param.widgetIndex
        );
        return {
          ...param,
          order: existingParam ? existingParam.order : index,
        };
      });

      // 根据order排序
      newParamItems.sort((a, b) => a.order - b.order);

      // 重新分配顺序，确保连续
      const sortedItems = newParamItems.map((item, index) => ({
        ...item,
        order: index,
      }));

      // console.log('更新后的参数项:', sortedItems);
      setParamItems(sortedItems);
    }, [selectedNodes]);

    // 打开/关闭对话框时，切换导出模式，并立即打开参数选择弹窗（loading）
    useEffect(() => {
      if (isOpen) {
        setParamSelectorOpen(true);
        setParamSelectorLoading(true);
        setAvailableParams([]);
        setWorkflowIoProcessed(false); // 重置处理标志
        postMessage('toggleExportMode', { enable: true });
        // 保存原始节点颜色信息
        if (draftId) {
          setTimeout(() => {
            postMessage('saveOriginalNodeColors', { workflowId: draftId });
          }, 100);
        }

        // 请求获取工作流参数
        setTimeout(() => {
          postMessage('graphToPrompt', { from: 'ExportDialog_useEffect' });
        }, 300);
      } else {
        setParamSelectorOpen(false);
        setParamSelectorLoading(false);
        setAvailableParams([]);
        setWorkflowIoProcessed(false); // 重置处理标志
        postMessage('toggleExportMode', { enable: false });
        // 清除工作流颜色信息
        if (draftId) {
          clearWorkflowColors(draftId);
        }
      }

      return () => {
        setParamSelectorOpen(false);
        setParamSelectorLoading(false);
        setAvailableParams([]);
        setWorkflowIoProcessed(false); // 重置处理标志
        postMessage('toggleExportMode', { enable: false });
        // 清除工作流颜色信息
        if (draftId) {
          clearWorkflowColors(draftId);
        }
      };
    }, [isOpen, draftId, clearWorkflowColors]);

    // 新增：专门处理节点高亮的 useEffect
    useEffect(() => {
      if (isOpen && selectedNodes.length > 0) {
        // 延迟更长时间确保 iframe 和状态都准备好
        setTimeout(() => {
          selectedNodes.forEach(node => {
            postMessage('selectExportNode', { nodeId: node.id });
          });
        }, 0);
      }
    }, [isOpen, selectedNodes]);
    // 关闭对话框时，重置所有状态
    useEffect(() => {
      if (!isOpen) {
        resetAllStates();
        recalculatedRef.current = false;
      }
    }, [isOpen]);
    // 编辑模式：打开侧边栏时，用当前画布的widget值覆盖已选参数的field_value
    useEffect(() => {
      if (!isOpen || !isEditAppMode || selectedNodes.length === 0 || recalculatedRef.current)
        return;
      const fetchAll = async () => {
        try {
          const updates: Array<Promise<void>> = [];
          selectedNodes.forEach(node => {
            node.widgets.forEach(widget => {
              updates.push(
                getCompleteWidgetInfo(node.id, widget.name)
                  .then(info => {
                    setSelectedNodes(prev =>
                      prev.map(n => {
                        if (n.id !== node.id) return n;
                        return {
                          ...n,
                          widgets: n.widgets.map(w =>
                            w.name === widget.name
                              ? {
                                  ...w,
                                  value: info?.value ?? w.value,
                                  type: info?.type || w.type,
                                  options: info?.options || w.options,
                                }
                              : w
                          ),
                        };
                      })
                    );
                  })
                  .catch(() => {})
              );
            });
          });
          await Promise.all(updates);
          recalculatedRef.current = true;
        } catch {}
      };
      fetchAll();
    }, [isOpen, isEditAppMode, selectedNodes]);

    // 处理 workflow_io 返回的 inputs，弹出参数选择弹窗
    useEffect(() => {
      if (!paramSelectorOpen) return;
      // 监听 workflow_io 响应
      const handleMessage = (event: MessageEvent) => {
        if (
          event.data &&
          event.data.type === 'WORKFLOW_IO_RESPONSE' &&
          event.data.data &&
          event.data.data.data &&
          Array.isArray(event.data.data.data.inputs) &&
          !workflowIoProcessed // 只处理一次响应
        ) {
          const inputs = event.data.data.data.inputs;
          const params: any[] = [];

          // 在编辑模式下，显示当前工作流中的所有节点参数（而不是只显示原始工作流中存在的节点）
          if (isEditAppMode && appInfo && appInfo.input_nodes) {
            // 收集当前工作流中的所有节点参数
            inputs.forEach((node: any) => {
              if (Array.isArray(node.params)) {
                node.params.forEach((param: any) => {
                  params.push({
                    nodeId: node.nodeId,
                    nodeName: node.title || node.displayName || node.name,
                    widgetName: param.name,
                    widgetLabel: param.displayName || param.name,
                    checked: false,
                  });
                });
              }
            });
          } else {
            // 非编辑模式，显示所有参数
            inputs.forEach((node: any) => {
              if (Array.isArray(node.params)) {
                node.params.forEach((param: any) => {
                  params.push({
                    nodeId: node.nodeId,
                    nodeName: node.title || node.displayName || node.name,
                    widgetName: param.name,
                    widgetLabel: param.displayName || param.name,
                    checked: false,
                  });
                });
              }
            });
          }
          setAvailableParams(params);

          // 在编辑模式下，根据原始工作流设置勾选状态
          if (isEditAppMode && appInfo && appInfo.input_nodes) {
            const newChecked: Record<string, boolean> = {};
            appInfo.input_nodes.forEach((inputNode: any) => {
              const key = `${inputNode.node_id}-${inputNode.field_name}`;
              // 只勾选在当前可用参数中存在的参数
              if (params.some(p => `${p.nodeId}-${p.widgetName}` === key)) {
                newChecked[key] = true;
              }
            });
            setParamSelectorChecked(newChecked);
          } else {
            // 非编辑模式，保留已有的勾选状态
            setParamSelectorChecked(prev => {
              if (Object.keys(prev).length === 0) {
                return {};
              }
              return { ...prev };
            });
          }

          setParamSelectorLoading(false);
          setWorkflowIoProcessed(true); // 标记为已处理
        }
      };
      window.addEventListener('message', handleMessage);
      return () => window.removeEventListener('message', handleMessage);
    }, [paramSelectorOpen, workflowIoProcessed]);

    // 获取完整的widget信息
    const getCompleteWidgetInfo = (nodeId: string | number, widgetName: string) => {
      return new Promise<any>((resolve, reject) => {
        if (!iframeRef.current?.contentWindow) {
          reject(new Error('iframe not available'));
          return;
        }

        // 创建一个唯一的消息ID
        const messageId = `get_widget_${nodeId}_${widgetName}_${Date.now()}_${Math.random().toString(36).slice(2)}`;

        // 监听iframe的响应
        const handleMessage = (event: MessageEvent) => {
          if (
            event.data &&
            event.data.type === 'widget_info_response' &&
            event.data.messageId === messageId
          ) {
            // 移除事件监听器
            window.removeEventListener('message', handleMessage);

            if (event.data.error) {
              reject(new Error(event.data.error));
            } else {
              resolve(event.data.widget);
            }
          }
        };

        // 添加事件监听器
        window.addEventListener('message', handleMessage);

        // 发送消息到iframe
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'get_widget_info',
            messageId,
            nodeId,
            widgetName,
          },
          '*'
        );

        // 设置超时
        setTimeout(() => {
          window.removeEventListener('message', handleMessage);
          reject(new Error('获取widget信息超时'));
        }, 3000);
      });
    };

    // 参数选择弹窗勾选逻辑
    const handleParamSelectorChange = (param: any, checked: boolean) => {
      console.log('param:', param);

      // 再做副作用
      if (checked) {
        // 发送消息到iframe，选中并聚焦节点
        if (iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage(
            {
              type: 'selectNodeAndFocus',
              nodeId: param.nodeId,
            },
            '*'
          );
        }

        // 使用 setTimeout 确保状态更新后再执行后续操作
        setTimeout(() => {
          // 尝试获取完整的widget信息
          getCompleteWidgetInfo(param.nodeId, param.widgetName)
            .then(widgetInfo => {
              // 检查 value 是否为字符串且长度超过 32768
              if (
                widgetInfo &&
                widgetInfo.value &&
                typeof widgetInfo.value === 'string' &&
                widgetInfo.value.length > 32768
              ) {
                toast({
                  title: '参数值过长',
                  description: `参数 "${param.widgetLabel || param.widgetName}" 的值长度超过 32768 字符，无法选择`,
                  variant: 'destructive',
                  duration: 3000,
                });
                return;
              }

              // 先更新勾选状态（只有验证通过后才更新）
              setParamSelectorChecked(prev => {
                const newState = {
                  ...prev,
                  [param.nodeId + '-' + param.widgetName]: checked,
                };
                return newState;
              });
              // 优先用 widgetInfo 里的 node_title/node_type/node_comfyClass
              setSelectedNodes(prev => {
                const nodeId =
                  typeof param.nodeId === 'string' ? parseInt(param.nodeId, 10) : param.nodeId;
                const nodeIdx = prev.findIndex(n => n.id === nodeId);
                // 构造完整 widget
                const fullWidget = {
                  ...widgetInfo,
                  displayName: widgetInfo.displayName || widgetInfo.label || widgetInfo.name,
                };

                const nodeTitle = widgetInfo.node_title || param.nodeName || `Node ${nodeId}`;
                const nodeType = widgetInfo.node_type || 'default';
                const nodeComfyClass =
                  widgetInfo.node_comfyClass || widgetInfo.node_type || 'default';
                if (nodeIdx !== -1) {
                  // 节点已存在，添加widget
                  const nodeObj = prev[nodeIdx];
                  if (nodeObj.widgets.some(w => w.name === param.widgetName)) return prev;
                  const updatedNode = {
                    ...nodeObj,
                    widgets: [...nodeObj.widgets, fullWidget],
                  };
                  const updated = [...prev];
                  updated[nodeIdx] = updatedNode;
                  return updated;
                } else {
                  // 节点不存在，创建新节点
                  return [
                    ...prev,
                    {
                      id: nodeId,
                      title: nodeTitle,
                      type: nodeType,
                      comfyClass: nodeComfyClass,
                      widgets: [fullWidget],
                    },
                  ];
                }
              });
            })
            .catch(error => {
              console.error('获取widget信息失败:', error);

              // 使用基本信息创建widget
              setSelectedNodes(prev => {
                // 确保nodeId是数字
                const nodeId =
                  typeof param.nodeId === 'string' ? parseInt(param.nodeId, 10) : param.nodeId;

                // 创建基本widget对象
                const widget = {
                  name: param.widgetName,
                  displayName: param.widgetLabel || param.widgetName,
                  value: '',
                  type: 'string',
                };

                const nodeIdx = prev.findIndex(n => n.id === nodeId);

                if (nodeIdx !== -1) {
                  // 节点已存在，添加widget
                  const nodeObj = prev[nodeIdx];
                  if (nodeObj.widgets.some(w => w.name === param.widgetName)) return prev;

                  const updatedNode = {
                    ...nodeObj,
                    widgets: [...nodeObj.widgets, widget],
                  };

                  const updated = [...prev];
                  updated[nodeIdx] = updatedNode;
                  return updated;
                } else {
                  // 节点不存在，创建新节点
                  return [
                    ...prev,
                    {
                      id: nodeId,
                      title: param.nodeName || `Node ${nodeId}`,
                      type: 'default',
                      comfyClass: param.nodeName || 'default',
                      widgets: [widget],
                    },
                  ];
                }
              });
            });
        }, 0);
      } else {
        // 如果取消勾选，先更新勾选状态
        setParamSelectorChecked(prev => {
          const newState = { ...prev };
          delete newState[param.nodeId + '-' + param.widgetName];
          return newState;
        });

        // 从列表中移除参数
        setSelectedNodes(prev => {
          // 确保nodeId是数字
          const nodeId =
            typeof param.nodeId === 'string' ? parseInt(param.nodeId, 10) : param.nodeId;

          const nodeIdx = prev.findIndex(n => n.id === nodeId);
          if (nodeIdx === -1) return prev;

          const nodeObj = prev[nodeIdx];
          const filteredWidgets = nodeObj.widgets.filter(w => w.name !== param.widgetName);

          if (filteredWidgets.length === 0) {
            return prev.filter((_, idx) => idx !== nodeIdx);
          } else {
            const updated = [...prev];
            updated[nodeIdx] = { ...nodeObj, widgets: filteredWidgets };
            return updated;
          }
        });
        // 如果该节点下所有参数都未勾选，则取消高亮
        setTimeout(() => {
          const stillChecked = Object.entries(paramSelectorChecked).some(([key, value]) => {
            if (!value) return false;
            if (key === `${param.nodeId}-${param.widgetName}`) return false;
            return key.startsWith(param.nodeId + '-');
          });
          if (!stillChecked) {
            if (iframeRef.current?.contentWindow) {
              iframeRef.current.contentWindow.postMessage(
                {
                  type: 'callMethod',
                  method: 'deselectExportNode',
                  params: { nodeId: param.nodeId },
                },
                '*'
              );
            }
          }
        }, 0);
      }
    };

    // 更新参数显示名称
    const updateParamDisplayName = (nodeId: number, widgetIndex: number, newName: string) => {
      setSelectedNodes(prev =>
        prev.map(node =>
          node.id === nodeId
            ? {
                ...node,
                widgets: node.widgets.map((widget, idx) =>
                  idx === widgetIndex ? { ...widget, displayName: newName } : widget
                ),
              }
            : node
        )
      );
      setEditingParamName(null);
    };

    // 移除widget
    const removeWidget = (nodeId: number, widgetIndex: number) => {
      // 找到要删除的widget的名称，用于更新勾选状态
      const widgetNameToRemove = selectedNodes.find(node => node.id === nodeId)?.widgets[
        widgetIndex
      ]?.name;
      // 更新选中节点列表
      setSelectedNodes(prev => {
        const updatedNodes = prev.map(node =>
          node.id === nodeId
            ? {
                ...node,
                widgets: node.widgets.filter((_, index) => index !== widgetIndex),
              }
            : node
        );
        // 如果移除后节点没有任何widget，则完全移除该节点
        return updatedNodes.filter(node => node.widgets.length > 0);
      });
      // 如果找到了widget名称，同步更新勾选状态
      if (widgetNameToRemove) {
        // 更新参数勾选状态
        setParamSelectorChecked(prev => {
          const newState = { ...prev };
          delete newState[`${nodeId}-${widgetNameToRemove}`];
          return newState;
        });
      }
    };

    // 进入编辑参数名称模式
    const startEditingParamName = (nodeId: number, widgetIndex: number) => {
      setEditingParamName({ nodeId, widgetIndex });
    };

    // 获取参数项的唯一标识符
    const getParamItemId = (item: ParamItem): string => {
      return `param-${item.nodeId}-${item.widgetIndex}`;
    };

    // 拖拽开始
    const handleDragStart = (e: React.DragEvent, item: ParamItem) => {
      setDraggedItem(item);
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        const draggedEl = document.getElementById(getParamItemId(item));
        if (draggedEl) {
          const rect = draggedEl.getBoundingClientRect();
          const ghostEl = draggedEl.cloneNode(true) as HTMLElement;
          ghostEl.style.width = `${rect.width}px`;
          ghostEl.style.height = `${rect.height}px`;
          ghostEl.style.opacity = '0.6';
          ghostEl.style.position = 'absolute';
          ghostEl.style.top = '-1000px';
          ghostEl.style.backgroundColor = 'rgba(124, 58, 237, 0.1)';
          ghostEl.style.border = '1px solid rgb(124, 58, 237)';
          document.body.appendChild(ghostEl);
          e.dataTransfer.setDragImage(ghostEl, 20, 20);
          setTimeout(() => {
            document.body.removeChild(ghostEl);
          }, 0);
        }
      }
    };

    // 拖拽结束
    const handleDragEnd = () => {
      setDraggedItem(null);
      setDropTargetId(null);
      setDropPosition(null);
    };

    // 拖拽经过
    const handleDragOver = (e: React.DragEvent, targetItem: ParamItem) => {
      e.preventDefault();
      if (!draggedItem) return;
      const targetId = getParamItemId(targetItem);
      const targetRect = e.currentTarget.getBoundingClientRect();
      const targetMiddleY = targetRect.top + targetRect.height / 2;
      const position = e.clientY < targetMiddleY ? 'above' : 'below';
      if (
        draggedItem.order !== targetItem.order &&
        (dropTargetId !== targetId || dropPosition !== position)
      ) {
        setDropTargetId(targetId);
        setDropPosition(position);
      }
    };

    // 拖拽离开
    const handleDragLeave = (e: React.DragEvent) => {
      const relatedTarget = e.relatedTarget as Element;
      if (!e.currentTarget.contains(relatedTarget)) {
        setDropTargetId(null);
        setDropPosition(null);
      }
    };

    // 拖拽放置
    const handleDrop = (e: React.DragEvent, targetItem: ParamItem) => {
      e.preventDefault();
      if (!draggedItem || draggedItem.order === targetItem.order) {
        setDropTargetId(null);
        setDropPosition(null);
        return;
      }
      const updatedItems = [...paramItems];
      const sourceIndex = updatedItems.findIndex(
        item => item.nodeId === draggedItem.nodeId && item.widgetIndex === draggedItem.widgetIndex
      );
      const targetIndex = updatedItems.findIndex(
        item => item.nodeId === targetItem.nodeId && item.widgetIndex === targetItem.widgetIndex
      );
      if (sourceIndex !== -1 && targetIndex !== -1) {
        const [movedItem] = updatedItems.splice(sourceIndex, 1);
        // 根据dropPosition直接确定插入位置
        let insertIndex;
        if (dropPosition === 'below') {
          // 插入到目标元素之后
          insertIndex = targetIndex + 1;
        } else {
          // 插入到目标元素之前
          insertIndex = targetIndex;
        }
        updatedItems.splice(insertIndex, 0, movedItem);
        const reorderedItems = updatedItems.map((item, index) => ({
          ...item,
          order: index,
        }));
        setParamItems(reorderedItems);
      }
      setDropTargetId(null);
      setDropPosition(null);
    };

    // 导出应用
    const handleExport = async () => {
      if (selectedNodes.length === 0) {
        toast({
          title: '请先选择节点',
          variant: 'destructive',
        });
        return;
      }
      if (!appName.trim()) {
        toast({
          title: '请输入应用名称',
          variant: 'destructive',
        });
        return;
      }
      if (!appDescription.trim()) {
        toast({
          title: '请输入应用介绍',
          variant: 'destructive',
        });
        return;
      }
      if (!baseModel) {
        toast({
          title: '请选择基础模型',
          variant: 'destructive',
        });
        return;
      }
      if (!coverImage) {
        toast({
          title: '请上传封面图',
          variant: 'destructive',
        });
        return;
      }
      if (!isEditMode && !workflowData) {
        toast({
          title: '工作流数据不完整',
          variant: 'destructive',
        });
        return;
      }
      try {
        setIsPublishing(true);
        // 新增：通过 postMessage 请求 getWorkflowWithOutput
        const graphData = await new Promise((resolve, reject) => {
          const handleMessage = (event: MessageEvent) => {
            if (
              event.data &&
              event.data.type === 'functionResult' &&
              event.data.method === 'getWorkflowWithOutput'
            ) {
              window.removeEventListener('message', handleMessage);
              resolve(event.data.result);
            }
          };
          window.addEventListener('message', handleMessage);
          postMessage('getWorkflowWithOutput');
          setTimeout(() => {
            window.removeEventListener('message', handleMessage);
            reject(new Error('获取工作流数据超时'));
          }, 5000);
        });
        // 其余逻辑不变，调用 alickSaveWorkflow
        await alickSaveWorkflow(graphData);
        setIsPublishing(false);
      } catch {
        setIsPublishing(false);
      }
    };

    // 新增：alickSaveWorkflow 处理 process_transform
    const alickSaveWorkflow = async (graphData: any) => {
      const process_transforms: any[] = [];
      if (graphData && graphData.output) {
        const filter_process_transform = Object.entries(graphData.output).filter(
          ([key, item]: [string, any]) =>
            item.inputs &&
            item.inputs.model_version_id !== undefined &&
            key &&
            !item.class_type?.toLowerCase().includes('bizyair')
        );
        const possibleWidgetNamesVal = await possibleWidgetNames();
        filter_process_transform.forEach(([, item]: [string, any]) => {
          const otherFieldKeys = Object.keys(item.inputs).filter(inputKey =>
            possibleWidgetNamesVal.includes(inputKey)
          );
          const otherFieldVals = Object.keys(item.inputs).filter(
            inputVal => inputVal.search('model_version_id') !== -1
          );
          otherFieldKeys.forEach((ele, index) => {
            const key = otherFieldVals[index];
            const field_value = item.inputs[key];
            if (field_value) {
              process_transforms.push({
                node_id: item._meta.id,
                field_name: ele,
                node_type: item._meta.class_type,
                class_type: item.class_type,
                field_value,
              });
            }
          });
        });
      }
      // 准备封面图URL
      const coverUrls = coverImage ? [coverImage] : [];
      // 确保选中节点的widgets中的options属性完整
      const enhancedNodes = selectedNodes.map(node => {
        return {
          ...node,
          widgets: node.widgets.map(widget => {
            return widget;
          }),
        };
      });

      // 准备参数排序
      const orderParams = paramItems.map(item => ({
        nodeId: item.nodeId,
        widgetIndex: item.widgetIndex,
        order: item.order,
      }));
      const webAppPromptContent = (graphData as any).output;
      const publishParams: any = {
        name: appName,
        base_model: baseModel,
        intro: appDescription,
        public: isPublic,
        cover_urls: coverUrls,
        draft_id: Number(draftId),
        content_key: 'workflow.json',
        checksum: checksum,
        md5_hash: md5Hash,
        web_app_prompt_content: webAppPromptContent,
        nodes: enhancedNodes,
        paramOrder: orderParams,
        process_transforms: process_transforms, // 添加 process_transforms 字段
        auto_create_workflow: isAutoCreateWorkflow,
      };
      if (
        workflowData &&
        typeof workflowData.workflow_id !== 'undefined' &&
        workflowData.workflow_id !== null
      ) {
        publishParams.workflow_id = Number(workflowData.workflow_id);
      }

      const validationResult = await validateWorkflowWithChecksum(draftId as string, enhancedNodes);
      if (!validationResult.isValid) {
        toast({
          title: '检测到您在上次成功运行后修改了工作流，为保证发布质量，请重新运行一次。',
          variant: 'destructive',
          duration: 1000,
        });
        return;
      }
      if (!checksum) {
        if (validationResult.runChecksum !== validationResult.checksum) {
          toast({
            title: '检测到您在上次成功运行后修改了工作流，为保证发布质量，请重新运行一次。',
            variant: 'destructive',
            duration: 1000,
          });
          return;
        } else {
          publishParams.checksum = validationResult.runChecksum;
        }
      }
      // 如果是编辑模式，添加应用ID和version_id
      if (isEditMode && appInfo && appInfo.id) {
        publishParams.id = appInfo.id;
        publishParams.version_id = appInfo.id;
        if (appInfo.bizy_model_id) {
          publishParams.bizy_model_id = appInfo.bizy_model_id;
        }
      }

      // 发布AI应用
      const result = await publishAIApp(publishParams);

      if (result && result.data) {
        toast({
          title: isEditMode ? '更新成功' : '发布成功',
          description: isEditMode ? `已更新应用：${appName}` : `已发布应用：${appName}`,
          className: 'bg-green-500/60 text-white border-green-600',
          duration: 1000,
        });

        // 重置所有状态并关闭导出模式
        resetAllStates();
        postMessage('toggleExportMode', { enable: false });
        onClose();
        const webappId = result.data.id;
        // 仅在拿到 id 时弹出通知并跳转
        if (webappId) {
          setTimeout(async () => {
            const vConfirmRes = await vConfirm(
              isEditMode ? 'AI应用已更新成功!' : 'AI应用已发布成功!',
              {
                confirmText: '前往查看',
                isClickMode: false,
                showCancel: !isEditMode,
              }
            );
            if (vConfirmRes) {
              router.replace(`/community/app/${webappId}`);
            }
          }, 1000);
        }
      } else {
        throw new Error(result?.message || (isEditMode ? '更新失败' : '发布失败'));
      }
    };

    // 聚焦到节点（只聚焦，不高亮）
    const handleFocusNode = (nodeId: string) => {
      // console.log('ExportDialog handleFocusNode', nodeId);
      // 通过iframeRef发送消息到iframe
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'callMethod',
            method: 'focusNodeOnly',
            params: { nodeId: nodeId },
          },
          '*'
        );
      }
    };

    // 清空选中的节点
    const clearSelectedNodes = () => {
      setSelectedNodes([]);
      setParamItems([]);
      setParamSelectorChecked({});
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: 'callMethod',
            method: 'clearExportNodes',
            params: {},
          },
          '*'
        );
      }
    };

    // 重置所有状态
    const resetAllStates = () => {
      // 清除选中的节点和参数
      setSelectedNodes([]);
      setParamItems([]);
      postMessage('clearExportNodes');

      // 重置应用信息
      setAppName('');
      setAppDescription('');
      setCoverImage(undefined);
      setBaseModel('');
      setIsPublic(true);
      setIsAutoCreateWorkflow(false);
      setIsUploading(false);

      // 重置步骤
      setCurrentStep(1);

      // 重置编辑状态
      setEditingParamName(null);
      setDraggedItem(null);
      setDropTargetId(null);
      setDropPosition(null);

      // 重置参数选择状态
      setParamSelectorChecked({});
      // 清除全局封面状态
      setCoverImageUrl(null);
    };

    // 下一步
    const goToNextStep = async () => {
      // 校验运行状态
      if (draftId) {
        // if (draftId && !isEditAppMode) {
        try {
          const res = await clientFetch(`/x/v1/comfy/draft/${draftId}/detail`);
          const { run_succeed_at, save_at } = res.data || {};
          if (!run_succeed_at) {
            toast({
              title: '您需要至少成功运行一次此工作流才能发布。',
              variant: 'destructive',
              duration: 1000,
            });
            return;
          }

          if (!isEditAppMode && new Date(save_at) > new Date(run_succeed_at)) {
            toast({
              title: '检测到您在上次成功运行后修改了工作流，为保证发布质量，请重新运行一次。',
              variant: 'destructive',
              duration: 1000,
            });
            return;
          }
        } catch {
          toast({
            title: '校验运行状态失败',
            variant: 'destructive',
            duration: 1000,
          });
          return;
        }
      }
      // 每次点击“下一步”时，算 openChecksum 再比较
      const currentWorkflow: any = await new Promise((resolve, reject) => {
        const handleMessage = (event: MessageEvent) => {
          if (
            event.data &&
            event.data.type === 'functionResult' &&
            event.data.method === 'getWorkflowNotSave'
          ) {
            window.removeEventListener('message', handleMessage);
            resolve(event.data.result);
          }
        };
        window.addEventListener('message', handleMessage);
        postMessage('getWorkflowNotSave', {});
        setTimeout(() => {
          window.removeEventListener('message', handleMessage);
          reject(new Error('getWorkflowNotSave timeout'));
        }, 5000);
      });
      // console.log('currentWorkflow的', currentWorkflow);
      const hashObj = await (async () => {
        const file = new File([JSON.stringify(currentWorkflow)], 'workflow.json', {
          type: 'application/json',
        });
        return calculateHash(file);
      })();
      const currentOpenChecksum = hashObj.sha256sum;

      if (isEditAppMode && currentOpenChecksum !== runChecksum) {
        toast({
          title: '检测到您对工作流进行了修改，为保证发布质量，请重新运行一次。',
          variant: 'destructive',
          duration: 1000,
        });
        return;
      }
      if (paramItems.length === 0) {
        toast({
          title: '请先选择至少一个节点',
          variant: 'destructive',
          duration: 1000,
        });
        return;
      }
      setCurrentStep(2);
    };

    // 上一步
    const goToPreviousStep = () => {
      setCurrentStep(1);
    };

    // 如果对话框未打开，不渲染任何内容
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-start pointer-events-none">
        {/* 发布AI应用主内容 */}
        <div
          ref={dialogRef}
          className="bg-gray-900 shadow-lg overflow-hidden flex flex-col transition-all duration-300 pointer-events-auto mt-14"
          style={{ width: `${sidebarWidth}px`, height: 'calc(100% - 3.5rem)' }}
        >
          {/* 标题栏 */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
            <h2 className="text-white font-medium">{isEditMode ? '编辑AI应用' : '发布AI应用'}</h2>
            {/* {!isEditAppMode && ( */}
            <button className="text-gray-400 hover:text-white focus:outline-none" onClick={onClose}>
              <X size={20} />
            </button>
            {/* )} */}
          </div>

          {/* 步骤指示器 */}
          <div className="flex items-center px-4 py-3 border-b border-gray-700">
            <div className="flex items-center space-x-2 flex-1">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep === 1 ? 'bg-purple-600' : 'bg-gray-700'} text-white`}
              >
                1
              </div>
              <span className={`text-sm ${currentStep === 1 ? 'text-white' : 'text-gray-400'}`}>
                输入节点
              </span>
            </div>

            <div className="flex-1 h-0.5 bg-gray-700 mx-2" />

            <div className="flex items-center space-x-2 flex-1">
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-full ${currentStep === 2 ? 'bg-purple-600' : 'bg-gray-700'} text-white`}
              >
                2
              </div>
              <span className={`text-sm ${currentStep === 2 ? 'text-white' : 'text-gray-400'}`}>
                应用信息
              </span>
            </div>
          </div>

          {/* 内容区域 */}
          <div className="flex-1 overflow-y-auto p-4 scrollbar-custom">
            {currentStep === 1 ? (
              // 步骤1：输入节点配置
              paramItems.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-gray-300 font-medium">可配置参数</h3>
                    <button
                      className="text-xs text-gray-400 hover:text-white"
                      onClick={clearSelectedNodes}
                    >
                      清空所有
                    </button>
                  </div>

                  <div className="space-y-2">
                    {paramItems.map(item => {
                      const isBeingDragged =
                        draggedItem &&
                        draggedItem.nodeId === item.nodeId &&
                        draggedItem.widgetIndex === item.widgetIndex;

                      const isDropTarget = dropTargetId === getParamItemId(item);

                      return (
                        <div
                          id={getParamItemId(item)}
                          key={getParamItemId(item)}
                          className={`relative bg-gray-800 rounded-md overflow-hidden border transition-all duration-150
                            ${isBeingDragged ? 'opacity-60 border-purple-500 bg-gray-800/80' : 'border-gray-700'} 
                            ${isDropTarget ? 'z-10' : ''}`}
                          draggable
                          onDragStart={e => handleDragStart(e, item)}
                          onDragEnd={handleDragEnd}
                          onDragOver={e => handleDragOver(e, item)}
                          onDragLeave={handleDragLeave}
                          onDrop={e => handleDrop(e, item)}
                        >
                          {/* 放置指示器 - 上方 */}
                          {isDropTarget && dropPosition === 'above' && (
                            <div className="absolute left-0 right-0 top-0 h-0.5 bg-purple-500 z-20"></div>
                          )}

                          {/* 放置指示器 - 下方 */}
                          {isDropTarget && dropPosition === 'below' && (
                            <div className="absolute left-0 right-0 bottom-0 h-0.5 bg-purple-500 z-20"></div>
                          )}

                          <div className="p-2.5">
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center flex-1">
                                <div className="mr-2 cursor-move text-gray-400 hover:text-gray-300">
                                  <GripVertical size={14} />
                                </div>

                                {editingParamName &&
                                editingParamName.nodeId === item.nodeId &&
                                editingParamName.widgetIndex === item.widgetIndex ? (
                                  <Input
                                    className="bg-gray-700 border-gray-600 text-white flex-1 h-7 text-sm"
                                    defaultValue={item.widget.displayName || item.widget.name}
                                    autoFocus
                                    onBlur={e =>
                                      updateParamDisplayName(
                                        item.nodeId,
                                        item.widgetIndex,
                                        e.target.value
                                      )
                                    }
                                    onKeyDown={e => {
                                      if (e.key === 'Enter') {
                                        updateParamDisplayName(
                                          item.nodeId,
                                          item.widgetIndex,
                                          e.currentTarget.value
                                        );
                                      }
                                    }}
                                  />
                                ) : (
                                  <div className="flex items-center flex-1">
                                    <span className="text-white font-medium truncate text-sm">
                                      {item.widget.displayName || item.widget.name}
                                    </span>
                                    <button
                                      className="ml-2 text-gray-400 hover:text-white"
                                      onClick={() =>
                                        startEditingParamName(item.nodeId, item.widgetIndex)
                                      }
                                      title="编辑名称"
                                    >
                                      <Edit2 size={12} />
                                    </button>
                                  </div>
                                )}
                              </div>

                              <button
                                className="text-gray-400 hover:text-red-400 focus:outline-none ml-2"
                                onClick={() => removeWidget(item.nodeId, item.widgetIndex)}
                                title="移除参数"
                              >
                                <X size={14} />
                              </button>
                            </div>

                            <div className="relative">
                              <WidgetRenderer
                                widget={item.widget}
                                disabled={true} // 只用于展示，不允许编辑
                                className="w-full"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-80 text-center">
                  <RefreshCw className="text-gray-500 mb-4 h-12 w-12" />
                  <p className="text-gray-300 font-medium mb-2">
                    请先在右侧列表中勾选您需要导出的节点，被选中的节点在画布上会高亮为紫色。
                    您还可以：
                  </p>
                  <p className="text-sm text-gray-500">
                    ● 点击列表中的节点名称，快速在画布上查看该节点
                  </p>
                  <p className="text-sm text-gray-500">
                    ● 点击画布上的节点，快速在右侧列表找到其参数。
                  </p>
                  <p className="text-sm text-gray-500">选择完成后，点击 [下一步] 按钮继续</p>
                </div>
              )
            ) : (
              // 步骤2：应用信息 - 修改为匹配截图布局
              <div className="space-y-4">
                {/* 应用名称 - 添加应用名称输入 */}
                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-gray-300 font-medium">应用名称</label>
                    <span className="text-red-500 ml-1">*</span>
                  </div>
                  <Input
                    className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-gray-300"
                    value={appName}
                    onChange={e => setAppName(e.target.value)}
                    placeholder="请输入应用名称"
                  />
                </div>

                {/* 封面图上传 */}
                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-gray-300 font-medium">封面图片</label>
                    <span className="text-red-500 ml-1">*</span>
                  </div>
                  <div className="mt-2">
                    <VUploadImage
                      modelValue={coverImage}
                      onChange={value => {
                        // 如果是blob URL（临时预览），说明正在上传
                        if (value && value.startsWith('blob:')) {
                          setIsUploading(true);
                        }
                        setCoverImage(value);
                      }}
                      onDone={() => {
                        // 上传完成
                        setIsUploading(false);
                      }}
                      uploadType="both"
                      className={`mt-2 ${!coverImage ? 'border-dashed border-gray-600' : 'border-purple-500'} ${!coverImage ? '' : 'border'} rounded-md`}
                    />
                  </div>
                </div>

                {/* 应用介绍或使用方法 */}
                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-gray-300 font-medium">使用指南</label>
                    <span className="text-red-500 ml-1">*</span>
                  </div>
                  <div className="mt-2">
                    <MarkdownEditor value={appDescription} onChange={setAppDescription} />
                  </div>
                </div>

                {/* 基础模型 */}
                <div className="space-y-1">
                  <div className="flex items-center">
                    <label className="block text-gray-300 font-medium">基础模型</label>
                    <span className="text-red-500 ml-1">*</span>
                  </div>
                  <div className="mt-2">
                    <Select value={baseModel} onValueChange={value => setBaseModel(value)}>
                      <SelectTrigger className="w-full bg-gray-800 border border-gray-700 text-gray-300">
                        <SelectValue placeholder="请选择基础模型" />
                      </SelectTrigger>
                      <SelectContent position="popper" side="top" align="start">
                        {baseModelTypes.map(model => (
                          <SelectItem key={model.value} value={model.value}>
                            {model.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* 公开可见开关 - 修改为截图样式 */}
                <div className="flex items-center justify-between pt-3">
                  <div>
                    <h3 className="text-gray-300 font-medium">公开可见</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      开启后，其他用户可以发现并使用您的应用
                    </p>
                  </div>
                  <div
                    className={`w-12 h-6 rounded-full cursor-pointer flex items-center transition-colors duration-200 ${isPublic ? 'bg-purple-600' : 'bg-gray-600'}`}
                    onClick={() => setIsPublic(!isPublic)}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${isPublic ? 'translate-x-6' : 'translate-x-1'}`}
                    />
                  </div>
                </div>

                {/* 同步发布工作流开关 */}
                {(!isEditMode || !(appInfo && appInfo.ref_workflow_id > 0)) && (
                  <div className="flex items-center justify-between pt-3">
                    <div>
                      <h3 className="text-gray-300 font-medium">同步发布工作流</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        开启后，会自动创建一个对应的工作流
                      </p>
                    </div>
                    <div
                      className={`w-12 h-6 rounded-full cursor-pointer flex items-center transition-colors duration-200 ${
                        isAutoCreateWorkflow ? 'bg-purple-600' : 'bg-gray-600'
                      }`}
                      onClick={() => setIsAutoCreateWorkflow(!isAutoCreateWorkflow)}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${
                          isAutoCreateWorkflow ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* 参数预览区域已移除 */}
              </div>
            )}
          </div>

          {/* 底部操作栏 */}
          <div className="p-4 border-t border-gray-700">
            {currentStep === 1 ? (
              <Button
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                onClick={goToNextStep}
                disabled={paramItems.length === 0}
              >
                下一步 <ArrowRight size={16} className="ml-1" />
              </Button>
            ) : (
              <div className="flex space-x-3">
                <Button
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white"
                  onClick={goToPreviousStep}
                >
                  <ChevronLeft size={16} className="mr-1" /> 上一步
                </Button>
                <Button
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={handleExport}
                  disabled={
                    isPublishing ||
                    isUploading ||
                    !appName.trim() ||
                    !appDescription.trim() ||
                    !baseModel ||
                    !coverImage
                  }
                >
                  {isUploading ? (
                    <>
                      <span className="mr-2">上传中...</span>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    </>
                  ) : isPublishing ? (
                    <>
                      <span className="mr-2">{isEditMode ? '更新中' : '发布中'}</span>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    </>
                  ) : (
                    <>
                      {isEditMode ? '更新应用' : '发布应用'} <Send size={16} className="ml-1" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
        {/* 参数选择侧栏，绝对定位在主内容右侧，确保可点击 */}
        {paramSelectorOpen && (
          <div
            className="absolute top-14 z-[60] pointer-events-auto"
            style={{
              left: `${sidebarWidth}px`,
              height: 'calc(100% - 3.5rem)',
            }}
          >
            <ParamSelectorDialog
              isOpen={paramSelectorOpen}
              loading={paramSelectorLoading}
              params={(() => {
                const mappedParams = availableParams.map(param => {
                  const checked = !!paramSelectorChecked[param.nodeId + '-' + param.widgetName];
                  return { ...param, checked };
                });
                return mappedParams;
              })()}
              onChange={handleParamSelectorChange}
              onClose={() => setParamSelectorOpen(false)}
              onFocusNode={handleFocusNode}
              highlightedNodeId={highlightedNodeId}
              onToggleCollapse={() => setParamSelectorCollapsed(!paramSelectorCollapsed)}
              isCollapsed={paramSelectorCollapsed}
            />
          </div>
        )}
      </div>
    );
  }
);
ExportDialog.displayName = 'ExportDialog';
export default ExportDialog;
