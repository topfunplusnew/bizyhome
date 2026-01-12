'use client';

import { useState, useEffect, useRef } from 'react';
import { ZoomIn, FolderCode } from 'lucide-react';
import ImageViewer from './ImageViewer';
import VideoPlayer from './VideoPlayer';
import UnknownFile from './UnknownFile';
import VTooltip from '@/components/pc/models/vTooltip';
import { Image as ImageIcon } from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
import VUploadAudio from '@/components/common/upload/vUploadAudio';
import { isVideoFile, isAudioFile, isImageFile } from '@/utils/fileTypes';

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
  const [selectedLocalIndex, setSelectedLocalIndex] = useState<number>(0); // 保存localUrlArray的索引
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
    .filter((item: any) => isImageFile(item.output_ext))
    .map((item: any) => item.object_url);

  // 获取图片对应的output_ids
  const imageOutputIds = localUrlArray
    .filter((item: any) => isImageFile(item.output_ext))
    .map((item: any) => item.id);

  const handleImageClick = (index: number) => {
    const item = localUrlArray[index];
    setSelectedLocalIndex(index); // 保存localUrlArray的索引，用于视频和未知文件

    if (isVideoFile(item.output_ext)) {
      // 如果是视频文件，打开视频播放器
      setIsVideoPlayerOpen(true);
    } else if (isImageFile(item.output_ext)) {
      // 如果是图片，需要找到该图片在imageUrls中的索引
      const imageOnlyIndex =
        localUrlArray.slice(0, index + 1).filter(item => isImageFile(item.output_ext)).length - 1;

      setSelectedImageIndex(imageOnlyIndex);
      setIsViewerOpen(true);
    } else if (isAudioFile(item.output_ext)) {
      // 音频文件不处理点击（直接在组件内播放）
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
    if (isVideoFile(output.output_ext)) {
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
                className={`relative cursor-pointer overflow-hidden group ${
                  isAudioFile(output.output_ext) ? 'col-span-2 h-16' : ''
                }`}
                onClick={() => handleImageClick(index)}
              >
                {isVideoFile(output.output_ext) ? (
                  <img
                    src={`${output.object_url}?x-oss-process=video/snapshot,t_000,f_jpg,w_360,m_fast`}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : isImageFile(output.output_ext) ? (
                  <img
                    src={`${output.object_url}?&x-oss-process=image/resize,w_480,m_lfit/format,webp`}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : isAudioFile(output.output_ext) ? (
                  <div className="pt-4" onClick={e => e.stopPropagation()}>
                    <VUploadAudio
                      previewPrc={output.object_url}
                      disabled={true}
                      className="w-full bg-gray-800 border-gray-600"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full bg-gray-700/50 flex items-center justify-center">
                    <FolderCode className="w-16 h-16 text-gray-400" />
                  </div>
                )}
                {!isAudioFile(output.output_ext) && (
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
                )}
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
          ouput_id={imageOutputIds[selectedImageIndex]}
          outputIds={imageOutputIds}
          taskId={taskId}
          onImageDeleted={handleImageDeleted}
          isExportMode={isExportMode}
          isEditWorkflowMode={isEditWorkflowMode}
          setCoverImageUrl={setCoverImageUrl}
        />
      )}

      {/* 视频播放器 */}
      {localUrlArray[selectedLocalIndex]?.object_url && (
        <VideoPlayer
          open={isVideoPlayerOpen}
          onOpenChange={handleVideoPlayerChange}
          videoUrl={localUrlArray[selectedLocalIndex].object_url}
          webAppId={webAppId}
          output_id={localUrlArray[selectedLocalIndex].id}
          taskId={taskId}
          onVideoDeleted={handleImageDeleted}
          isExportMode={isExportMode}
          isEditWorkflowMode={isEditWorkflowMode}
          setCoverImageUrl={setCoverImageUrl}
        />
      )}

      {localUrlArray[selectedLocalIndex]?.object_url && (
        <div>
          <UnknownFile
            open={isUnknownFileOpen}
            onOpenChange={handleUnknownFileChange}
            fileUrl={localUrlArray[selectedLocalIndex]?.object_url}
            output_id={localUrlArray[selectedLocalIndex]?.id}
            onFileDeleted={handleImageDeleted}
          />
        </div>
      )}
    </>
  );
}
