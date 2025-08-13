import { useRef, useState, useEffect } from 'react';
import { Trash2, Loader } from 'lucide-react';
import { formatToWebp, imageToOss } from './imageToOss';
import { cn } from '@/lib/utils';
import { showErrorToast } from '@/utils/toast';

type UploadType = 'image' | 'video' | 'both';

interface VUploadImageProps {
  previewPrc?: string;
  className?: string;
  modelValue?: string;
  uploadType?: UploadType;
  onChange?: (value: string) => void;
  onDone?: () => void;
  onChangeFiles?: (files: FileList | null) => void;
  fileTypeSite?: string;
  disabled?: boolean;
}

const VUploadImage = ({
  previewPrc,
  className,
  modelValue,
  uploadType = 'image',
  onChange,
  onDone,
  onChangeFiles,
  fileTypeSite,
  disabled,
}: VUploadImageProps) => {
  const [fileSrc, setFileSrc] = useState('');
  const [fileType, setFileType] = useState<'image' | 'video'>('image');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showLoading, setShowLoading] = useState(false);

  const getAcceptType = () => {
    switch (uploadType) {
      case 'image':
        return 'image/*';
      case 'video':
        return 'video/*';
      case 'both':
        return 'image/*,video/*';
      default:
        return 'image/*';
    }
  };

  const getFileType = (file: File): 'image' | 'video' => {
    return file.type.startsWith('image/') ? 'image' : 'video';
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target;
    const files = target.files;

    if (
      files &&
      files[0] &&
      !files[0].type.includes('image/') &&
      !files[0].type.includes('video/')
    ) {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setFileSrc('');
      showErrorToast('文件格式不对，只支持图片或者视频。');
      return;
    }
    setShowLoading(true);
    onChangeFiles?.(files);

    if (files && files[0]) {
      const file = files[0];
      const currentFileType = getFileType(file);

      setFileType(currentFileType);

      const objectUrl = URL.createObjectURL(file);
      setFileSrc(objectUrl);
      onChange?.(objectUrl);

      try {
        if (currentFileType === 'image') {
          if (file.type === 'image/gif') {
            const { url } = await imageToOss(file, fileTypeSite || 'img');
            setFileSrc(url);
            onChange?.(url);
          } else {
            const { file: webpFile } = await formatToWebp(file);
            const { url } = await imageToOss(webpFile, fileTypeSite || 'img');
            setFileSrc(url);
            onChange?.(url);
          }
        } else if (currentFileType === 'video') {
          const { url } = await imageToOss(file, fileTypeSite || 'Video');
          setFileSrc(url);
          onChange?.(url);
        }
      } catch (error) {
        console.error('文件上传失败:', error);
      }

      setShowLoading(false);
      onDone?.();
    } else {
      setShowLoading(false);
    }
  };

  const clearVal = () => {
    setFileSrc('');
    setFileType('image');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChange?.('');
  };

  useEffect(() => {
    const src = previewPrc || modelValue;
    if (src) {
      setFileSrc(src);
      const isVideo =
        src.includes('.mp4') ||
        src.includes('.mov') ||
        src.includes('.avi') ||
        src.includes('.webm') ||
        src.includes('.mkv') ||
        src.includes('.flv');
      setFileType(isVideo ? 'video' : 'image');
    }
  }, [previewPrc, modelValue]);

  const getTitle = () => {
    switch (uploadType) {
      case 'image':
        return '上传图片';
      case 'video':
        return '上传视频';
      case 'both':
        return '上传图片或视频';
      default:
        return '上传文件';
    }
  };

  return (
    <div>
      <div
        className={cn(
          'w-32 h-32 border border-dashed border-slate-300 rounded-lg relative overflow-hidden',
          className
        )}
        title={getTitle()}
      >
        <input
          ref={fileInputRef}
          className="cursor-pointer opacity-0 w-full h-full absolute left-0 top-0 z-20"
          type="file"
          onChange={handleFileChange}
          accept={getAcceptType()}
          disabled={disabled}
        />
        {fileSrc &&
          (fileType === 'video' ? (
            <video
              src={fileSrc}
              className="block object-cover w-full h-full rounded-lg absolute left-0 top-0 z-10"
              controls={false}
              muted
              playsInline
            />
          ) : (
            <img
              src={fileSrc}
              alt="上传预览"
              className="block object-cover w-full h-full rounded-lg absolute left-0 top-0 z-10"
            />
          ))}
        <div className="w-[64%] h-1 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-400 rounded-md"></div>
        <div className="w-1 h-[64%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-400 rounded-md"></div>
        {fileSrc && !disabled && (
          <Trash2
            className="absolute right-2 top-2 z-30 cursor-pointer text-white bg-black/50 rounded p-1"
            size={20}
            onClick={clearVal}
          />
        )}
      </div>
      {showLoading && (
        <div className="fixed w-[100vw] h-[100vh] left-0 top-0 bg-black/40 z-[13000]">
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <Loader
              className="text-white animate-spin "
              size={96}
              style={{ animationDuration: '2s' }}
            />
          </div>
          <div className="fixed left-1/2 top-[60%] -translate-x-1/2 text-white">加载中...</div>
        </div>
      )}
    </div>
  );
};

export default VUploadImage;
