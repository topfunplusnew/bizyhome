'use client';

import { useState, useEffect, useRef } from 'react';
import { ZoomIn } from 'lucide-react';
import ImageViewer from './ImageViewer';

interface TaskListImageProps {
  urlArray: any[];
  status?: string;
  onCancel?: () => void;
}

export default function TaskListImage({ urlArray, onCancel }: TaskListImageProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [localUrlArray, setLocalUrlArray] = useState(urlArray);
  const isDeleting = useRef(false);


  useEffect(() => {
    if (!isDeleting.current) {
      setLocalUrlArray(urlArray);
    }
  }, [urlArray]);


  const imageUrls = localUrlArray.map((item: any) => item.object_url);


  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setIsViewerOpen(true);
  };


  const handleImageDeleted = (deletedOutputId?: number) => {
    isDeleting.current = true;


    setIsViewerOpen(false);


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

  return (
    <>
      <div className="w-full grid grid-cols-2 gap-1">
        {
          localUrlArray.map((output: any, index: number) => (
            output.object_url && output.output_ext != '.glb' && (
              <div
                key={output.id}
                className="relative cursor-pointer overflow-hidden group"
                onClick={() => handleImageClick(index)}
              >
                <img
                  src={output.object_url}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                {/* 悬停时显示的放大图标 */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                    <ZoomIn className="text-white h-8 w-8" />
                  </div>
                </div>

              </div>
            )
          ))
        }
      </div>

      {/* 大图查看器 */}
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
    </>
  );
}