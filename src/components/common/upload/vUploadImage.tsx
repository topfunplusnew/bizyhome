import { useRef, useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { formatToWebp, imageToOss } from './imageToOss';
import { cn } from '@/lib/utils';

interface VUploadImageProps {
  previewPrc?: string;
  className?: string;
  modelValue?: string;
  onChange?: (value: string) => void;
  onDone?: () => void;
  onChangeFiles?: (files: FileList | null) => void;
}

const VUploadImage = ({ previewPrc, className, onChange, onDone, onChangeFiles }: VUploadImageProps) => {
  const [imageSrc, setImageSrc] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showLoading, setShowLoading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target;
    const files = target.files;
    setShowLoading(true);
    onChangeFiles?.(files);
    if (files) {
      const objectUrl = URL.createObjectURL(files[0]);
      setImageSrc(objectUrl);
      onChange?.(objectUrl);
      const { file } = await formatToWebp(files[0]);
      const { url } = await imageToOss(file);
      setImageSrc(url);
      onChange?.(url);
      setShowLoading(false);
      onDone?.();
    }
  };

  const clearVal = () => {
    setImageSrc('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    if (previewPrc) {
      setImageSrc(previewPrc);
    }
  }, [previewPrc]);

  return (
    <div>
      <div
        className={cn(
          'w-32 h-32 border border-dashed border-slate-300 rounded-lg relative overflow-hidden',
          className
        )}
        title="上传图片"
      >
        <input
          ref={fileInputRef}
          className="cursor-pointer opacity-0 w-full h-full absolute left-0 top-0 z-20"
          type="file"
          onChange={handleFileChange}
          accept="image/*"
        />
        {imageSrc && (
          <img
            src={imageSrc}
            alt="上传预览"
            className="block object-cover w-full h-full rounded-lg absolute left-0 top-0 z-10"
          />
        )}
        <div
          className="w-[64%] h-1 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-400 rounded-md"
        ></div>
        <div
          className="w-1 h-[64%] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-400 rounded-md"
        ></div>
        {imageSrc && (
          <Trash2
            className="absolute right-2 top-2 z-30 cursor-pointer"
            onClick={clearVal}
          />
        )}
      </div>
      {showLoading && (
        <div className="fixed w-[100vw] h-[100vh] left-0 top-0 bg-black/40 z-13000">
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24">
              <circle cx="12" cy="2" r="0" fill="currentColor">
                <animate
                  attributeName="r"
                  begin="0"
                  calcMode="spline"
                  dur="1s"
                  keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
                  repeatCount="indefinite"
                  values="0;2;0;0"
                />
              </circle>
              <circle cx="12" cy="2" r="0" fill="currentColor" transform="rotate(45 12 12)">
                <animate
                  attributeName="r"
                  begin="0.125s"
                  calcMode="spline"
                  dur="1s"
                  keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
                  repeatCount="indefinite"
                  values="0;2;0;0"
                />
              </circle>
              <circle cx="12" cy="2" r="0" fill="currentColor" transform="rotate(90 12 12)">
                <animate
                  attributeName="r"
                  begin="0.25s"
                  calcMode="spline"
                  dur="1s"
                  keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
                  repeatCount="indefinite"
                  values="0;2;0;0"
                />
              </circle>
              <circle cx="12" cy="2" r="0" fill="currentColor" transform="rotate(135 12 12)">
                <animate
                  attributeName="r"
                  begin="0.375s"
                  calcMode="spline"
                  dur="1s"
                  keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
                  repeatCount="indefinite"
                  values="0;2;0;0"
                />
              </circle>
              <circle cx="12" cy="2" r="0" fill="currentColor" transform="rotate(180 12 12)">
                <animate
                  attributeName="r"
                  begin="0.5s"
                  calcMode="spline"
                  dur="1s"
                  keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
                  repeatCount="indefinite"
                  values="0;2;0;0"
                />
              </circle>
              <circle cx="12" cy="2" r="0" fill="currentColor" transform="rotate(225 12 12)">
                <animate
                  attributeName="r"
                  begin="0.625s"
                  calcMode="spline"
                  dur="1s"
                  keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
                  repeatCount="indefinite"
                  values="0;2;0;0"
                />
              </circle>
              <circle cx="12" cy="2" r="0" fill="currentColor" transform="rotate(270 12 12)">
                <animate
                  attributeName="r"
                  begin="0.75s"
                  calcMode="spline"
                  dur="1s"
                  keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
                  repeatCount="indefinite"
                  values="0;2;0;0"
                />
              </circle>
              <circle cx="12" cy="2" r="0" fill="currentColor" transform="rotate(315 12 12)">
                <animate
                  attributeName="r"
                  begin="0.875s"
                  calcMode="spline"
                  dur="1s"
                  keySplines="0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8;0.2 0.2 0.4 0.8"
                  repeatCount="indefinite"
                  values="0;2;0;0"
                />
              </circle>
            </svg>
          </div>
          <div className="fixed left-1/2 top-[60%] -translate-x-1/2 text-white">
            加载中...
          </div>
        </div>
      )}
    </div>
  );
};

export default VUploadImage; 