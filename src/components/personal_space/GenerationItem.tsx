import React, { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Check, Download, Play, Trash2, FolderCode, Sparkles, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import VTooltip from '@/components/pc/models/vTooltip';
import { TaskOutput } from '@/types/userspace';
import { isVideoFile, isAudioFile, isFileExt } from '@/utils/fileTypes';
import audioIcon from '@/assets/images/user_space/audioIcon.svg';

// 预探测图片是否可加载，成功才显示真实图，避免 onError 抖动
const useImageCanLoad = (src?: string) => {
  const [canLoad, setCanLoad] = useState(false);
  const [tried, setTried] = useState(false);

  const probeSrc = useMemo(() => src || '', [src]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setCanLoad(false);
      setTried(true);
      return;
    }

    if (!probeSrc) {
      setCanLoad(false);
      setTried(true);
      return;
    }

    let cancelled = false;
    setCanLoad(false);
    setTried(false);

    const img = new window.Image();
    img.onload = () => {
      if (!cancelled) {
        setCanLoad(true);
        setTried(true);
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setCanLoad(false);
        setTried(true);
      }
    };
    img.src = probeSrc;

    return () => {
      cancelled = true;
    };
  }, [probeSrc]);

  return { canLoad, tried };
};

// 图片组件 - 使用预加载
interface PreloadImageProps {
  src: string;
  alt: string;
  className?: string;
}

const PreloadImage: React.FC<PreloadImageProps> = ({ src, alt, className }) => {
  const { canLoad, tried } = useImageCanLoad(src);
  const [imgLoaded, setImgLoaded] = useState(false);

  if (tried && !canLoad) {
    return (
      <div className={cn('bg-slate-800 flex items-center justify-center', className)}>
        <span className="text-gray-400 text-xs">加载失败</span>
      </div>
    );
  }

  return (
    <>
      {(!canLoad || !imgLoaded) && (
        <div className={cn('absolute inset-0 bg-slate-800 animate-pulse', className)} />
      )}
      {canLoad && (
        <img
          src={src}
          alt={alt}
          className={cn(
            'transition-opacity duration-300',
            imgLoaded ? 'opacity-100' : 'opacity-0',
            className
          )}
          onLoad={() => setImgLoaded(true)}
        />
      )}
    </>
  );
};

// TaskNameTag 组件 - 只在文本被截断时显示 tooltip
const TaskNameTag: React.FC<{ taskName: string }> = ({ taskName }) => {
  const textRef = React.useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    const checkTruncation = () => {
      if (textRef.current) {
        setIsTruncated(textRef.current.scrollWidth > textRef.current.clientWidth);
      }
    };

    checkTruncation();
    // 监听窗口大小变化
    window.addEventListener('resize', checkTruncation);
    return () => window.removeEventListener('resize', checkTruncation);
  }, [taskName]);

  const tagElement = (
    <span
      ref={textRef}
      className={`inline-block px-3 mb-1 py-1 rounded-full bg-slate-500/50 backdrop-blur-md text-white text-xs max-w-[100px] truncate`}
    >
      {taskName}
    </span>
  );

  if (isTruncated) {
    return (
      <VTooltip content={taskName} side="top" delayDuration={200}>
        {tagElement}
      </VTooltip>
    );
  }

  return tagElement;
};

interface GenerationItemProps {
  item: TaskOutput;
  index: number;
  isBatchMode: boolean;
  isSelected: boolean;
  itemHeight: number;
  onClick: (item: TaskOutput, index: number) => void;
  onDownload: (e: React.MouseEvent, item: TaskOutput) => void;
  onDelete: (e: React.MouseEvent, item: TaskOutput) => void;
  onRegenerate: (item: TaskOutput, e: React.MouseEvent) => void;
}

