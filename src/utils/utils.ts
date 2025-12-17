'use client';

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Cookies from 'js-cookie';
import { useUiStore } from '@/store/uiStore';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 检查字符串是否有效
 * @param value - 需要检查的字符串
 * @param minLength - 字符串的最小长度（可选，默认为 1）
 * @param maxLength - 字符串的最大长度（可选）
 * @returns 如果字符串有效，返回 true；否则返回 false
 */
export function isStringValid(
  value: string | null | undefined,
  minLength: number = 1,
  maxLength?: number
): boolean {
  // 检查是否为 null 或 undefined
  if (value == null) {
    return false;
  }

  // 检查是否为字符串类型
  if (typeof value !== 'string') {
    return false;
  }

  // 检查是否为空字符串
  if (value.trim().length < minLength) {
    return false;
  }

  // 检查是否超过最大长度
  if (maxLength !== undefined && value.length > maxLength) {
    return false;
  }

  return true;
}

export function getPlatform() {
  if (typeof window !== 'undefined') {
    // 客户端检测设备类型
    const userAgent = window.navigator.userAgent;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      userAgent
    );
    return isMobile ? 'wap' : 'pc';
  }

  // 服务端使用环境变量
  return process.env.NEXT_PUBLIC_PLATFORM || 'pc';
}

/**
 * 防抖函数
 * @param func - 需要防抖的函数
 * @param wait - 等待时间（毫秒）
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 300
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function (this: any, ...args: Parameters<T>) {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
}

/**
 * 节流函数
 * @param func - 需要节流的函数
 * @param wait - 等待时间（毫秒）
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 300
): (...args: Parameters<T>) => void {
  let lastTime = 0;

  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now();

    if (now - lastTime >= wait) {
      func.apply(this, args);
      lastTime = now;
    }
  };
}
/**
 * 节流函数Last
 * @param func - 需要节流的函数
 * @param wait - 等待时间（毫秒）
 * @returns 节流后的函数
 */
export function throttleLast<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 300
): (...args: Parameters<T>) => void {
  let lastTime = 0;
  let timer: any = null;
  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now();
    const temp = now - lastTime;
    if (timer) clearTimeout(timer);
    if (temp >= wait) {
      func.apply(this, args);
      lastTime = now;
    } else {
      timer = setTimeout(() => {
        func.apply(this, args);
      }, temp);
    }
  };
}
export function uuid25() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';

  for (let i = 0; i < 25; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    result += chars[randomIndex];
  }

  return result;
}

export function isJsonValid(json: string) {
  try {
    JSON.parse(json);
    return true;
  } catch (e) {
    console.log('isJsonValid error', e);
    return false;
  }
}

export function isWorkflowValid(workflow: any) {
  try {
    // 解析 JSON
    let workflowJson: any;
    if (typeof workflow === 'string') {
      if (!isJsonValid(workflow)) return false;
      workflowJson = JSON.parse(workflow);
    } else if (typeof workflow === 'object' && workflow !== null) {
      workflowJson = workflow;
    } else {
      return false;
    }

    // 格式1: 检查是否有 id、version、nodes
    if (
      workflowJson.id !== undefined &&
      workflowJson.version !== undefined &&
      workflowJson.nodes !== undefined
    ) {
      return true;
    }

    // 格式2: 检查顶层属性 - 键是数字字符串，值有 class_type 和 inputs
    const keys = Object.keys(workflowJson);
    if (keys.length === 0) return false;

    return keys.every(
      key =>
        key === 'bizyair_magic_node' ||
        (/^\d+$/.test(key) &&
          workflowJson[key]?.class_type !== undefined &&
          workflowJson[key]?.inputs !== undefined)
    );
  } catch (e) {
    console.log('isWorkflowValid error', e);
    return false;
  }
}

export function isLoginPermit(fn: () => void) {
  if (Cookies.get('auth_token')) {
    fn();
  } else {
    useUiStore.getState().openLoginDialog();
    return false;
  }
}

export function addAuthToken(token: string) {
  // 临时方案，抽时间统一token
  if (location.host.search('bizyair.cn') != -1) {
    Cookies.set('auth_token', token, {
      expires: 30,
      domain: '.bizyair.cn',
    });
    Cookies.set('auth_token', token, {
      expires: 30,
    });
    Cookies.set('bizy_token', token, {
      expires: 30,
      domain: '.bizyair.cn',
    });
  } else {
    Cookies.set('auth_token', token, {
      expires: 30,
    });
  }
}
