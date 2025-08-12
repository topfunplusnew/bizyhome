'use client';
import { useRef, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Cookies from 'js-cookie';
import { LoaderCircle } from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
// import { useToast } from '@/components/ui/use-toast';
import { useUserStore } from '@/store/userStore';
import { uuid25 } from '@/utils/utils';
import { ComfyUIHeader } from '@/components/pc/models/ComfyUIHeader';
import TaskSidebar from '@/components/pc/models/TaskSidebar';
import { useIframeMessage } from '@/hooks/useIframeMessage';
// import { useWebSocketConnection } from '@/hooks/useWebSocketConnection';
import { useWorkflowLoader } from '@/hooks/useWorkflowLoader';

export default function ComfyUiPageRefactored() {
  const ref = useRef<HTMLIFrameElement>(null);
  const [iframeSrc, setIframeSrc] = useState('');
  const [iframeLoadedOver, setIframeLoadedOver] = useState(false);
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  const [detail, setDetail] = useState<any>(null);
  const searchParams = useSearchParams();
  const workflowId = searchParams?.get('id') || null;
  // const { toast } = useToast();
  const { fetchUserMetadata } = useUserStore();
  const {
    setIframeRef,
    postMessage,
    postMessageSafely,
    runWorkflow,
    toPublish: storeToPublish,
  } = useTaskStore();

  // 使用自定义hooks
  const { iframeReady, iframeLoaded, setIframeReady, setIframeLoaded, handleMessageTypes } =
    useIframeMessage(iframeSrc, workflowId, setShowRightSidebar);

  const { handleWorkflowLoad } = useWorkflowLoader(iframeReady, iframeLoaded, setDetail);

  // const socket = useWebSocketConnection(workflowId, setDetail);

  // 设置 iframe ref 到 store
  useEffect(() => {
    setIframeRef(ref);
  }, [setIframeRef]);

  // 消息监听
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== ref.current?.contentWindow) return;

      if (!iframeReady) {
        setIframeReady(true);
        setTimeout(() => {
          postMessage('setCookie', {
            name: 'bizy_token',
            value: Cookies.get('auth_token'),
            days: 30,
          });
          fetchUserMetadata().then(e => {
            postMessage('setCookie', {
              name: 'user_id',
              value: e?.id,
              days: 30,
            });
            setIframeLoadedOver(true);
          });
        }, 100);
      }

      if (event.data && event.data.type === 'functionResult') {
        const method = event.data.method as keyof typeof handleMessageTypes;
        if (handleMessageTypes[method]) {
          handleMessageTypes[method](event.data);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [iframeReady, handleMessageTypes, postMessage, fetchUserMetadata, setIframeReady]);

  // 初始化
  useEffect(() => {
    sessionStorage.setItem('LCLink', uuid25());
    setIframeSrc(`http://localhost:8188?t=${new Date().getTime()}`);
    // setIframeSrc(`${process.env.NEXT_PUBLIC_COMFY_URL}?t=${new Date().getTime()}`);

    return () => {
      postMessageSafely('clearCanvas', {}, false);
    };
  }, [postMessageSafely]);

  // iframe加载完成处理
  const handleIframeLoad = async () => {
    setIframeLoaded(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    await handleWorkflowLoad();
  };

  // 业务逻辑处理函数
  const handleRunWorkflow = () => {
    runWorkflow();
  };

  const handlePublish = () => {
    storeToPublish();
  };

  const handleUploadWorkflow = () => {
    // 这个逻辑已经在 ComfyUIToolbar 中处理
  };

  const handleConvertToBizyAir = () => {
    postMessage('graphToPrompt', {});
  };

  return (
    <div className="w-screen h-screen flex flex-col">
      {!iframeLoadedOver && (
        <div className="w-screen h-screen flex justify-center items-center fixed top-0 left-0 z-[100] bg-black">
          <LoaderCircle className="w-20 h-20 animate-spin stroke-white/40 stroke-1" />
        </div>
      )}

      <ComfyUIHeader
        workflowId={workflowId}
        detail={detail}
        onUploadWorkflow={handleUploadWorkflow}
        onConvertToBizyAir={handleConvertToBizyAir}
        onRunWorkflow={handleRunWorkflow}
        onPublish={handlePublish}
      />

      <div className="w-full flex-1 flex gap-2 overflow-hidden">
        <div className="h-full flex-1 transition-all duration-300">
          {iframeSrc && (
            <iframe
              ref={ref}
              width="100%"
              height="100%"
              src={iframeSrc}
              onLoad={handleIframeLoad}
            />
          )}
        </div>
        <TaskSidebar
          showRightSidebar={showRightSidebar}
          setShowRightSidebar={setShowRightSidebar}
          onToggleClick={() => postMessage('getClientId', {})}
        />
      </div>
    </div>
  );
}
