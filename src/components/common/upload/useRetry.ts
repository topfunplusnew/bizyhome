import { useRef, useCallback } from 'react';
import { UploadData } from './types';

interface DisableUploadRef {
  current: boolean;
  set: (value: boolean) => void;
}

export function useRetry(
  emitFn: (event: string, payload?: any) => void,
  doUpload: (data: UploadData) => Promise<any>,
  handleUploadSuccess: (data: UploadData) => Promise<void>,
  disableUploadRef: DisableUploadRef
) {
  const retryTimer = useRef<NodeJS.Timeout | null>(null);
  const retryCount = useRef(0);
  const maxRetry = useRef(5);
  const retryData = useRef<UploadData | null>(null);

  const resetRetryState = useCallback(() => {
    if (retryTimer.current) {
      clearTimeout(retryTimer.current);
      retryTimer.current = null;
    }
    retryCount.current = 0;
    retryData.current = null;
  }, []);

  const setupAutoRetry = useCallback(
    (data: UploadData) => {
      resetRetryState();

      retryData.current = {
        ...data,
        autoRetry: true,
      };

      emitFn('uploadInfo', {
        fileName: data.file.name,
        status: '网络错误，准备重试...',
      });

      const retryDelay = Math.min(2000 * Math.pow(2, retryCount.current), 30000);

      retryTimer.current = setTimeout(async () => {
        if (retryCount.current >= maxRetry.current) {
          emitFn('uploadInfo', {
            fileName: data.file.name,
            status: '重试次数过多，请稍后再试',
          });
          disableUploadRef.set(false);
          return;
        }

        retryCount.current++;

        emitFn('uploadInfo', {
          fileName: data.file.name,
          status: `正在重试 (${retryCount.current}/${maxRetry.current})...`,
        });

        try {
          const result = await doUpload(retryData.current as UploadData);

          if (result && result.res && result.res.status === 200) {
            await handleUploadSuccess(retryData.current as UploadData);
            disableUploadRef.set(false);
          }
        } catch (e) {
          // 如果重试失败，继续设置下一次重试
          console.log('重试失败', e);
          setupAutoRetry(retryData.current as UploadData);
        }
      }, retryDelay);
    },
    [emitFn, doUpload, handleUploadSuccess, disableUploadRef, resetRetryState]
  );

  return {
    resetRetryState,
    setupAutoRetry,
  };
}
