import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { DEFAULT_ALLOWED_EXTENSIONS } from './constants';
import { UploadProps } from './types';
import { preventDefaults } from './utils';
import { useUpload } from './useUpload';

// 注意：如果types.ts中定义了完整的UploadProps，请移除这个扩展类型
interface EnhancedUploadProps extends UploadProps {
  // 添加可能缺少的属性
  onProgress?: (payload: any) => void;
  onPath?: (payload: any) => void;
  onStart?: (payload: any) => void;
  onUploadInfo?: (payload: any) => void;
  onSuccess?: (payload: any) => void;
  onError?: (payload: any) => void;
}

const Upload = (props: EnhancedUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const allowedExtensions = props.accept || DEFAULT_ALLOWED_EXTENSIONS;
  const { disableUpload, uploadSuccessful, uploadFile, interrupt, cancel } = useUpload(
    props.modelType as string,
    (event: string, payload?: any) => {
      switch (event) {
        case 'progress':
          props.onProgress?.(payload);
          break;
        case 'path':
          props.onPath?.(payload);
          break;
        case 'start':
          props.onStart?.(payload);
          break;
        case 'uploadInfo':
          props.onUploadInfo?.(payload);
          break;
        case 'success':
          props.onSuccess?.(payload);
          break;
        case 'error':
          props.onError?.(payload);
          break;
      }
    }
  );

  function highlight(e: React.DragEvent<HTMLDivElement>) {
    preventDefaults(e as unknown as Event);
    setIsHighlighted(true);
  }

  function unhighlight(e: React.DragEvent<HTMLDivElement>) {
    preventDefaults(e as unknown as Event);
    setIsHighlighted(false);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    preventDefaults(e as unknown as Event);
    unhighlight(e);
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      uploadFile(files[0]);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const target = e.target;
    const files = target.files;
    if (files && files.length > 0) {
      uploadFile(files[0]);
      if (!disableUpload) {
        target.value = '';
      }
    }
  }

  return (
    <div className={!disableUpload ? 'w-full' : ''}>
      <div
        className={`
          hover:border-[hsl(var(--primary))] border-dashed border-2 border-[#9CA3AF] 
          rounded-lg p-4 border-box relative file-box
          ${isHighlighted ? 'border-[hsl(var(--primary))]' : ''}
          ${disableUpload ? 'hidden' : ''}
        `}
        onDragEnter={highlight}
        onDragOver={highlight}
        onDragLeave={unhighlight}
        onDrop={handleDrop}
      >
        <div className="w-11 h-11 mx-auto">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="44"
            height="43"
            viewBox="0 0 44 43"
            fill="none"
          >
            <path
              d="M38.125 26.875V34.0417C38.125 34.992 37.7475 35.9035 37.0755 36.5755C36.4035 37.2475 35.492 37.625 34.5417 37.625H9.45833C8.50797 37.625 7.59654 37.2475 6.92453 36.5755C6.25253 35.9035 5.875 34.992 5.875 34.0417V26.875M30.9583 14.3333L22 5.375M22 5.375L13.0417 14.3333M22 5.375V26.875"
              stroke="#9CA3AF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className="text-[rgba(156, 163, 175, 1)] text-center">
          点击或拖拽文件上传
        </p>
        <input
          accept={allowedExtensions}
          className="cursor-pointer opacity-0 w-full h-full absolute left-0 top-0"
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
      </div>
      {disableUpload && (
        <div className="pl-2">
          {!uploadSuccessful ? (
            <Button variant="default" onClick={interrupt}>
              中断
            </Button>
          ) : (
            <Button variant="default" onClick={cancel}>
              取消
            </Button>
          )}
        </div>
      )}
      
      <style jsx>{`
        .file-box:hover p {
          color: hsl(var(--primary));
        }

        .file-box:hover svg path {
          stroke: hsl(var(--primary));
        }
      `}</style>
    </div>
  );
};

export default Upload; 