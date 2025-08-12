'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { usePageState } from '../../../store/usePageStore';
import ModelList from './components/ModelList';
import { PageCacheData } from './types';
import { Button } from '@/components/ui/button';
import { Package, Plus } from 'lucide-react';
import { clientFetch } from '@/utils/clientFetch';

export default function Mine() {
  const pathname = usePathname();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [modelTypes, setModelTypes] = useState<string[]>([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const { pageStates, updatePageState, getCachedData, updatePageCache } = usePageState();
  const router = useRouter();
  // 类型断言转换，确保类型兼容
  const typedGetCachedData = (pageName: string) => getCachedData(pageName) as PageCacheData | null;
  const typedUpdatePageCache = (pageName: string, data: PageCacheData) =>
    updatePageCache(pageName, data);

  const [activeTab, setActiveTab] = useState('my');

  const getModelTypes = async () => {
    try {
      setIsLoadingTypes(true);
      const res = await clientFetch('/special/community/model_types');
      const types = res.data.map((e: any) => e.value);
      setModelTypes([...types, 'Application', 'Workflow']);
      console.log('Mine页面模型类型已加载:', types);
    } catch (error) {
      console.error('Mine页面获取模型类型失败:', error);
      // 设置默认的模型类型，确保组件能正常工作
      setModelTypes(['LoRA', 'Controlnet', 'Checkpoint', 'Workflow']);
    } finally {
      setIsLoadingTypes(false);
    }
  };
  // 路由变化监听
  useEffect(() => {
    // 路由变化时重新获取模型类型
    getModelTypes();
    return () => {};
  }, [pathname]);

  function MyModelList(mode: string) {
    // 如果模型类型还在加载中，显示加载状态
    if (isLoadingTypes) {
      return (
        <div className="flex justify-center items-center h-full">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      );
    }

    return (
      <ModelList
        pageName={mode}
        title={mode === 'my' ? '我发布的' : '我收藏的'}
        mode={mode}
        pageState={pageStates}
        updatePageState={updatePageState}
        getCachedData={typedGetCachedData}
        updatePageCache={typedUpdatePageCache}
        uploadButtonText="上传模型"
        searchPlaceholder="搜索内容..."
        modelTypes={modelTypes}
        defaultSelectedModelTypes={[]}
        onModelClick={(modelId, modelData: any) => {
          // 获取模型数据
          const model = modelData || {};
          console.log(model, 'model----');

          console.log('点击模型数据:', model);

          // 如果是Application类型，跳转到comfy-ui页面
          if (model.type === 'Application') {
            console.log('检测到Application类型');
            // 使用应用ID跳转到应用详情页
            window.open(`/community/app/${modelId}?source=${mode}`, '_blank');
            return;
          }

          // 默认行为：跳转到模型详情页
          window.open(`/community/models/my/${modelId}?type=${mode}`, '_blank');
        }}
      />
    );
  }
  return (
    <>
      <div className="flex justify-between pr-4 mt-2">
        <div className="flex flex-row mt-2">
          <Button
            variant="secondary"
            className={`
              rounded-r-none
              rounded-l-md
              rounded-t-md
              ${activeTab === 'my' ? 'bg-slate-200/30 hover:bg-slate-200/40' : ''}
            `}
            onClick={() => setActiveTab('my')}
          >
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
            onClick={() => setActiveTab('my_fork')}
          >
            我收藏的
          </Button>
        </div>
        {/* setShowCreateDialog(true) */}

        <Button
          onClick={() => router.push('/publish/model')}
          className="rounded-full text-white bg-purple-700 hover:bg-purple-600 px-6"
        >
          <Plus className="w-4 h-4 mr-2" />
          发布模型
        </Button>
      </div>
      {activeTab === 'my' && MyModelList('my')}
      {activeTab === 'my_fork' && MyModelList('my_fork')}
      {showCreateDialog && (
        <div
          onClick={() => setShowCreateDialog(false)}
          className="w-screen h-screen flex justify-center items-center fixed top-0 left-0 z-50 bg-black/90"
        >
          <div className="w-96">
            {/* <h2 className="text-center text-2xl font-bold">创建新的工作流</h2> */}
            {/* <p className="text-center text-sm text-gray-400 mt-4">选择你想要的开始的方式</p> */}
            <div className="flex justify-center items-center gap-4 mt-8">
              {/* <div
                onClick={e => {
                  e.stopPropagation();
                  router.push('/publish/workflow');
                }}
                className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-all duration-300 p-10 bg-purple-900/20 rounded-xl border border-slate-700"
              >
                <div className="w-24 h-24 bg-gradient-to-br from-purple-800 to-purple-400 flex justify-center items-center rounded-xl">
                  <Workflow className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-sm font-bold">发布工作流</h3>
              </div> */}
              <div
                onClick={e => {
                  e.stopPropagation();
                  router.push('/publish/model');
                }}
                className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-all duration-300 p-10 bg-blue-900/20 rounded-xl border border-slate-700"
              >
                <div className="w-24 h-24 bg-gradient-to-bl from-blue-800 to-blue-400 flex justify-center items-center rounded-xl">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-sm font-bold">发布模型</h3>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
