import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2, Plus, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { clientFetch } from '@/utils/clientFetch';
import { useToast } from '@/components/ui/use-toast';
import { vConfirm } from '@/components/vConfirm';
// import { vAlert } from '@/components/vAlert';
import VUploadImage from '@/components/common/upload/vUploadImage';
import MarkdownEditor from '@/components/common/markdown/Index';
import UploadModule from '@/components/common/upload';
import { useTaskStore } from '@/store/taskStore';
import { useRouter, useSearchParams } from 'next/navigation';
import { calculateHash } from '@/components/common/upload/computeHash';
import { useWorkflowInfoStore } from '@/store/workflowInfoStore';

interface Version {
  id?: string;
  version: string;
  base_model: string;
  intro: string;
  public: boolean;
  cover_urls: string[];
  sign: string;
  path: string;
  progress?: number;
  speed?: string;
  fileName?: string;
  versionError?: boolean;
  baseModelError?: boolean;
  imageError?: boolean;
  coverError?: boolean;
  filePathError?: boolean;
  isExternallyCompleted?: boolean;
  isUploading?: boolean;
}

interface FormData {
  name: string;
  type?: string;
  nameError?: boolean;
  versions: Version[];
}

interface PublishWorkflowDialogProps {
  isOpen: boolean;
  onClose: () => void;
  workflowId?: string;
  modelId?: string;
  onRun?: () => Promise<void>;
  onPublishSuccess?: () => void;
  frozen?: boolean;
  refreshDetail?: () => Promise<void>;
  iframeRef?: React.RefObject<HTMLIFrameElement>;
  detail?: any;
  isEdit?: boolean;
  runChecksum?: string;
}

