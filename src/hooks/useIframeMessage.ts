// import { useEffect, useRef, useState } from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/use-toast';
import { useTaskStore } from '@/store/taskStore';
import { clientFetch } from '@/utils/clientFetch';
import { calculateHash } from '@/components/common/upload/computeHash';
import { vConfirm } from '@/components/vConfirm';
import { imageToOss } from '@/components/common/upload/imageToOss';
import { possibleWidgetNames } from '@/utils/maps';

export const useIframeMessage = (
  iframeSrc: string,
  workflowId: string | null,
  setShowRightSidebar: (show: boolean) => void
) => {
  const [iframeReady, setIframeReady] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  //   const { postMessage, setWorkflowJsonName } = useTaskStore();
  const { postMessage } = useTaskStore();

  // 保存工作流到OSS
  const alickSaveWorkflow = async (workflow: any, type: number = 0) => {
    let node_num = 0;
    if (workflow.nodes && workflow.nodes.length) {
      node_num = workflow.nodes.length;
    }
    const hashObj = await calculateHash(
      new File([JSON.stringify(workflow)], 'workflow.json', { type: 'application/json' })
    );
    const checksum = hashObj.sha256sum;

    if (checksum == sessionStorage.getItem('workflowHash')) return;
    sessionStorage.setItem('workflowHash', checksum);
    const file = new File([JSON.stringify(workflow)], 'workflow.json', {
      type: 'application/json',
    });
    const res = await imageToOss(file, 'drafts');
    await clientFetch(`/x/v1/comfy/draft/${workflowId}/save`, {
      method: 'PUT',
      body: {
        content_key: res.ossTokenFile.object_key,
        node_num,
        checksum,
        type,
      },
    });
    return res;
  };

  // 处理不同类型的消息
  const handleMessageTypes = {
    saveWorkflow: async (data: any) => {
      const { downloadJson } = await import('@/utils/downloadJson');
      downloadJson(data.result);
    },

    saveApiJson: async (data: any) => {
      const { downloadJson } = await import('@/utils/downloadJson');
      downloadJson(data.result);
    },

    getWorkflow: async (data: any) => {
      await alickSaveWorkflow(data.result, 0);
      toast({
        title: '保存成功',
        className: 'bg-green-500/60 text-white border-green-600',
        duration: 3000,
      });
    },

    runWorkflow: async (data: any) => {
      const prompt = data.result.prompt;
      if (prompt && prompt.error) return;
      if (prompt && prompt.node_errors && Object.keys(prompt.node_errors).length > 0) return;

      await alickSaveWorkflow(data.result.workflow, 2);
      const jsonWorkflow = data.result.jsonWorkflow;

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

      console.log('process_transform:', process_transform);

      await clientFetch('/w/v1/comfy/task/create', {
        method: 'POST',
        body: {
          client_id: sessionStorage.getItem('LCLink') as string,
          draft_id: Number(workflowId),
          prompt_content: jsonWorkflow,
          process_transform,
        },
      });
      setShowRightSidebar(true);
    },

    progress_info_change: (data: any) => {
      const state = useTaskStore.getState();
      const stateTaskList = state.tasksList;
      const index = stateTaskList.findIndex((task: any) => task.id === data.result.task_id);
      if (index !== -1) {
        stateTaskList[index].progress_info = data.result;
        state.setTasksList(stateTaskList);
      }
    },

    toPublish: async (data: any) => {
      const res = await clientFetch(`/x/v1/comfy/draft/${workflowId}/detail`);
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
          router.push(`/publish?workflowid=${workflowId}`);
        }
        return;
      }

      const hashObj = await calculateHash(
        new File([JSON.stringify(data.result)], 'workflow.json', {
          type: 'application/json',
        })
      );
      if (hashObj.sha256sum != res.data.checksum) {
        const isConfirm = await vConfirm('工作流未保存，是否保存？', {
          confirmText: '保存工作流并发布',
          cancelText: '再想想',
        });
        if (isConfirm) {
          await alickSaveWorkflow(data.result, 2);
          router.push(`/publish?workflowid=${workflowId}`);
        }
      } else {
        router.push(`/publish?workflowid=${workflowId}`);
      }
    },

    graphToPrompt: async (data: any) => {
      const workflow = data.result.workflow;
      if (!workflow) {
        toast({
          title: '转换失败',
          description: '工作流数据无效',
          className: 'bg-red-500/60 text-white border-red-600',
          duration: 3000,
        });
        return;
      }

      const json = JSON.stringify(workflow, null, 2);
      const response = await clientFetch('/special/comfy/node_converter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Iframe-Src': iframeSrc,
        },
        body: json,
      });

      if (response && response.data) {
        toast({
          title: '转换成功',
          description: '已成功转换为BizyAir节点',
          className: 'bg-green-500/60 text-white border-green-600',
          duration: 3000,
        });
        postMessage('loadGraphData', {
          json: response.data,
          clear: true,
          center: false,
          workflow_name: 'convert_test',
        });
      }
    },
  };

  return {
    iframeReady,
    iframeLoaded,
    setIframeReady,
    setIframeLoaded,
    handleMessageTypes,
  };
};
