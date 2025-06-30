'use client';

import { useState, useEffect } from 'react';
import NextImage from 'next/image';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, ArrowDownToLine, Trash2 } from 'lucide-react';
import VTooltip from '@/components/pc/models/vTooltip';
import { Button } from '@/components/ui/button';
import { vConfirm } from '@/components/vConfirm';
import { clientFetch } from '@/utils/clientFetch';
import makeIcon from '@/assets/images/make.svg';
// import { useTaskStore } from '@/store/taskStore';

interface ImageViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl: string;
  imageUrls?: string[]; 
  initialIndex?: number;
  ouput_id: number;
  onImageDeleted?: (deletedOutputId?: number) => void;
}

export default function ImageViewer({ 
  open, 
  onOpenChange, 
  imageUrl, 
  imageUrls, 
  initialIndex = 0,
  ouput_id,
  onImageDeleted
}: ImageViewerProps) {
  // 如果提供了图片数组，使用它，否则只使用单个图片URL
  const images = imageUrls || [imageUrl];
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  
  // 重置状态
  useEffect(() => {
    if (open) {
      setCurrentIndex(initialIndex);
      setScale(1);
      setRotation(0);
    }
  }, [open, initialIndex]);
  
  // 获取任务列表相关方法
  // const { tasksList, setTasksList } = useTaskStore();

  // 关闭查看器的处理函数
  const handleClose = () => {
    onOpenChange(false);
  };

  // 切换到下一张图片
  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
    // 重置缩放和旋转
    setScale(1);
    setRotation(0);
  };

  // 切换到上一张图片
  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    // 重置缩放和旋转
    setScale(1);
    setRotation(0);
  };
  
  // 放大图片
  const zoomIn = () => {
    setScale((prev) => Math.min(prev + 0.25, 3));
  };
  
  // 缩小图片
  const zoomOut = () => {
    setScale((prev) => Math.max(prev - 0.25, 0.5));
  };
  
  // 旋转图片
  const rotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const downloadImage = () => {
    const image = new Image();
    image.src = images[currentIndex];
    image.onload = () => {
      const a = document.createElement('a');
      a.target = '_blank';
      a.href = image.src;
      a.download = `image-${currentIndex + 1}.jpg`;
      a.click();
    };
    image.onerror = () => {
      console.error('图片加载失败');
    };
  };

  const deleteImage = async () => {
    const isConfirm = await vConfirm('确定要删除该图片吗？', {
      // confirmText: '删除',
      cancelText: '再想想',
      confirmColor: 'bg-red-600'
    })
    if (!isConfirm) return 
    console.log('开始删除图片:', ouput_id);
    
    const res = await clientFetch(`/w/v1/comfy/task/output/${ouput_id}`, {
      method: 'DELETE',
    }).catch(error => {
      console.error('删除图片失败:', error);
      return { code: -1 };
    });
    
    console.log('删除图片响应:', res);
    
    // 无论响应如何，强制关闭对话框
    handleClose();
    
    // 使用回调通知而不是修改全局状态
    if (res.code === 0 || res.status === 200 || res.success) {
      console.log('删除成功，调用回调');
      if (onImageDeleted) {
        onImageDeleted(ouput_id);
      }
    }
  };

  const makeCopyImage = async () => {
    console.log('做同款');
    const res = await clientFetch(`/w/v1/comfy/task/output/${ouput_id}/workflow`, {
      method: 'GET',
    }).catch(error => {
      console.error('做同款失败:', error);
      return { code: -1 };
    });
    console.log('做同款响应:', res);
  };

  // 处理键盘按键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      
      switch (e.key) {
        case 'Escape':
          handleClose();
          break;
        case 'ArrowLeft':
          prevImage();
          break;
        case 'ArrowRight':
          nextImage();
          break;
        case '+':
          zoomIn();
          break;
        case '-':
          zoomOut();
          break;
        case 'r':
          rotate();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, images.length]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 border-none bg-transparent shadow-none overflow-hidden">
        {/* 为屏幕阅读器添加标题，但视觉上隐藏 */}
        <DialogTitle className="sr-only">图片查看器</DialogTitle>
        
        <div className="relative w-[95vw] h-[95vh] flex items-center justify-center">
          {/* 图片 */}
          <div className="relative max-w-full max-h-[90vh] overflow-hidden">
            <img 
              src={images[currentIndex]} 
              alt="大图预览" 
              className="max-w-full max-h-[90vh] object-contain transition-transform duration-200"
              style={{ 
                transform: `scale(${scale}) rotate(${rotation}deg)`,
                transformOrigin: 'center center'
              }}
            />
          </div>
          
          {/* 导航按钮 - 只有多于一张图片时显示 */}
          {images.length > 1 && (
            <>
              <button 
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 rounded-full p-2 text-white hover:bg-black/70 transition-colors"
                onClick={prevImage}
              >
                <ChevronLeft className="h-6 w-6" />
                <span className="sr-only">上一张图片</span>
              </button>
              
              <button 
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 rounded-full p-2 text-white hover:bg-black/70 transition-colors"
                onClick={nextImage}
              >
                <ChevronRight className="h-6 w-6" />
                <span className="sr-only">下一张图片</span>
              </button>
              
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white bg-black/50 px-3 py-1 rounded-full">
                {currentIndex + 1} / {images.length}
              </div>
            </>
          )}
          
          {/* 图片控制按钮 */}
          <div className="absolute bottom-4 right-4 flex space-x-2">
            <VTooltip content="做同款">
              <Button className='bg-purple-700/90 hover:bg-purple-500/80' variant={'secondary'} onClick={makeCopyImage}>
                <NextImage src={makeIcon} alt='download' className='w-4 h-4' />
              </Button>
            </VTooltip>
            <VTooltip content="下载">
              <Button className='bg-purple-700/90 hover:bg-purple-500/80' variant={'secondary'} onClick={downloadImage}>
                <ArrowDownToLine className="h-5 w-5" />
              </Button>
            </VTooltip>
            <VTooltip content="删除">
              <Button className='bg-purple-700/90 hover:bg-purple-500/80' variant={'secondary'} onClick={deleteImage}>
                <Trash2 className="h-5 w-5" />
              </Button>
            </VTooltip>
            
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 