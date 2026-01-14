'use client';

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Cookies from 'js-cookie';
import { useUiStore } from '@/store/uiStore';
import { vConfirm } from '@/components/vConfirm';
import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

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
): ((...args: Parameters<T>) => void) & { cancel: () => void } {
  let timeout: NodeJS.Timeout | null = null;

  const debounced = function (this: any, ...args: Parameters<T>) {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }

    timeout = setTimeout(() => {
      func.apply(this, args);
      timeout = null; // 执行完成后清理引用
    }, wait);
  };

  // 添加取消方法，用于清理未执行的 timeout
  debounced.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return debounced;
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
  } catch {
    // console.log('isJsonValid error', e);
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

/**
 * 检查浏览器版本是否符合要求
 * Safari 16 及以上，Chrome/Edge（内核）100 及以上
 * @returns 如果浏览器版本符合要求返回 true，否则返回 false
 */
export function isBrowserVersionSupported(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }

  const userAgent = navigator.userAgent;

  const edgeMatch = userAgent.match(/Edg\/(\d+)/);
  if (edgeMatch) {
    const edgeVersion = parseInt(edgeMatch[1], 10);
    return edgeVersion >= 100;
  }
  const chromeMatch = userAgent.match(/Chrome\/(\d+)/);
  if (chromeMatch) {
    const chromeVersion = parseInt(chromeMatch[1], 10);
    return chromeVersion >= 110;
  }
  const safariMatch = userAgent.match(/Version\/(\d+)/);
  if (safariMatch && userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
    const safariVersion = parseInt(safariMatch[1], 10);
    return safariVersion >= 16;
  }

  return false;
}

/**
 * 检查今天是否已经提示过浏览器版本
 * @returns 如果今天已经提示过，返回 true
 */
function isBrowserVersionDialogDismissedToday(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const dismissedDate = localStorage.getItem('browser_version_dialog_dismissed_date');
  if (!dismissedDate) {
    return false;
  }

  const today = new Date().toLocaleDateString('zh-CN');
  return dismissedDate === today;
}

/**
 * 统一的跳转到 ComfyUI 的函数
 * 在跳转前会检查浏览器版本，如果不符合要求会弹窗提示，但不会阻止跳转
 * @param url - 要跳转的 URL（可以是完整路径或相对路径，如 '/comfy-ui?id=123' 或 '/pc/comfy-ui?id=123'）
 * @param options - 跳转选项，支持 router.push 或 window.open 的方式
 */
export async function toComfyui(
  url: string,
  options?: {
    method?: 'push' | 'open';
    router?: any;
    target?: '_blank' | '_self';
  }
): Promise<void> {
  if (!isBrowserVersionSupported()) {
    if (!isBrowserVersionDialogDismissedToday()) {
      const dontShowTodayRef = { current: false };

      const messageWithCheckbox = React.createElement(
        'div',
        null,
        React.createElement(
          'div',
          { className: 'text-white mb-4 text-sm sm:text-base' },
          '您当前使用的浏览器版本过低，可能会有部分功能无法使用，建议您使用最新版的谷歌浏览器'
        ),
        React.createElement(
          'div',
          { className: 'flex items-center space-x-2' },
          React.createElement(Checkbox, {
            id: 'dont-show-today-browser',
            onCheckedChange: (checked: boolean) => {
              dontShowTodayRef.current = checked;
            },
          }),
          React.createElement(
            Label,
            {
              htmlFor: 'dont-show-today-browser',
              className: 'text-sm text-gray-300 cursor-pointer',
            },
            '今日不再提示'
          )
        )
      );

      // 显示对话框，无论用户选择什么，都继续跳转
      const confirmed = await vConfirm(messageWithCheckbox, {
        confirmText: '下载谷歌浏览器',
        cancelText: '继续',
        isClickMode: false,
      });

      // 如果用户勾选了"今日不再提示"，记录今天已经提示过
      if (dontShowTodayRef.current) {
        const today = new Date().toLocaleDateString('zh-CN');
        localStorage.setItem('browser_version_dialog_dismissed_date', today);
      }

      // 如果用户确认，打开下载页面
      if (confirmed) {
        window.open('https://www.google.com/chrome/', '_blank');
      }
    }
  }

  let targetUrl = url;
  if (!url.startsWith('/comfy-ui') && !url.startsWith('/pc/comfy-ui')) {
    targetUrl = url.startsWith('/') ? `/comfy-ui${url}` : `/comfy-ui?${url}`;
  }

  const method = options?.method || 'push';
  const router = options?.router;

  if (method === 'open') {
    window.open(targetUrl, options?.target || '_blank');
  } else if (router) {
    router.push(targetUrl);
  } else {
    window.location.href = targetUrl;
  }
}

