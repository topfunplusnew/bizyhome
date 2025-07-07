'use client';

import { toast } from '@/components/ui/use-toast';

type ToastType = 'default' | 'success' | 'error' | 'warning' | 'info';

interface ShowToastOptions {
  title?: string;
  description?: string;
  type?: ToastType;
  duration?: number;
  className?: string;
}

/**
 * 显示通知提示
 * @param options - 通知选项
 */
export const showToast = (options: ShowToastOptions | string) => {
  // 如果传入的是字符串，则将其作为标题
  if (typeof options === 'string') {
    return toast({
      title: options,
      variant: 'default',
      duration: 3000,
    });
  }

  // 处理不同类型的通知样式
  let variant: 'default' | 'destructive' = 'default';
  if (options.type === 'error') {
    variant = 'destructive';
  }

  return toast({
    title: options.title,
    description: options.description,
    variant,
    duration: options.duration || 3000,
    className: options.className,
  });
};

/**
 * 显示成功通知
 * @param message - 通知内容
 * @param description - 详细描述
 */
export const showSuccessToast = (message: string, description?: string) => {
  return showToast({
    title: message,
    description,
    type: 'success',
  });
};

/**
 * 显示错误通知
 * @param message - 通知内容
 * @param description - 详细描述
 */
export const showErrorToast = (message: string, description?: string) => {
  return showToast({
    title: message,
    description,
    type: 'error',
    className: 'bg-red-500/60 text-white border-red-600',
  });
};

/**
 * 显示警告通知
 * @param message - 通知内容
 * @param description - 详细描述
 */
export const showWarningToast = (message: string, description?: string) => {
  return showToast({
    title: message,
    description,
    type: 'warning',
  });
};

/**
 * 显示信息通知
 * @param message - 通知内容
 * @param description - 详细描述
 */
export const showInfoToast = (message: string, description?: string) => {
  return showToast({
    title: message,
    description,
    type: 'info',
  });
};
