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
import { useTaskStore } from '@/store/taskStore';
import { imageToOss } from '@/components/common/upload/imageToOss';
import { calculateHash } from '@/components/common/upload/computeHash';
import { useSearchParams } from 'next/navigation';
// import { useRouter } from 'next/navigation';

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
  // const router = useRouter();
  // 如果提供了图片数组，使用它，否则只使用单个图片URL
  const images = imageUrls || [imageUrl];
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(false); // 添加loading状态
  const searchParams = useSearchParams();
  const { 
    loadWorkflow, 
    // saveWorkflow, 
    clearCanvas, 
    setWorkflowJsonName
  } = useTaskStore();
  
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

  const downloadImage = async () => {
    try {
      setLoading(true);
      const imageUrl = images[currentIndex];
      
      // 首先尝试直接下载
      try {
        const response = await fetch(imageUrl);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `image-${currentIndex + 1}.jpg`;
        a.style.display = 'none';
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(blobUrl);
        return;
      } catch (fetchError) {
        console.warn('直接下载失败，尝试后端代理:', fetchError);
      }
      
      // 如果直接下载失败，通过后端代理下载
      const proxyResponse = await fetch('/api/special/download-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageUrl })
      });
      
      if (!proxyResponse.ok) {
        throw new Error('后端代理下载失败');
      }
      
      // 获取文件扩展名
      const contentDisposition = proxyResponse.headers.get('content-disposition');
      let filename = `image-${currentIndex + 1}.jpg`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match) {
          filename = match[1];
        }
      }
      
      // 创建blob并下载
      const blob = await proxyResponse.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      a.style.display = 'none';
      
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(blobUrl);
      
    } catch (error) {
      console.error('图片下载失败:', error);
      
      // 备用方案：直接在新标签页打开图片
      const a = document.createElement('a');
      a.href = images[currentIndex];
      a.target = '_blank';
      a.click();
      
    } finally {
      setLoading(false);
    }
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
      return { code: -1, error: true };
    });
    
    console.log('删除图片响应:', res);
    console.log('响应类型:', typeof res);
    console.log('响应属性:', Object.keys(res || {}));
    
    // 无论响应如何，强制关闭对话框
    handleClose();
    
    // 改进条件判断，涵盖更多可能的成功响应格式
    const isSuccess = !res.error && (
      res.code === 0 || 
      res.status === 200 || 
      res.success === true ||
      res.ok === true ||
      (res.status >= 200 && res.status < 300) ||
      // 如果没有明确的错误标识，也认为是成功
      (!res.code && !res.status && !res.hasOwnProperty('success') && !res.error)
    );
    
    console.log('判断删除是否成功:', isSuccess);
    
    // 使用回调通知而不是修改全局状态
    if (isSuccess) {
      console.log('删除成功，调用回调');
      if (onImageDeleted) {
        onImageDeleted(ouput_id);
      }
    } else {
      console.log('删除可能失败，但仍然调用回调以保持UI一致性');
      // 即使删除失败，也调用回调来刷新任务列表，让用户看到最新状态
      if (onImageDeleted) {
        onImageDeleted(ouput_id);
      }
    }
  };

  const makeCopyImage = async () => {
    try {
      // 开始loading
      setLoading(true);
      
      const res = await clientFetch(`/w/v1/comfy/task/output/${ouput_id}/workflow`, {
        method: 'GET',
      }).catch(error => {
        console.error('做同款失败:', error);
        return { code: -1 };
      });
      
      const isConfirm = await vConfirm(<p>请选择再次生成的位置，<br />⚠️ 提示：覆盖操作无法撤销，请谨慎选择</p>, {
        confirmText: '覆盖当前画布',
        cancelText: '在新画布中生成',
        confirmColor: 'bg-red-600'
      })
      
      if (isConfirm) {
        const workflowId = searchParams?.get('id');
        clearCanvas('noPrompt');
        setWorkflowJsonName(res.data.name);
        
        await clientFetch(`/x/v1/comfy/draft/${workflowId}/rename`, {
          method: 'PUT',
          body: {
            name: res.data.name
          }
        });
        
        const workflowJsonData = await clientFetch(`/special/comfy/ossjson?url=${res.data.content_url}`)
        loadWorkflow(workflowJsonData.data);

        const file = new File([JSON.stringify(workflowJsonData.data)], 'workflow.json', { type: 'application/json' });
        const ossRes = await imageToOss(file, 'drafts');
        let node_num = 0;
        if (workflowJsonData.data.nodes && workflowJsonData.data.nodes.length) {
          node_num = workflowJsonData.data.nodes.length;
        }
        const hashObj = await calculateHash(new File([JSON.stringify(workflowJsonData.data)], 'workflow.json', { type: 'application/json' }));
        const checksum = hashObj.sha256sum
        
        await clientFetch(`/x/v1/comfy/draft/${workflowId}/save`, {
          method: 'PUT',
          body: {
            // id: workflowId,
            content_key: ossRes.ossTokenFile.object_key,
            node_num,
            checksum
          }
        })
      } else {
        const resDraft = await clientFetch('/x/v1/comfy/draft', {
          method: 'POST',
          body: {
            "name": res.data.name,
            "create_mode": "TASK_OUTPUT",
            "comfy_task_output_id": ouput_id
          }
        });
        // router.push(`/comfy-ui?id=${resDraft.data.id}&load=local`);
        window.open(`/comfy-ui?id=${resDraft.data.id}&load=local`, '_blank');
      }
    } catch (error) {
      console.error('makeCopyImage 执行失败:', error);
    } finally {
      // 关闭loading
      setLoading(false);
      handleClose();
    }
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
        
        {/* Loading 遮罩层 */}
        {loading && (
          <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
              <p className="text-white mt-4">处理中...</p>
            </div>
          </div>
        )}
        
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
            <VTooltip content="再次生成">
              <Button 
                className='bg-purple-700/90 hover:bg-purple-500/80' 
                variant={'secondary'} 
                onClick={makeCopyImage}
                disabled={loading}
              >
                <NextImage src={makeIcon} alt='download' className='w-4 h-4' />
              </Button>
            </VTooltip>
            <VTooltip content="下载">
              <Button className='bg-purple-700/90 hover:bg-purple-500/80' variant={'secondary'} onClick={downloadImage}>
                <ArrowDownToLine className="h-5 w-5" />
              </Button>
            </VTooltip>
            <VTooltip content="删除">
              <Button className='bg-red-600 hover:bg-red-600/80' variant={'secondary'} onClick={deleteImage}>
                <Trash2 className="h-5 w-5" />
              </Button>
            </VTooltip>
            
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 