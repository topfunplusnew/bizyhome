'use client';
import { createRoot } from 'react-dom/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import React from 'react';

interface ConfirmProps {
  message: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  onThird?: () => void;
  confirmText?: string;
  cancelText?: string;
  thirdText?: string;
  confirmColor?: string;
  thirdColor?: string;
  isClickMode?: boolean;
  className?: string;
  open: boolean;
  showCancel?: boolean;
  showThird?: boolean;
}

const ConfirmModal = ({
  message,
  onConfirm,
  onCancel,
  onThird,
  confirmColor = 'bg-[#6D28D9]',
  thirdColor = 'bg-[#F59E0B]',
  confirmText = '确认',
  cancelText = '取消',
  thirdText = 'doSomething再确认',
  isClickMode = true,
  className,
  open,
  showCancel = true,
  showThird = false,
}: ConfirmProps) => {
  const handleOpenChange = (open: boolean) => {
    // 如果 isClickMode 为 false，则禁止点击背景关闭
    if (!open && isClickMode) {
      onCancel();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={`bg-[#2A2A2A] w-[90%] sm:w-[80%] max-w-md p-4 pt-6 ${className}`}
        hideCloseButton
      >
        <DialogTitle className="sr-only">确认框</DialogTitle>
        <div className="text-white mb-6 text-sm sm:text-base">{message}</div>
        <div className="flex justify-end gap-3 flex-wrap">
          {showCancel && (
            <Button
              onClick={onCancel}
              className="px-3 py-1.5 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
              size="sm"
            >
              {cancelText}
            </Button>
          )}
          {showThird && onThird && (
            <Button
              onClick={onThird}
              className={`px-3 py-1.5 text-sm text-white rounded ${thirdColor} hover:${thirdColor}/80`}
              size="sm"
            >
              {thirdText}
            </Button>
          )}
          <Button
            onClick={onConfirm}
            className={`px-3 py-1.5 text-sm text-white rounded ${confirmColor} hover:${confirmColor}/80`}
            size="sm"
          >
            {confirmText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface ConfirmOptions {
  confirmText?: string;
  cancelText?: string;
  thirdText?: string;
  confirmColor?: string;
  thirdColor?: string;
  isClickMode?: boolean;
  className?: string;
  showCancel?: boolean;
  showThird?: boolean;
}

export type ConfirmResult = 'confirm' | 'cancel' | 'third';

export const vConfirmThird = (
  message: React.ReactNode,
  options: ConfirmOptions = {}
): Promise<ConfirmResult> => {
  return new Promise(resolve => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const handleConfirm = () => {
      cleanup();
      resolve('confirm');
    };

    const handleCancel = () => {
      cleanup();
      resolve('cancel');
    };

    const handleThird = () => {
      cleanup();
      resolve('third');
    };

    const cleanup = () => {
      root.unmount();
      document.body.removeChild(container);
    };

    const ConfirmComponent = () => {
      return (
        <ConfirmModal
          message={message}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          onThird={handleThird}
          confirmText={options.confirmText}
          cancelText={options.cancelText}
          thirdText={options.thirdText}
          confirmColor={options.confirmColor}
          thirdColor={options.thirdColor}
          isClickMode={options.isClickMode}
          className={options.className}
          open={true}
          showCancel={options.showCancel}
          showThird={options.showThird}
        />
      );
    };

    // 渲染确认框
    root.render(<ConfirmComponent />);
  });
};
