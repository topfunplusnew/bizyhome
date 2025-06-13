'use client';

import { useState, useEffect, useRef } from 'react';
import { ZoomIn, Download, Trash2 } from 'lucide-react';
import ImageViewer from './ImageViewer';
import VideoPlayer from './VideoPlayer';
import DExample from '@/assets/images/3d-example.jpg';
import { vConfirm } from '@/components/vConfirm';
import { clientFetch } from '@/utils/clientFetch';


interface TaskListImageProps {
  urlArray: any[];
  status?: string;
  onCancel?: () => void;
}

export default function TaskListImage({ urlArray, onCancel }: TaskListImageProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [isVideoPlayerOpen, setIsVideoPlayerOpen] = useState(false);
  const [localUrlArray, setLocalUrlArray] = useState(urlArray);
  const isDeleting = useRef(false);

  useEffect(() => {
    if (!isDeleting.current) {
      setLocalUrlArray(urlArray);
    }
  }, [urlArray]);

  const imageUrls = localUrlArray
    .filter((item: any) => !['.mp4', '.webm', '.glb'].includes(item.output_ext))
    .map((item: any) => item.object_url);

  const handleImageClick = (index: number) => {
    const item = localUrlArray[index];
    setSelectedImageIndex(index);

    if (item.output_ext === '.glb') {
      
    } else if (item.output_ext === '.mp4' || item.output_ext === '.webm') {
      // 如果是视频文件，打开视频播放器
      setIsVideoPlayerOpen(true);
    } else {
      // 如果是图片，打开图片查看器
      setIsViewerOpen(true);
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
  const del3dExample = async (id: number) => {
    const isConfirm = await vConfirm('确定要删除吗？', {
      // confirmText: '删除',
      cancelText: '再想想',
      confirmColor: 'bg-red-600'
    })
    if (!isConfirm) return 
    await clientFetch(`/comfy/task/output/${id}`, {
      method: 'DELETE',
    })
    handleImageDeleted(id);
  }
  const renderFileIcon = (output: any) => {
    if (output.output_ext === '.glb') {
      return <>
        <Download className="text-white h-8 w-8 hover:text-white/80" onClick={() => window.open(output.object_url, '_blank')} />
        <Trash2 className="text-white h-8 w-8 mt-4 hover:text-white/80" onClick={() => del3dExample(output.id)} />
      </>;
    } else if (output.output_ext === '.mp4' || output.output_ext === '.webm') {
      return <svg className="text-white h-8 w-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 5.14V19.14L19 12.14L8 5.14Z" fill="currentColor"/>
      </svg>;
    }
    return <ZoomIn className="text-white h-8 w-8" />;
  };

  return (
    <>
      <div className="w-full grid grid-cols-2 gap-1">
        {localUrlArray.map((output: any, index: number) => (
          output.object_url && (
            <div
              key={output.id}
              className="relative cursor-pointer overflow-hidden group"
              onClick={() => handleImageClick(index)}
            >
              {output.output_ext === '.mp4' || output.output_ext === '.webm' ? (
                <img 
                  src={`${output.object_url}?x-oss-process=video/snapshot,t_7000,f_jpg,w_800,h_600,m_fast`}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                output.output_ext == '.glb' ? (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <img src={DExample.src} alt="" className="w-full h-full" />
                  </div>
                ) : (
                  <img
                    src={output.object_url}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )
              )}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                  {renderFileIcon(output)}
                </div>
              </div>
            </div>
          )
        ))}
      </div>

      {/* 图片查看器 */}
      {imageUrls.length > 0 && (
        <ImageViewer
          open={isViewerOpen}
          onOpenChange={handleDialogChange}
          imageUrl={imageUrls[0]}
          imageUrls={imageUrls}
          initialIndex={selectedImageIndex}
          ouput_id={localUrlArray[selectedImageIndex]?.id}
          onImageDeleted={handleImageDeleted}
        />
      )}

      {/* 视频播放器 */}
      {localUrlArray[selectedImageIndex]?.object_url && (
        <VideoPlayer
          open={isVideoPlayerOpen}
          onOpenChange={handleVideoPlayerChange}
          videoUrl={localUrlArray[selectedImageIndex].object_url}
          output_id={localUrlArray[selectedImageIndex].id}
          onVideoDeleted={handleImageDeleted}
        />
      )}
    </>
  );
}