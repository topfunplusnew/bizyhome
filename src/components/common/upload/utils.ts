import { STORAGE_KEY_PREFIX } from './constants';
import { UploadState } from './types';

export function preventDefaults(e: Event): void {
  e.preventDefault();
  e.stopPropagation();
}

export const isNetworkError = (errorStr: string): boolean => {
  const networkErrorPatterns = [
    'network error',
    'network timeout',
    'timeout',
    'request failed',
    'connection',
    'offline',
    'disconnected',
    'abort',
    'socket hang up',
    'ECONNRESET',
    'ETIMEDOUT',
    'ENOTFOUND',
    'ENETUNREACH',
  ];

  return networkErrorPatterns.some(pattern => errorStr.toLowerCase().includes(pattern));
};

export const isCredentialExpired = (expiration: string | number): boolean => {
  try {
    if (!expiration) {
      console.warn('过期时间为空，认为已过期');
      return true;
    }

    let expirationTime: number;

    // 处理不同格式的过期时间
    if (typeof expiration === 'number') {
      // 如果是数字，可能是Unix时间戳（秒或毫秒）
      expirationTime = expiration;
      // 如果时间戳看起来像是秒（小于某个阈值），转换为毫秒
      if (expirationTime < 1e12) {
        expirationTime = expirationTime * 1000;
      }
    } else {
      // 如果是字符串，尝试解析
      expirationTime = new Date(expiration).getTime();
    }

    const currentTime = Date.now();
    const timeDiff = expirationTime - currentTime;
    const minutesRemaining = timeDiff / (1000 * 60);

    console.log('凭证过期检查:', {
      expiration: expiration,
      expirationTime: new Date(expirationTime),
      currentTime: new Date(currentTime),
      minutesRemaining: minutesRemaining,
      isExpired: timeDiff < 5 * 60 * 1000,
    });

    // 提前5分钟判断过期
    return timeDiff < 5 * 60 * 1000;
  } catch (e) {
    console.error('判断凭证过期失败', e, '过期时间:', expiration);
    return true;
  }
};

export const calculateSpeed = (
  currentSize: number,
  previousSize: number,
  deltaTime: number
): string => {
  if (deltaTime <= 0) {
    return '';
  }

  const speedInBytes = (currentSize - previousSize) / deltaTime;

  if (speedInBytes >= 1024 * 1024) {
    return `${(speedInBytes / (1024 * 1024)).toFixed(2)} MB/s`;
  } else {
    return `${(speedInBytes / 1024).toFixed(2)} KB/s`;
  }
};

export const saveUploadState = (
  data: Partial<UploadState>,
  currentState: UploadState
): UploadState => {
  try {
    const updatedState = {
      ...currentState,
      ...data,
    };

    const stateToSave = { ...updatedState };

    if (stateToSave.file) {
      stateToSave.fileName = stateToSave.file.name;
      stateToSave.fileSize = stateToSave.file.size;
      delete stateToSave.file;
    }

    if (updatedState.sha256sum) {
      const key = `${STORAGE_KEY_PREFIX}${updatedState.sha256sum}`;
      localStorage.setItem(key, JSON.stringify(stateToSave));
    }

    return updatedState;
  } catch (e) {
    console.error('保存上传状态失败', e);
    return currentState;
  }
};

export const getUploadState = (file: File, sha256sum: string): UploadState | null => {
  try {
    const key = `${STORAGE_KEY_PREFIX}${sha256sum}`;
    const savedState = localStorage.getItem(key);
    if (savedState) {
      const state = JSON.parse(savedState);

      if (state.fileName === file.name && state.fileSize === file.size) {
        return state;
      } else {
        console.warn('文件名或大小不匹配，无法恢复上传');
        clearUploadState(sha256sum);
        return null;
      }
    }
  } catch (e) {
    console.error('获取上传状态失败', e);
  }
  return null;
};

export const clearUploadState = (sha256sum: string): void => {
  try {
    const key = `${STORAGE_KEY_PREFIX}${sha256sum}`;
    localStorage.removeItem(key);
  } catch (e) {
    console.error('清除上传状态失败', e);
  }
};