const GenerationItem = ({
  item,
  index,
  isBatchMode,
  isSelected,
  itemHeight,
  onClick,
  onDownload,
  onDelete,
  onRegenerate,
}: GenerationItemProps) => {
  const isVideo = isVideoFile(item.output_ext);
  const isAudio = isAudioFile(item.output_ext);
  const isFile = isFileExt(item.output_ext);

  const getExpiryDays = (expiredAt: string) => {
    if (!expiredAt) return null;
    const now = new Date();
    const expiry = new Date(expiredAt);
    const diffTime = Math.abs(expiry.getTime() - now.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div
      className={cn(
        'group relative bg-slate-900 rounded-lg overflow-hidden cursor-pointer transition-colors duration-200',
        isBatchMode && isSelected ? 'ring-2 ring-purple-500' : 'hover:bg-[#3A3A3A]'
      )}
      onClick={() => onClick(item, index)}
      style={{ height: `${itemHeight}px` }}
    >
      <div className="relative w-full h-full">
        {isVideo ? (
          <div className="relative w-full h-full group/video">
            <PreloadImage
              src={`${item.object_url}?x-oss-process=video/snapshot,t_000,f_jpg,w_480,m_fast`}
              className="w-full h-full object-cover"
              alt=""
            />
            <div className="absolute inset-0 flex items-center justify-center opacity-60 group-hover:opacity-100 transition-opacity">
              <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/20">
                <Play className="w-5 h-5 text-white fill-white ml-0.5" />
              </div>
            </div>
          </div>
        ) : isAudio ? (
          <img src={audioIcon.src} alt="Audio" className="w-full h-ful opacity-80" />
        ) : isFile ? (
          <div className="w-full h-full bg-slate-800 flex flex-col items-center justify-center gap-2">
            <FolderCode className="w-12 h-12 text-gray-500" />
            <span className="text-[10px] text-gray-500 uppercase">
              {item.output_ext?.replace('.', '')}
            </span>
          </div>
        ) : (
          <PreloadImage
            src={`${item.object_url}?x-oss-process=image/resize,w_480,m_lfit/format,webp`}
            alt={`Task ${item.id}`}
            className="w-full h-full object-cover"
          />
        )}

        {/* 批量选择模式下的遮罩和勾选框 */}
        {isBatchMode && (
          <div
            className={cn(
              'absolute inset-0 z-20 transition-colors flex justify-end p-2',
              isSelected ? 'bg-black/20' : 'bg-transparent group-hover:bg-black/10'
            )}
          >
            <div
              className={cn(
                'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all',
                isSelected
                  ? 'bg-purple-600 border-purple-600'
                  : 'border-white/70 bg-black/30 group-hover:border-white'
              )}
            >
              {isSelected && <Check className="w-4 h-4 text-white" />}
            </div>
          </div>
        )}

        {/* 悬浮操作和底部信息 */}
        {!isBatchMode && (
          <>
            {/* 顶部操作按钮 */}
            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <VTooltip content="下载">
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 border-none"
                  onClick={e => onDownload(e, item)}
                >
                  <Download className="w-4 h-4" />
                </Button>
              </VTooltip>
              <VTooltip content="删除">
                <Button
                  size="icon"
                  variant="ghost"
                  className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-red-500/60 border-none"
                  onClick={e => onDelete(e, item)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </VTooltip>
            </div>

            {/* 底部信息栏 */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none">
              <div className="flex justify-between items-end">
                {/* 再次生成按钮 - 需要 pointer-events-auto */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto">
                  <Button
                    variant="ghost"
                    className="h-8 px-3 text-white bg-black/50 hover:bg-black/70 rounded-full flex items-center gap-1.5 backdrop-blur-sm"
                    onClick={e => onRegenerate(item, e)}
                  >
                    <Sparkles className="w-4 h-4 fill-white text-white" />
                    <span className="text-sm font-medium">再次生成</span>
                  </Button>
                </div>

                {/* 悬浮显示的详细信息 */}
                <div className="flex flex-col items-end opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto">
                  {item.task_name && <TaskNameTag taskName={item.task_name} />}
                  {item.expired_at && (
                    <div className="flex items-center gap-1 text-xs  bg-black/40 px-2 py-0.5 rounded backdrop-blur-sm">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{getExpiryDays(item.expired_at)}天后过期</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default React.memo(GenerationItem);
