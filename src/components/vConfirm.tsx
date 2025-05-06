'use client';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Button } from '@/components/ui/button';
// import { useState, useEffect } from 'react';

interface ConfirmProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
}

const ConfirmModal = ({ message, onConfirm, onCancel, confirmText = '确认', cancelText = '取消' }: ConfirmProps) => {
  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#2A2A2A] p-4 pt-6 rounded-lg w-[90%] sm:w-[80%] max-w-md">
        <p className="text-white text-center mb-6 text-sm sm:text-base">{message}</p>
        <div className="flex justify-end gap-3">
          <Button 
            onClick={onCancel}
            className="px-3 py-1.5 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
            size="sm"
          >
            {cancelText}
          </Button>
          <Button 
            onClick={onConfirm}
            className="px-3 py-1.5 text-sm bg-[#6D28D9] text-white rounded hover:bg-[#6D28D9]/80"
            size="sm"
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};

interface ConfirmOptions {
  confirmText?: string;
  cancelText?: string;
}

export const vConfirm = (message: string, options: ConfirmOptions = {}): Promise<boolean> => {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const handleConfirm = () => {
      cleanup();
      resolve(true);
    };

    const handleCancel = () => {
      cleanup();
      resolve(false);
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
          confirmText={options.confirmText}
          cancelText={options.cancelText}
        />
      );
    };

    // 渲染确认框
    root.render(<ConfirmComponent />);
  });
};
