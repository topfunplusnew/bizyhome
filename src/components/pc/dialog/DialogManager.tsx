'use client';

import React, { useEffect } from 'react';
import SelectDialog from './SelectDialog';
import { ModelSelectConfig } from './configs/ModelSelectConfig';
import { CommunityConfig } from './configs/CommunityConfig';
import type { BaseWidgetSelectConfig } from './configs/BaseConfig';
import { ActionType } from './configs/BaseConfig';
import { useTaskStore } from '@/store/taskStore';
import { fetchWorkflowJson } from '@/utils/workflowUtils';
import { useDialogState } from '@/store/useDialogStore';
import { useUserStore } from '@/store/userStore';

const configRegistry = new Map<string, BaseWidgetSelectConfig>([
  ['model', new ModelSelectConfig()],
  ['community', new CommunityConfig()],
]);

export default function DialogManager() {
  const { iframeRef, postMessage } = useTaskStore();
  const {
    clearAllCache,
    dialogOpen,
    dialogConfig,
    openDialog: openDialogFromStore,
    closeDialog,
  } = useDialogState();
  const { fetchDictData } = useUserStore();

  // 包装 openDialog，添加配置验证和 fetchDictData
  const openDialog = React.useCallback(
    (widgetType: string, payload: any = {}) => {
      const config = configRegistry.get(widgetType);
      if (!config) {
        console.error(`No config found for widget type: ${widgetType}`);
        return;
      }
      fetchDictData();
      openDialogFromStore(widgetType, payload);
    },
    [openDialogFromStore, fetchDictData]
  );
  useEffect(() => {
    fetchDictData();
  }, [fetchDictData]);
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (
        event.data?.type === 'openWidgetSelect' &&
        event.data?.widgetType !== 'community' &&
        iframeRef?.current &&
        event.source === iframeRef.current.contentWindow
      ) {
        // eslint-disable-next-line prefer-const
        let { widgetType, payload } = event.data;
        console.log('handleMessage', event.data);
        if (Array.isArray(payload?.config?.modelType) && payload.config.modelType.length > 0) {
          payload = {
            ...payload,
            config: {
              ...payload.config,
              modelType: payload.config.modelType.map((v: string) => {
                if (v == 'Lora') v = 'LoRA';
                console.log('v', v);
                return typeof v === 'string' ? v.replace(/^bizyair[_-]?/i, '') : v;
              }),
            },
          };
        }
        openDialog(widgetType, payload);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [iframeRef, openDialog]);

  const handleSelect = async (result: any) => {
    if (!dialogConfig) return;

    const config = configRegistry.get(dialogConfig.widgetType);
    if (!config) return;

    if (result.actionType === ActionType.APPLY_WIDGET) {
      const message = {
        type: 'widgetSelected',
        widgetType: dialogConfig.widgetType,
        payload: {
          nodeId: dialogConfig.nodeId,
          widgetName: dialogConfig.widgetName,
          result: result.data,
        },
      };

      postMessage('widgetSelected', message);
    } else if (result.actionType === ActionType.REPLACE_WORKFLOW) {
      try {
        const version = result.data.version;
        if (!version?.id || !version?.sign) {
          console.error('Missing required parameters for workflow: version.id and version.sign');
          return;
        }
        const workflow = await fetchWorkflowJson(version.id, version.sign);
        postMessage('replaceWorkflow', { workflow });
      } catch (error) {
        console.error('Error fetching workflow:', error);
      }
    } else if (result.actionType === ActionType.ADD_NODE) {
      postMessage('addNode', result.data);
    }

    closeDialog();
    clearAllCache();
  };

  const handleClose = () => {
    closeDialog();
    clearAllCache();
  };

  /** 组件卸载时清空缓存 */
  useEffect(() => {
    return () => {
      clearAllCache();
    };
  }, [clearAllCache]);

  if (!dialogConfig) {
    return null;
  }

  const config = configRegistry.get(dialogConfig.widgetType);
  if (!config) {
    return null;
  }

  return (
    <SelectDialog
      open={dialogOpen}
      widgetType={dialogConfig.widgetType}
      dialogConfig={dialogConfig.config}
      config={config}
      onSelect={handleSelect}
      onClose={handleClose}
    />
  );
}
