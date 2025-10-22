'use client';

import { useState, useEffect, useRef } from 'react';
import { ZoomIn, FolderCode } from 'lucide-react';
import ImageViewer from './ImageViewer';
import VideoPlayer from './VideoPlayer';
import UnknownFile from './UnknownFile';
import VTooltip from '@/components/pc/models/vTooltip';
import { Image as ImageIcon } from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';

interface TaskListImageProps {
  urlArray: any[];
  status?: string;
  onCancel?: () => void;
  webAppId?: string;
  isExportMode?: boolean;
  isEditWorkflowMode?: boolean;
  setCoverImageUrl?: (url: string) => void;
  taskId?: number;
}

export default function TaskListImage({
  urlArray,
  webAppId,
  taskId,
  isExportMode = false,
  isEditWorkflowMode = false,
  setCoverImageUrl = undefined,
  onCancel,
}: TaskListImageProps) {
  const { exportCurrentStep } = useTaskStore();
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isVideoPlayerOpen, setIsVideoPlayerOpen] = useState(false);
  const tempUrlArray = urlArray.filter((item: any) => item.error_type == 'NOT_ERROR');
  const [localUrlArray, setLocalUrlArray] = useState(tempUrlArray);
  const [isUnknownFileOpen, setIsUnknownFileOpen] = useState(false);
  const isDeleting = useRef(false);
  useEffect(() => {
    if (!isDeleting.current) {
      setLocalUrlArray(tempUrlArray);
    }
  }, [urlArray]);

  const imageUrls = localUrlArray
    .filter((item: any) => !['.mp4', '.webm', '.glb'].includes(item.output_ext))
    .map((item: any) => item.object_url);

  // 获取图片对应的output_ids
  const imageOutputIds = localUrlArray
    .filter((item: any) => !['.mp4', '.webm', '.glb'].includes(item.output_ext))
    .map((item: any) => item.id);

  const handleImageClick = (index: number) => {
    const item = localUrlArray[index];
    setSelectedImageIndex(index);

    if (item.output_ext === '.mp4' || item.output_ext === '.webm') {
      // 如果是视频文件，打开视频播放器
      setIsVideoPlayerOpen(true);
    } else if (
      item.output_ext === '.png' ||
      item.output_ext === '.jpg' ||
      item.output_ext === '.jpeg' ||
      item.output_ext === '.gif' ||
      item.output_ext === '.webp' ||
      item.output_ext === '.heic' ||
      item.output_ext === '.heif'
    ) {
      // 如果是图片，打开图片查看器
      setIsViewerOpen(true);
    } else {
      // 如果是未知文件，打开未知文件
      setIsUnknownFileOpen(true);
    }
  };

  const handleImageDeleted = (deletedOutputId?: number) => {
    isDeleting.current = true;
    setIsViewerOpen(false);
    setIsVideoPlayerOpen(false);

    if (deletedOutputId) {
      const updatedUrlArray = localUrlArray.filter(item => item.id !== deletedOutputId);
      setLocalUrlArray(updatedUrlArray);
    }

    if (onCancel) {
      onCancel();
    }

    setTimeout(() => {
      isDeleting.current = false;
    }, 500);
  };

  const handleDialogChange = (open: boolean) => {
    setIsViewerOpen(open);
  };

  const handleVideoPlayerChange = (open: boolean) => {
    setIsVideoPlayerOpen(open);
  };

  const renderFileIcon = (output: any) => {
    if (output.output_ext === '.mp4' || output.output_ext === '.webm') {
      return (
        <svg
          className="text-white h-8 w-8"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M8 5.14V19.14L19 12.14L8 5.14Z" fill="currentColor" />
        </svg>
      );
    }
    return <ZoomIn className="text-white h-8 w-8" />;
  };

  const isImageFile = (ext: string) =>
    ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.heic', '.heif'].includes(ext);

  const isVideoFile = (ext: string) => ['.mp4', '.webm'].includes(ext);

  const canSetAsCover = (ext: string) => isImageFile(ext) || isVideoFile(ext);

  function handleUnknownFileChange(open: boolean): void {
    setIsUnknownFileOpen(open);
  }

  return (
    <>
      <div className="w-full grid grid-cols-2 gap-1">
        {localUrlArray.map((output: any, index: number) => {
          const showCoverIcon =
            (isExportMode || isEditWorkflowMode) &&
            setCoverImageUrl &&
            canSetAsCover(output.output_ext) &&
            (exportCurrentStep === null || exportCurrentStep === 2);

          return (
            output.object_url && (
              <div
                key={output.id}
                className="relative cursor-pointer overflow-hidden group"
                onClick={() => handleImageClick(index)}
              >
                {output.output_ext === '.mp4' || output.output_ext === '.webm' ? (
                  <img
                    src={`${output.object_url}?x-oss-process=video/snapshot,t_000,f_jpg,w_360,m_fast`}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : [
                    '.glb',
                    '.txt',
                    '.md',
                    '.json',
                    '.csv',
                    '.pdf',
                    '.docx',
                    '.zip',
                    '.rar',
                    '.7z',
                  ].includes(output.output_ext) ||
                  ![
                    '.png',
                    '.jpg',
                    '.jpeg',
                    '.gif',
                    '.webp',
                    '.heic',
                    '.heif',
                    '.mp4',
                    '.webm',
                  ].includes(output.output_ext) ? (
                  <div className="w-full h-full bg-gray-700/50 flex items-center justify-center">
                    <FolderCode className="w-16 h-16 text-gray-400" />
                  </div>
                ) : (
                  <img
                    src={`${output.object_url}?&x-oss-process=image/resize,w_480,m_lfit/format,webp`}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                    {renderFileIcon(output)}
                  </div>

                  {showCoverIcon && (
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <VTooltip content="设为封面">
                        <ImageIcon
                          className="w-5 h-5 text-white cursor-pointer"
                          onClick={e => {
                            e.stopPropagation();
                            setCoverImageUrl(output.object_url);
                          }}
                        />
                      </VTooltip>
                    </div>
                  )}
                </div>
              </div>
            )
          );
        })}
      </div>

      {/* 图片查看器 */}
      {imageUrls.length > 0 && (
        <ImageViewer
          open={isViewerOpen}
          onOpenChange={handleDialogChange}
          imageUrl={imageUrls[0]}
          imageUrls={imageUrls}
          webAppId={webAppId}
          initialIndex={selectedImageIndex}
          ouput_id={localUrlArray[selectedImageIndex]?.id}
          outputIds={imageOutputIds}
          taskId={taskId}
          onImageDeleted={handleImageDeleted}
          isExportMode={isExportMode}
          isEditWorkflowMode={isEditWorkflowMode}
          setCoverImageUrl={setCoverImageUrl}
        />
      )}

      {/* 视频播放器 */}
      {localUrlArray[selectedImageIndex]?.object_url && (
        <VideoPlayer
          open={isVideoPlayerOpen}
          onOpenChange={handleVideoPlayerChange}
          videoUrl={localUrlArray[selectedImageIndex].object_url}
          webAppId={webAppId}
          output_id={localUrlArray[selectedImageIndex].id}
          taskId={taskId}
          onVideoDeleted={handleImageDeleted}
          isExportMode={isExportMode}
          isEditWorkflowMode={isEditWorkflowMode}
          setCoverImageUrl={setCoverImageUrl}
        />
      )}

      {localUrlArray[selectedImageIndex]?.object_url && (
        <div>
          <UnknownFile
            open={isUnknownFileOpen}
            onOpenChange={handleUnknownFileChange}
            fileUrl={localUrlArray[selectedImageIndex]?.object_url}
            output_id={localUrlArray[selectedImageIndex]?.id}
            onFileDeleted={handleImageDeleted}
          />
        </div>
      )}
    </>
  );
}
