'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { usePageState } from '../../../store/usePageStore';
import ModelList from './components/ModelList';
import { PageCacheData } from './types';
import { Button } from '@/components/ui/button';

export default function Mine() {
  const router = useRouter();
  const pathname = usePathname();
  const { pageStates, updatePageState, getCachedData, updatePageCache } = usePageState();
  
  // 类型断言转换，确保类型兼容
  const typedGetCachedData = (pageName: string) => getCachedData(pageName) as PageCacheData | null;
  const typedUpdatePageCache = (pageName: string, data: PageCacheData) => updatePageCache(pageName, data);
  
  const [activeTab, setActiveTab] = useState('my');
  // 路由变化监听
  useEffect(() => {
    // 只需监听路由变化，其余功能已移至ModelList组件
    return () => {};
  }, [pathname]);

  function MyModelList(mode: string) {
    return (
      <ModelList 
          pageName={mode}
          title={mode === "my" ? "我发布的" : "我收藏的"}
          mode={mode}
          pageState={pageStates}
          updatePageState={updatePageState}
          getCachedData={typedGetCachedData}
          updatePageCache={typedUpdatePageCache}
          uploadButtonText="上传模型"
          searchPlaceholder="搜索内容..."
          modelTypes={["LoRA", "Controlnet", "Checkpoint", "Workflow"]}
          defaultSelectedModelTypes={["LoRA", "Controlnet", "Checkpoint", "Workflow"]}
          onModelClick={(modelId) => router.push(`/pc/community/models/my/${modelId}`)}
        />
    )
  }
  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-row mt-2">
          <Button 
            variant="secondary" 
            className={`
              rounded-r-none
              rounded-l-md
              rounded-t-md
              ${activeTab === 'my' ? 'bg-slate-200/30 hover:bg-slate-200/40' : ''}
            `}
            onClick={() => setActiveTab('my')}>
            我发布的
          </Button>
          <Button 
            variant="secondary" 
            className={`
              rounded-r-md
              rounded-l-none
              rounded-t-md
              ${activeTab === 'my_fork' ? 'bg-slate-200/30 hover:bg-slate-200/40' : ''}
            `}
            onClick={() => setActiveTab('my_fork')}>
            我收藏的
          </Button>
        </div>
      </div>
      { activeTab === 'my' && MyModelList("my") }
      { activeTab === 'my_fork' && MyModelList("my_fork") }
    </>
  );
} 