/**
 * 格式化时间显示
 * 2分钟前/4小时前/昨天11:20/2天前/3天前，超过三天前就显示xxx年xx月xx日
 * @param timeStr - 时间字符串 (YYYY-MM-DD HH:mm:ss)
 * @returns 格式化后的时间字符串
 */
export function formatTime(timeStr: string | null | undefined): string {
  if (!timeStr) return '';

  // 兼容 iOS/Safari 的日期解析
  const date = new Date(timeStr.replace(/-/g, '/'));
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  // 1小时内
  if (diff < hour) {
    const mins = Math.floor(diff / minute);
    return mins <= 1 ? '刚刚' : `${mins}分钟前`;
  }

  // 24小时内
  if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`;
  }

  // 计算天数差
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const targetDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDiff = Math.floor((today - targetDay) / day);

  if (dayDiff === 1) {
    const hh = date.getHours().toString().padStart(2, '0');
    const mm = date.getMinutes().toString().padStart(2, '0');
    return `昨天 ${hh}:${mm}`;
  }

  if (dayDiff <= 3) {
    return `${dayDiff}天前`;
  }

  // 超过3天
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const dayOfMonth = date.getDate().toString().padStart(2, '0');
  return `${year}年${month}月${dayOfMonth}日`;
}
/**
 * 为图片添加 OSS 处理参数
 * @param url 原始图片 URL
 * @param type 'avatar' | 'banner' | 'common'
 * @returns 处理后的 URL
 */
export function getProcessedImageUrl(
  url?: string,
  type: 'avatar' | 'banner' | 'common' = 'common'
): string {
  if (!url || typeof url !== 'string' || !url.startsWith('http')) {
    return url || '';
  }

  // 如果已经带有处理参数，则直接返回
  if (url.includes('?image_process') || url.includes('x-oss-process')) {
    return url;
  }

  let processParam = '';
  switch (type) {
    case 'avatar':
      processParam =
        '?image_process=format,webp&x-oss-process=image/resize,w_300,m_lfit/format,webp';
      break;
    case 'banner':
      processParam =
        '?image_process=format,webp&x-oss-process=image/resize,w_1200,m_lfit/format,webp';
      break;
    case 'common':
    default:
      processParam =
        '?image_process=format,webp&x-oss-process=image/resize,w_600,m_lfit/format,webp';
      break;
  }

  return `${url}${processParam}`;
}

/**
 * 去除字符串中的 Markdown 和 HTML 标签，返回纯文本
 * @param text - 需要处理的文字
 * @returns 处理后的纯文本
 */
export function stripMarkdownAndHtml(text: string | null | undefined): string {
  if (!text) return '';

  let result = text;

  // 1. 处理 Markdown 图片 (必须在处理 HTML 标签之前)
  result = result.replace(/!\[.*?\]\(.*?\)/g, '');

  // 2. 处理 HTML 标签
  result = result.replace(/<[^>]*>/g, '');

  // 3. 处理 Markdown 链接 (保留链接文字)
  result = result.replace(/\[(.*?)\]\(.*?\)/g, '$1');

  // 4. 处理 Markdown 格式标记
  result = result.replace(/(\*\*|__)(.*?)\1/g, '$2');
  result = result.replace(/(\*|_)(.*?)\1/g, '$2');
  result = result.replace(/~~(.*?)~~/g, '$1');
  result = result.replace(/`(.*?)`/g, '$1');

  // 5. 处理常见的 HTML 实体
  result = result.replace(/&nbsp;/g, ' ');
  result = result.replace(/&lt;/g, '<');
  result = result.replace(/&gt;/g, '>');
  result = result.replace(/&amp;/g, '&');
  result = result.replace(/&quot;/g, '"');
  result = result.replace(/&apos;/g, "'");

  // 6. 处理换行符和多余空格
  result = result.replace(/\s+/g, ' ').trim();

  return result;
}