export default function PublishWorkflowDialog({
  isOpen,
  onClose,
  // workflowId,
  modelId,
  // onPublishSuccess,
  iframeRef,
  detail,
  isEdit = false,
  runChecksum,
}: PublishWorkflowDialogProps) {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const workflowId = searchParams?.get('id');
  const router = useRouter();
  const [activeTabValue, setActiveTabValue] = useState('0');
  const [showLoading, setShowLoading] = useState(false);
  const [hasDraftId, setHasDraftId] = useState<boolean>(false);
  const { checksum, md5Hash } = useWorkflowInfoStore();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    versions: [
      {
        version: 'v1.0',
        base_model: '',
        intro: '',
        public: false,
        cover_urls: [],
        sign: '',
        path: '',
      },
    ],
  });
  const [baseModelOptions, setBaseModelOptions] = useState<any[]>([]);
  const { coverImageUrl, setCoverImageUrl, getWorkflow } = useTaskStore();
  const [collapsed, setCollapsed] = useState(false);
  const [latestWorkflow, setLatestWorkflow] = useState<any>(null);
  const [workflowUpdated, setWorkflowUpdated] = useState(false);

  // 获取基础模型类型
  const getBaseModel = async () => {
    const res = await clientFetch('/special/community/base_model_types');
    setBaseModelOptions(res.data);
  };
  // 监听store中的封面图片变化，自动设置到第一个版本
  useEffect(() => {
    if (coverImageUrl && formData.versions.length > 0) {
      updateVersion(0, 'cover_urls', [coverImageUrl]);
      updateVersion(0, 'coverError', false);
    }
  }, [coverImageUrl, formData.versions.length]);
  // 监听checksum变化，更新版本中的sign
  useEffect(() => {
    if (checksum && formData.versions.length > 0) {
      formData.versions.forEach((_, index) => {
        console.log(checksum, 'checksum111');

        updateVersion(index, 'sign', checksum);
      });
    }
  }, [checksum]);

  //关闭时清除全局封面状态
  useEffect(() => {
    if (!isOpen) {
      setCoverImageUrl(null);
    }
    return () => {
      setCoverImageUrl(null);
    };
  }, [isOpen, setCoverImageUrl]);

  // 获取工作流详情
  const getWorkflowDetail = async () => {
    if (modelId) {
      // 编辑模式：直接用modelId请求bizy_models接口
      try {
        const modelRes = await clientFetch(`/x/v1/bizy_models/${modelId}/detail?source=my`);
        const modelData = modelRes.data?.data || modelRes.data;
        setFormData(prev => ({
          ...prev,
          name: modelData.name || '',
          versions:
            modelData.versions && modelData.versions.length > 0
              ? modelData.versions.map((v: any) => ({
                  id: v.id,
                  version: v.version || 'v1.0',
                  base_model: v.base_model || '',
                  intro: v.intro || '',
                  public: v.public ?? false,
                  cover_urls: v.cover_urls || [],
                  // sign: v.sign || '',
                  sign: checksum || v.sign || '',
                  path: v.path || '',
                  isExternallyCompleted: true,
                }))
              : [
                  {
                    version: 'v1.0',
                    base_model: '',
                    intro: '',
                    public: false,
                    cover_urls: [],
                    sign: '',
                    path: '',
                    isExternallyCompleted: false,
                  },
                ],
        }));
        setHasDraftId(true);
      } catch (error) {
        console.error('获取工作流详情失败:', error);
      }
    } else if (workflowId) {
      // 发布模式：用workflowId请求draft接口，自动回显当前画布的工作流文件
      const draftRes = await clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`);
      const draftData = draftRes.data || {};
      if (draftData.content_key) {
        // 1. 回显
        let checksum = draftData.checksum || '';
        if (!checksum && iframeRef?.current?.contentWindow) {
          const workflowData = await new Promise(resolve => {
            const handleMessage = (event: MessageEvent) => {
              if (
                event.data &&
                event.data.type === 'functionResult' &&
                event.data.method === 'getWorkflow'
              ) {
                window.removeEventListener('message', handleMessage);
                resolve(event.data.result);
              }
            };
            window.addEventListener('message', handleMessage);
            if (iframeRef.current?.contentWindow) {
              iframeRef.current.contentWindow.postMessage(
                {
                  type: 'callMethod',
                  method: 'getWorkflow',
                  params: {},
                },
                '*'
              );
            }
          });
          const hashObj = await calculateHash(
            new File([JSON.stringify(workflowData)], 'workflow.json', { type: 'application/json' })
          );
          checksum = hashObj.sha256sum;
        }
        updateVersion(0, 'sign', checksum);
        updateVersion(0, 'path', 'workflow.json');
        updateVersion(0, 'isExternallyCompleted', true);
      }
      setHasDraftId(true);
    } else {
      setHasDraftId(false);
    }
  };
  useEffect(() => {
    if (isOpen) {
      getWorkflowDetail();
      getBaseModel();
    }
    // eslint-disable-next-line
  }, [isOpen, workflowId, modelId]);

  // 监听 detail 变化，更新运行后的工作流内容
  useEffect(() => {
    if (detail && detail.latestWorkflow && detail.workflowUpdated) {
      setLatestWorkflow(detail.latestWorkflow);
      setWorkflowUpdated(true);
    }
  }, [detail]);

  // 进入/退出发布模式时，使用iframeRef通信
  useEffect(() => {
    if (!iframeRef?.current?.contentWindow) return;
    const iframe = iframeRef.current;
    const msg = {
      type: 'callMethod',
      method: 'toggleExportMode',
      params: { enable: isOpen, isworkflow: true },
    };
    iframe.contentWindow?.postMessage(msg, '*');
    return () => {
      iframe.contentWindow?.postMessage(
        {
          type: 'callMethod',
          method: 'toggleExportMode',
          params: { enable: false },
        },
        '*'
      );
    };
  }, [isOpen, iframeRef]);
  useEffect(() => {
    if (!isOpen || !isEdit) return;
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'collapsePublishWorkflowDialog') {
        setCollapsed(true);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isOpen, isEdit]);

  // 添加版本
  const addVersion = () => {
    const newVersion: Version = {
      version: '',
      base_model: '',
      intro: '',
      public: false,
      cover_urls: [],
      sign: '',
      path: '',
    };
    setFormData(prev => ({
      ...prev,
      versions: [...prev.versions, newVersion],
    }));
    setActiveTabValue(formData.versions.length.toString());
  };
  // 删除版本
  const deleteVersion = async (index: number) => {
    if (formData.versions.length === 1) {
      toast({
        variant: 'destructive',
        title: '错误',
        description: '至少需要保留一个版本',
        duration: 1000,
      });
      return;
    }
    const res = await vConfirm('确定要删除这个版本吗？');
    if (res) {
      setFormData(prev => ({
        ...prev,
        versions: prev.versions.filter((_, i) => i !== index),
      }));
      setActiveTabValue('0');
    }
  };
  // 更新版本数据
  const updateVersion = (index: number, field: keyof Version, value: any) => {
    setFormData(prev => ({
      ...prev,
      versions: prev.versions.map((version, i) =>
        i === index ? { ...version, [field]: value, [`${field}Error`]: false } : version
      ),
    }));
  };

  // 检查是否有任何版本正在上传
  const isAnyVersionUploading = () => {
    return formData.versions.some(version => version.isUploading === true);
  };
  // 验证表单
  const validateForm = () => {
    let isValid = true;
    if (!formData.name) {
      setFormData(prev => ({ ...prev, nameError: true }));
      toast({
        variant: 'destructive',
        title: '错误',
        description: '请输入工作流名称',
        duration: 1000,
      });
      isValid = false;
    }

    formData.versions.forEach((version, index) => {
      if (!version.version) {
        updateVersion(index, 'versionError', true);
        toast({
          variant: 'destructive',
          title: '错误',
          description: `请输入版本 ${index + 1} 的版本名称`,
          duration: 1000,
        });
        setActiveTabValue(index.toString());
        isValid = false;
      }
      if (!version.base_model) {
        updateVersion(index, 'baseModelError', true);
        toast({
          variant: 'destructive',
          title: '错误',
          description: `请选择版本 ${index + 1} 的基础模型`,
          duration: 1000,
        });
        setActiveTabValue(index.toString());
        isValid = false;
      }
      if (!version.cover_urls || !version.cover_urls[0]) {
        updateVersion(index, 'coverError', true);
        toast({
          variant: 'destructive',
          title: '错误',
          description: `请上传版本 ${index + 1} 的封面图片`,
          duration: 1000,
        });
        setActiveTabValue(index.toString());
        isValid = false;
      }
      if (!version.sign) {
        updateVersion(index, 'filePathError', true);
        toast({
          variant: 'destructive',
          title: '错误',
          description: `请上传版本 ${index + 1} 的工作流文件`,
          duration: 1000,
        });
        setActiveTabValue(index.toString());
        isValid = false;
      }
    });
    return isValid;
  };
  // 保存/发布按钮点击事件
  const handleSubmit = async () => {
    // 校验运行状态
    if (workflowId) {
      try {
        const res = await clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`);
        const { run_succeed_at, save_at, checksum: serverChecksum } = res.data || {};

        // 1. 获取当前画布内容对应的哈希
        let currentCanvasHash = '';
        if (iframeRef?.current?.contentWindow) {
          const workflowData = await new Promise(resolve => {
            const timer = setTimeout(() => {
              resolve(null);
            }, 5000);
            const handleMessage = (event: MessageEvent) => {
              if (
                event.data &&
                event.data.type === 'functionResult' &&
                event.data.method === 'getWorkflowNotSave'
              ) {
                clearTimeout(timer);
                window.removeEventListener('message', handleMessage);
                resolve(event.data.result);
              }
            };
            window.addEventListener('message', handleMessage);
            iframeRef.current?.contentWindow?.postMessage(
              {
                type: 'callMethod',
                method: 'getWorkflowNotSave',
                params: {},
              },
              '*'
            );
          });

          if (workflowData) {
            const hashObj = await calculateHash(
              new File([JSON.stringify(workflowData)], 'workflow.json', {
                type: 'application/json',
              })
            );
            currentCanvasHash = hashObj.sha256sum;
          }
        }
        // 2. 逻辑比对
        // 判定逻辑：必须 [画布哈希存在] 且 [与运行哈希一致] 才算逻辑未变
        const isLogicSynced = currentCanvasHash && runChecksum && currentCanvasHash === runChecksum;

        console.log('🏁 Verification Detail:', {
          current: currentCanvasHash,
          targetRun: runChecksum,
          server: serverChecksum,
          isSynced: isLogicSynced,
        });

        if (!isLogicSynced) {
          // 逻辑已变更，触发正式保存
          getWorkflow();
          // 等待异步保存完成，确保后续校验获取到最新的 save_at
          await new Promise(resolve => setTimeout(resolve, 1000));
          // 重新获取最新的 draft 详情进行时间戳校验
          const latestRes = await clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`);
          const { run_succeed_at: latestRunAt, save_at: latestSaveAt } = latestRes.data || {};
          if (!latestRunAt) {
            toast({
              title: '您需要至少成功运行一次此工作流才能发布。',
              variant: 'destructive',
              duration: 1000,
            });
            return;
          }
          console.log('latestSaveAt', latestSaveAt);
          console.log('latestRunAt', latestRunAt);

          if (new Date(latestSaveAt) > new Date(latestRunAt)) {
            toast({
              title: '为保证发布质量，请重新运行一次工作流。',
              variant: 'destructive',
              duration: 1000,
            });
            return;
          }
        } else {
          // 逻辑未变（可能是 seed、image 变了但 runChecksum 记录了这些变化），直接进入时间校验
          if (!run_succeed_at) {
            toast({
              title: '您需要至少成功运行一次此工作流才能发布。',
              variant: 'destructive',
              duration: 1000,
            });
            return;
          }
          // 如果 currentCanvasHash == runChecksum，说明虽然 save_at 可能大于 run_succeed_at，
          // 但当前的画布内容正是上一次运行成功的那个快照，所以逻辑上是同步的。
          const isLogicSynced = currentCanvasHash === runChecksum;
          if (!isLogicSynced && new Date(save_at) > new Date(run_succeed_at)) {
            toast({
              title: '为保证发布质量，请重新运行一次工作流。',
              variant: 'destructive',
              duration: 1000,
            });
            return;
          }
        }
      } catch (e) {
        console.error('校验运行状态失败:', e);
        toast({
          title: '校验运行状态失败',
          variant: 'destructive',
          duration: 1000,
        });
        return;
      }
    }
    if (!validateForm()) {
      return;
    }
    setShowLoading(true);
    try {
      const submitData = {
        ...formData,
        type: formData.type || 'Workflow',
        sign: checksum,
        md5_hash: md5Hash,
        versions: formData.versions.map(version => ({
          ...version,
          draft_id: hasDraftId ? Number(workflowId) : null,
          cover_urls: version.cover_urls.length ? version.cover_urls : undefined,
          md5_hash: md5Hash,
        })),
      };
      let res: any;
      if (isEdit && modelId) {
        res = await clientFetch(`/x/v1/bizy_models/${modelId}`, {
          method: 'PUT',
          body: submitData,
        });
      } else {
        res = await clientFetch(`/x/v1/bizy_models`, {
          method: 'POST',
          body: submitData,
        });
      }
      setFormData({
        name: '',
        versions: [
          {
            version: 'v1.0',
            base_model: '',
            intro: '',
            public: false,
            cover_urls: [],
            sign: '',
            path: '',
          },
        ],
      });
      setActiveTabValue('0');
      // 修改成功后，提示并自动跳转关闭弹窗
      if (res.code == 20000) {
        toast({
          title: isEdit ? '修改成功' : '发布成功',
          className: 'bg-green-500/60 text-white border-green-600',
          variant: 'default',
          duration: 1000,
        });
        setShowLoading(false);

        // 立即关闭弹窗
        if (onClose) {
          onClose();
        }
        // 2秒后弹出确认并跳转
        setTimeout(async () => {
          if (modelId) {
            const vConfirmRes = await vConfirm('工作流已修改成功!', {
              confirmText: '前往查看',
              isClickMode: false,
            });
            if (vConfirmRes) {
              router.replace(`/community/models/my/${modelId}?type=my`);
            }
          } else {
            const vConfirmRes = await vConfirm('工作流发布成功!', {
              isClickMode: false,
              showCancel: false,
              confirmText: '前往查看',
            });
            if (vConfirmRes) {
              const newId = (res as any)?.data?.id ?? (res as any)?.data?.data?.id;
              if (newId) {
                router.replace(`/community/models/my/${newId}?type=my`);
              }
            }
          }
        }, 1500);
      }
    } catch {
      setShowLoading(false);
    }
  };

  if (!isOpen) return null;

  if (collapsed && isEdit) {
    return (
      <div className="fixed inset-0 z-50 flex items-start pointer-events-none">
        <div
          className="h-full w-16 bg-slate-800 shadow-lg rounded-l-xl flex flex-col items-center justify-center transition-all duration-300 border-l border-gray-700 pointer-events-auto mt-14"
          style={{ maxWidth: 65, height: 'calc(100% - 3.5rem)' }}
        >
          <button
            className="flex items-center justify-center w-8 h-8 mt-2 text-gray-300 hover:text-white focus:outline-none"
            onClick={() => setCollapsed(false)}
            title="展开"
          >
            <ChevronsRight size={22} className="mx-auto" />
          </button>
        </div>
      </div>
    );
  }

  // 未收起时渲染完整内容
  return (
    <div className="fixed inset-0 z-50 flex items-start pointer-events-none">
      <div
        className="bg-gray-900 shadow-lg overflow-hidden flex flex-col transition-all duration-300 pointer-events-auto mt-14"
        style={{ width: 480, height: 'calc(100% - 3.5rem)' }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
          <h2 className="text-white font-medium transition-all duration-300">
            {isEdit ? '编辑工作流' : '发布工作流'}
          </h2>
          {isEdit ? (
            <button
              className="text-gray-400 hover:text-white focus:outline-none"
              onClick={() => setCollapsed(true)}
              title="折叠"
            >
              <ChevronsLeft size={22} />
            </button>
          ) : (
            <button className="text-gray-400 hover:text-white focus:outline-none" onClick={onClose}>
              ×
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-4 bg-gray-900 scrollbar-custom">
          <div className="space-y-4">
            <div>
              <Label htmlFor="workflowName">工作流名称</Label>
              <Input
                id="workflowName"
                value={formData.name}
                onChange={e =>
                  setFormData(prev => ({
                    ...prev,
                    name: e.target.value,
                    nameError: false,
                  }))
                }
                placeholder="请输入工作流名称"
                className={formData.nameError ? 'border-red-500 mt-2' : 'mt-2'}
              />
            </div>
            {/* 版本管理 - 使用自定义按钮 */}
            {formData.versions.length > 0 && (
              <div className="space-y-4 mt-8">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 flex flex-wrap gap-2">
                    {formData.versions.map((version, index) => (
                      <button
                        key={index}
                        onClick={() => setActiveTabValue(index.toString())}
                        className={`${
                          activeTabValue === index.toString()
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        } border-none rounded-md px-3 py-2 text-sm font-medium transition-all whitespace-normal break-words relative flex items-center gap-2`}
                      >
                        <span>{version.version || `版本 ${index + 1}`}</span>
                        {formData.versions.length > 1 && (
                          <Trash2
                            onClick={e => {
                              e.stopPropagation();
                              deleteVersion(index);
                            }}
                            className="h-4 w-4 ml-1 cursor-pointer hover:text-red-500"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    onClick={addVersion}
                    className="flex items-center gap-2 flex-shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    添加版本
                  </Button>
                </div>
                {formData.versions.map((version, index) => (
                  <div
                    key={index}
                    style={{
                      display: activeTabValue === index.toString() ? 'block' : 'none',
                    }}
                  >
                    <div className="p-6 space-y-6 bg-gray-900 rounded-lg border border-gray-800">
                      {/* 版本名称 */}
                      <div>
                        <Label>版本名称</Label>
                        <Input
                          value={version.version}
                          onChange={e => updateVersion(index, 'version', e.target.value)}
                          placeholder="请输入版本名称，如 v1.0"
                          className={version.versionError ? 'border-red-500 mt-2' : 'mt-2'}
                        />
                      </div>
                      {/* 基础模型 */}
                      <div>
                        <Label>基础模型</Label>
                        <div className="mt-2">
                          <Select
                            value={version.base_model}
                            onValueChange={value => {
                              updateVersion(index, 'base_model', value);
                              setFormData(prev => ({
                                ...prev,
                                versions: prev.versions.map((v, i) =>
                                  i === index ? { ...v, baseModelError: false } : v
                                ),
                              }));
                            }}
                          >
                            <SelectTrigger
                              className={version.baseModelError ? 'border-red-500' : ''}
                            >
                              <SelectValue placeholder="请选择基础模型" />
                            </SelectTrigger>
                            <SelectContent>
                              {baseModelOptions.map(option => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      {/* 封面图片 */}
                      <div>
                        <Label>封面图片</Label>
                        <VUploadImage
                          modelValue={version.cover_urls && version.cover_urls[0]}
                          onChange={value => {
                            // 如果是blob URL（临时预览），说明正在上传
                            if (value && value.startsWith('blob:')) {
                              updateVersion(index, 'isUploading', true);
                            }
                            updateVersion(index, 'cover_urls', [value]);
                            updateVersion(index, 'coverError', false);
                          }}
                          onDone={() => {
                            // 上传完成
                            updateVersion(index, 'isUploading', false);
                          }}
                          uploadType="both"
                          className={`mt-2 ${version.coverError ? 'border-red-500 border-2 rounded' : ''}`}
                        />
                      </div>
                      {/* 介绍 */}
                      <div>
                        <Label>工作流介绍</Label>
                        <div className="mt-2">
                          <MarkdownEditor
                            value={version.intro}
                            onChange={value => updateVersion(index, 'intro', value)}
                          />
                        </div>
                      </div>
                      {/* 公开可见 */}
                      <Label className="flex items-center">
                        <Switch
                          checked={version.public}
                          onCheckedChange={checked => updateVersion(index, 'public', checked)}
                        />
                        <span className="ml-2">公开可见</span>
                      </Label>
                      {/* 工作流文件上传 */}
                      <div>
                        <Label>
                          工作流文件
                          {workflowUpdated && latestWorkflow && (
                            <span className="text-green-400 ml-2">工作流已更新</span>
                          )}
                        </Label>
                        <div className="mt-2">
                          <UploadModule
                            accept={'.json'}
                            modelType={'Workflow'}
                            isNoEdit={true}
                            isExternallyCompleted={version.isExternallyCompleted}
                            externalFileName={'workflow.json'}
                            onExternalCancel={() => {
                              updateVersion(index, 'isExternallyCompleted', false);
                              updateVersion(index, 'sign', '');
                              updateVersion(index, 'path', '');
                            }}
                            onSuccess={payload => {
                              updateVersion(index, 'sign', payload.sha256sum);
                              updateVersion(index, 'path', 'workflow.json');
                              updateVersion(index, 'isExternallyCompleted', true);
                              setHasDraftId(false);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {/* 底部操作按钮 */}
                <div className="flex justify-end items-center pt-6 border-t border-gray-800">
                  <Button
                    onClick={handleSubmit}
                    disabled={isAnyVersionUploading() || showLoading}
                    className="flex items-center gap-2 min-w-[120px] rounded-full bg-purple-700 hover:bg-purple-600 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnyVersionUploading()
                      ? '上传中...'
                      : showLoading
                        ? isEdit
                          ? '保存中...'
                          : '发布中...'
                        : isEdit
                          ? '保存修改'
                          : '发布'}
                  </Button>
                </div>
              </div>
            )}
          </div>
          {/* 全屏 Loading 覆盖层 */}
          {showLoading && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-black/30 rounded-lg p-8 flex flex-col items-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                <p className="text-lg font-medium text-white">
                  {isEdit ? '正在保存...' : '正在发布工作流...'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
