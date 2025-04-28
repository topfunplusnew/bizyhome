'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { usePageState } from '../../../store/usePageStore';
import ModelList from './components/ModelList';
import { PageCacheData } from './types';

export default function MainContent() {
  const router = useRouter();
  const pathname = usePathname();
  const { pageStates, updatePageState, getCachedData, updatePageCache } = usePageState();
  
  // 类型断言转换，确保类型兼容
  const typedGetCachedData = (pageName: string) => getCachedData(pageName) as PageCacheData | null;
  const typedUpdatePageCache = (pageName: string, data: PageCacheData) => updatePageCache(pageName, data);
  
  // 路由变化监听
  useEffect(() => {
    // 只需监听路由变化，其余功能已移至ModelList组件
    return () => {};
  }, [pathname]);

  return (
    <ModelList 
      pageName="models"
      title="社区模型"
      mode="publicity"
      pageState={pageStates}
      updatePageState={updatePageState}
      getCachedData={typedGetCachedData}
      updatePageCache={typedUpdatePageCache}
      uploadButtonText="上传模型"
      searchPlaceholder="搜索内容..."
      modelTypes={["LoRA", "Controlnet", "Checkpoint"]}
      defaultSelectedModelTypes={["LoRA", "Controlnet", "Checkpoint"]}
      onModelClick={(modelId) => router.push(`/pc/community/models/publicity/${modelId}`)}
    />
  );
} 