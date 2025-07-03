"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Sidebar from "@/components/pc/models/Sidebar";
import HomeHeader from "@/components/pc/models/homeHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, Clock3, Sparkles, FolderUp } from "lucide-react";
import { clientFetch } from "@/utils/clientFetch";
import { imageToOss } from '@/components/common/upload/imageToOss';
import { debounce } from '@/utils/utils';
import VTooltip from '@/components/pc/models/vTooltip';

// 假设这些是工作流卡片上的图标
import downloadIcon from "@/assets/images/icon-model-download.svg";
import copyIcon from "@/assets/images/icon-model-copy.svg";
import deleteIcon from "@/assets/images/material-symbols--delete-outline-rounded.svg";
import editTwotone from '@/assets/images/line-md--edit-twotone.svg'
import tdesignEnter from '@/assets/images/tdesign--enter.svg'
import { useRouter } from "next/navigation";
import { useLocalFile } from "@/store/loadingWorkflow";
import { vConfirm } from "@/components/vConfirm";

// 移除全局标志，使用组件级别的防重复机制

// 定义安全异步函数，用于处理请求错误
const safeAwait = async <T,>(promise: Promise<T>): Promise<[Error | null, T | null]> => {
    try {
        const result = await promise;
        return [null, result];
    } catch (error) {
        return [error as Error, null];
    }
};

interface Workflow {
    content_url: string;
    id: number;
    name: string;
    updated_at: string;
    isEditing?: boolean;
    inputRef?: React.RefObject<HTMLInputElement>;
}

export default function WorkbenchPage() {
    const router = useRouter();
    const { setWorkflowJson, setWorkflowJsonName } = useLocalFile();
    
    // 工作流数据
    const [workflows, setWorkflows] = useState<Workflow[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(true);
    const [pageLoading, setPageLoading] = useState(false);

    // 搜索关键词
    const [searchKeyword, setSearchKeyword] = useState('');
    const [showCreateWorkflowDialog, setShowCreateWorkflowDialog] = useState(false);
    
    // 引用和状态跟踪
    const containerRef = useRef<HTMLDivElement>(null);
    const initialLoadRef = useRef(false);
    const isComponentMounted = useRef(true);
    const loadingRef = useRef(false);
    const lastLoadedPageRef = useRef<number>(0);
    const isInitialLoadingRef = useRef(false);
    const lastRequestTimeRef = useRef<number>(0);
    const lastRequestParamsRef = useRef<string>('');

    const [showInner, setShowInner] = useState(false);

    // 组件挂载和卸载处理
    useEffect(() => {
        isComponentMounted.current = true;
        document.documentElement.style.overflow = 'hidden';
        
        setTimeout(() => {
            setShowInner(true);
        }, 1000);
        return () => {
            isComponentMounted.current = false;
            document.documentElement.style.overflowY = 'auto';
        };
    }, []);

    // 监听滚动事件，实现无限滚动加载
    useEffect(() => {
        const handleScroll = () => {
            if (!containerRef.current || !hasMore || loadingRef.current) return;

            const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
            
            // 滚动到底部时加载更多，优化触发条件，距离底部200px时就开始加载
            if (scrollHeight - scrollTop - clientHeight < 200) {
                // 检查最近一次加载的页码是否与当前页码相同，避免重复加载
                if (lastLoadedPageRef.current === currentPage) {
                    // 加载下一页
                    const nextPage = currentPage + 1;
                    
                    // 先设置加载标志，防止重复触发
                    loadingRef.current = true;
                    
                    // 更新状态并加载下一页
                    setCurrentPage(nextPage);
                }
            }
        };

        const currentContainer = containerRef.current;
        if (currentContainer) {
            currentContainer.addEventListener('scroll', handleScroll);
        }

        return () => {
            if (currentContainer) {
                currentContainer.removeEventListener('scroll', handleScroll);
            }
        };
    }, [hasMore, currentPage]);

    // 监听页码变化，加载对应页数据
    useEffect(() => {
        // 只有在初始化完成后且不在初始加载期间且页码大于已加载页码时才请求
        if (initialLoadRef.current && !isInitialLoadingRef.current && currentPage > lastLoadedPageRef.current && hasMore) {
            fetchWorkflows(currentPage);
        }
    }, [currentPage, hasMore]);

    // 初始加载数据 - 使用更严格的控制
    useEffect(() => {
        // 防止严格模式下的重复执行
        let isCancelled = false;
        
        const initLoad = async () => {
            if (initialLoadRef.current || isInitialLoadingRef.current) return;
            
            initialLoadRef.current = true;
            isInitialLoadingRef.current = true;
            
            // 延迟一点确保状态稳定
            await new Promise(resolve => setTimeout(resolve, 10));
            
            if (!isCancelled && isComponentMounted.current) {
                fetchWorkflows(1);
            }
        };
        
        initLoad();
        
        return () => {
            isCancelled = true;
        };
    }, []);
    
    // 搜索关键词变化的标志
    const [searchInitialized, setSearchInitialized] = useState(false);
    
    // 处理搜索关键词变化
    useEffect(() => {
        // 跳过初始化时的搜索，避免重复请求
        if (!initialLoadRef.current || !searchInitialized) {
            if (initialLoadRef.current && !searchInitialized) {
                setSearchInitialized(true);
            }
            return;
        }
        
        // 使用防抖，避免频繁搜索
        const handler = setTimeout(() => {
            // 重置分页并刷新数据
            setCurrentPage(1);
            lastLoadedPageRef.current = 0;
            setWorkflows([]);
            setHasMore(true);
            // 重置初始加载标志，因为这是一次新的搜索
            isInitialLoadingRef.current = true;
            
            // 重置滚动位置
            if (containerRef.current) {
                containerRef.current.scrollTop = 0;
            }
            
            fetchWorkflows(1);
        }, 300);

        return () => clearTimeout(handler);
    }, [searchKeyword, searchInitialized]);

    const fetchWorkflows = async (page = 1) => {
        console.log('🚀 fetchWorkflows 被调用:', {
            page,
            searchKeyword,
            currentPage,
            lastLoadedPageRef: lastLoadedPageRef.current,
            isInitialLoadingRef: isInitialLoadingRef.current,
            initialLoadRef: initialLoadRef.current,
            callStack: new Error().stack?.split('\n').slice(1, 4)
        });

        // 如果组件已卸载，不执行任何操作
        if (!isComponentMounted.current) return;

        // 获取当前的搜索关键词
        const currentKeyword = searchKeyword;

        const param = {
            name: currentKeyword,
            current: page.toString(),
            page_size: '24',
        }

        // 生成请求参数的唯一标识
        const requestKey = JSON.stringify(param);
        const currentTime = Date.now();

        // 简化防重复逻辑：只检查200ms内的相同请求
        if (currentTime - lastRequestTimeRef.current < 200 && lastRequestParamsRef.current === requestKey) {
            console.log('❌ 防重复请求：跳过200ms内的重复请求', param);
            return;
        }

        // 更新请求时间和参数记录
        lastRequestTimeRef.current = currentTime;
        lastRequestParamsRef.current = requestKey;

        console.log('✅ 发送API请求:', param);

        // 更新记录和状态
        lastLoadedPageRef.current = page;
        loadingRef.current = true;

        // 设置加载状态
        if (page === 1) {
            setLoading(true);
        } else {
            setPageLoading(true);
        }
        
        // 使用safeAwait处理API请求
        const [error, result] = await safeAwait(clientFetch(`/x/v1/comfy/draft`, {
            method: 'GET',
            param
        }));

        // 重置加载状态
        const resetLoadingState = () => {
            if (isComponentMounted.current) {
                setLoading(false);
                setPageLoading(false);
            }
            loadingRef.current = false;
            // 如果是第一页，标记初始加载完成
            if (page === 1) {
                isInitialLoadingRef.current = false;
            }
        };

        // 错误处理
        if (error || !result || !isComponentMounted.current) {
            if (error) console.error('获取工作流失败:', error);
            resetLoadingState();
            return;
        }

        const newWorkflows = result.data.list || [];
        const totalCount = result.data.total || 0;

        if (newWorkflows.length === 0) {
            setHasMore(false);
        } else {
            // 更新数据
            if (page === 1) {
                setWorkflows(newWorkflows);
            } else {
                setWorkflows(prevWorkflows => [...prevWorkflows, ...newWorkflows]);
            }

            // 更新是否有更多数据
            const totalLoaded = (page === 1 ? 0 : workflows.length) + newWorkflows.length;
            setHasMore(totalLoaded < totalCount);
        }

        resetLoadingState();
    }

    const createWorkflow = async(e: any) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        
        // 使用safeAwait处理上传请求
        const [uploadError, uploadResult] = await safeAwait(imageToOss(file, 'drafts'));
        if (uploadError || !uploadResult) {
            console.error('上传文件失败:', uploadError);
            return;
        }
        
        // 创建草稿
        const [draftError, draftResult] = await safeAwait(clientFetch('/x/v1/comfy/draft', {
            method: 'POST',
            body: {
                "name": file.name,
                "create_mode": "LOCAL",
                "content_key": uploadResult.ossTokenFile.object_key
            }
        }));
        
        if (draftError || !draftResult) {
            console.error('创建草稿失败:', draftError);
            return;
        }
        
        reader.onload = async (event) => {
            try {
                const jsonContent = JSON.parse(event.target?.result as string);
                setWorkflowJson(jsonContent);
                setWorkflowJsonName(file.name);
                router.push(`/comfy-ui?load=local&id=${draftResult.data.id}`);
            } catch (error) {
                console.error('JSON解析错误:', error);
            }
        };

        reader.readAsText(file);
    }
    
    const createWorkflowLocal = async() => {
        const input = document.createElement('input');
        input.type = 'file';
        input.onchange = (e) => {
            createWorkflow(e);
        }
        input.click();
    }
    
    const createWorkflowBlank = async(create_mode: string) => {
        const [error, result] = await safeAwait(clientFetch('/x/v1/comfy/draft', {
            method: 'POST',
            body: {
                name: '未命名工作流',
                create_mode,
            }
        }));
        
        if (error || !result) {
            console.error('创建空白工作流失败:', error);
            return;
        }
        
        setWorkflowJsonName('未命名工作流');
        router.push(`/comfy-ui?load=blank&id=${result.data.id}`);
    }
    
    const toComfyUI = async ({id}: {id: number, content_url: string, name: string}) => {
        router.push(`/comfy-ui?load=local&id=${id}`);
    }
    
    const renameWorkflow = debounce(
        async (id: number, name: string) => {
            const [error] = await safeAwait(clientFetch(`/x/v1/comfy/draft/${id}/rename`, {
                method: 'PUT',
                body: {
                    name
                }
            }));

            if (error) {
                console.error('重命名工作流失败:', error);
                return;
            }
            setWorkflows(
                workflows.map(workflow => workflow.id === id 
                    ? 
                    { ...workflow, isEditing: false, name } 
                    : 
                    workflow
                )
            );
        }, 500
    )
    
    const copyWorkflow = async (id: number) => {
        const [error] = await safeAwait(clientFetch(`/x/v1/comfy/draft/${id}/copy`, {
            method: 'POST',
        }));
        
        if (error) {
            console.error('复制工作流失败:', error);
            return;
        }
        
        // 复制成功后刷新数据
        setCurrentPage(1);
        lastLoadedPageRef.current = 0;
        setWorkflows([]);
        setHasMore(true);
        isInitialLoadingRef.current = true;
        fetchWorkflows(1);
    }
    
    const downloadWorkflow = ({content_url}: {content_url: string}) => {
        if (content_url) {
            window.open(content_url, '_blank');
        }
    }
    
    const deleteWorkflow = async (id: number) => {
        const res = await vConfirm('删除之后无法恢复，确认删除吗？', {
            confirmText: '确认',
            cancelText: '再想想'
        });
        
        if (!res) {
            return;
        }
        
        const [error] = await safeAwait(clientFetch(`/x/v1/comfy/draft/${id}`, {
            method: 'DELETE'
        }));
        
        if (error) {
            console.error('删除工作流失败:', error);
            return;
        }
        
        // 删除后刷新数据
        setCurrentPage(1);
        lastLoadedPageRef.current = 0;
        setWorkflows([]);
        setHasMore(true);
        isInitialLoadingRef.current = true;
        fetchWorkflows(1);
    }

    const setIsEditing = (id: number, isEditing: boolean) => {
        setWorkflows(
            workflows.map(workflow => workflow.id === id 
                ? 
                { ...workflow, isEditing } 
                : 
                workflow
            )
        );
    }
    
    // 处理搜索输入
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchKeyword(e.target.value);
    };
    
    return (
        <div className="flex flex-col h-screen">
            <HomeHeader />
            <div className="flex-1 flex h-screen pt-[60px] box-border">
                <Sidebar currentPath="models" />
                <div className="flex-1 p-6 bg-black text-white h-full flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold">我的工作流</h1>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="搜索"
                                    value={searchKeyword}
                                    onChange={handleSearchChange}
                                    className="py-2 px-4 pl-10 rounded-full bg-slate-800 text-white border border-slate-700 focus:outline-none focus:border-purple-500"
                                />
                                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                            </div>
                            <Button onClick={() => setShowCreateWorkflowDialog(true)} className="rounded-full text-white bg-purple-700 hover:bg-purple-600 px-6">
                                <Plus className="w-4 h-4 mr-2" />
                                新建工作流
                            </Button>
                        </div>
                    </div>

                    <div 
                        ref={containerRef} 
                        className="grid grid-flow-row auto-rows-max sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 overflow-y-auto -mr-6 pr-6 scrollbar-custom"
                    >
                        {/* 初始加载状态 */}
                        {loading && workflows.length === 0 && (
                            <div className="col-span-full flex justify-center items-center p-12">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
                                    <p className="text-gray-400">加载中...</p>
                                </div>
                            </div>
                        )}
                        
                        {
                            showInner && (<>
                                {workflows.map((workflow) => (
                                    <div key={workflow.id} onClick={() => toComfyUI(workflow)} className="h-28 cursor-pointer bg-[#1E293B]/50 rounded-lg p-4 border border-slate-600 hover:bg-[#1E293B]/0 transition-all">
                                        {
                                            workflow.isEditing ? (
                                                <Input 
                                                    ref={workflow.inputRef}
                                                    onClick={e => e.stopPropagation()} 
                                                    className="flex-1 h-8 mr-8" type="text" 
                                                    value={workflow.name} 
                                                    onBlur={(e) => renameWorkflow(workflow.id, e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            renameWorkflow(workflow.id, workflow.name);
                                                        }
                                                    }}
                                                    onChange={(e) => setWorkflows(
                                                        workflows.map(
                                                            w => w.id === workflow.id 
                                                            ? 
                                                            { ...w, name: e.target.value } 
                                                            : 
                                                            w
                                                        )
                                                    )} />
                                            ) : (
                                                <h3 className="h-8 text-lg font-semibold truncate max-w-[95%]">{workflow.name}</h3>
                                            )
                                        }
                                        
                                        <div className="flex justify-between items-center mt-3 gap-2">
                                            <p className="text-sm text-gray-400 flex items-center flex-1 overflow-hidden">
                                                <Clock3 className="w-4 h-4 mr-2" />
                                                <span className="whitespace-nowrap text-ellipsis overflow-hidden flex-1">更新时间: {workflow.updated_at}</span>
                                            </p>
                                            <div className="flex items-center w-32 gap-1">
                                                {
                                                    !workflow.isEditing ? (
                                                        <VTooltip content="重命名">
                                                            <Button onClick={(e) => {
                                                                e.stopPropagation();
                                                                setIsEditing(workflow.id, true);
                                                            }} className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7">
                                                                <Image src={editTwotone} alt="重命名" width={16} height={16} />
                                                            </Button>
                                                        </VTooltip>
                                                    ) : (
                                                        <VTooltip content="保存">
                                                            <Button onClick={(e) => {
                                                                e.stopPropagation();
                                                                renameWorkflow(workflow.id, workflow.name);
                                                            }} className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7">
                                                                <Image src={tdesignEnter} alt="保存" width={16} height={16} />
                                                            </Button>
                                                        </VTooltip>
                                                    )
                                                }
                                                <VTooltip content="复制">
                                                    <Button onClick={(e) => {
                                                        e.stopPropagation();
                                                        copyWorkflow(workflow.id)
                                                    }} className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7">
                                                        <Image src={copyIcon} alt="复制" width={16} height={16} />
                                                    </Button>
                                                </VTooltip>
                                                <VTooltip content="下载">
                                                    <Button onClick={(e) => {
                                                        e.stopPropagation();
                                                        downloadWorkflow(workflow)
                                                    }} className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7">
                                                        <Image src={downloadIcon} alt="下载" width={16} height={16} />
                                                    </Button>
                                                </VTooltip>
                                                <VTooltip content="删除">
                                                    <Button onClick={(e) => {
                                                        e.stopPropagation();
                                                        deleteWorkflow(workflow.id)
                                                    }} className="bg-slate-900 border border-slate-700 hover:bg-slate-800 rounded-sm px-1.5 h-7">
                                                        <Image src={deleteIcon} alt="删除" width={16} height={16} />
                                                    </Button>
                                                </VTooltip>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </>)
                        }
                        
                        {/* 加载状态提示 */}
                        {pageLoading && (
                            <div className="col-span-full flex justify-center p-4">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                            </div>
                        )}
                        
                        {/* 无数据提示 */}
                        {!loading && workflows.length === 0 && (
                            <div className="col-span-full flex justify-center items-center p-8 text-slate-400">
                                暂无工作流数据
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {
                showCreateWorkflowDialog && (
                    <div 
                        onClick={() => setShowCreateWorkflowDialog(false)}
                        className="w-screen h-screen flex justify-center items-center fixed top-0 left-0 z-50 bg-black/90">
                        <div className="w-96">
                            <h2 className="text-center text-2xl font-bold">创建新的工作流</h2>
                            <p className="text-center text-sm text-gray-400 mt-4">选择你想要的开始的方式</p>
                            <div className="flex justify-center items-center gap-4 mt-8">
                                <div 
                                    onClick={e => {
                                        e.stopPropagation();
                                        createWorkflowBlank('DEFAULT')
                                    }}
                                    className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-all duration-300 p-10 bg-purple-900/20 rounded-xl border border-slate-700" >
                                    <div className="w-24 h-24 bg-gradient-to-br from-purple-800 to-purple-400 flex justify-center items-center rounded-xl">
                                        <Sparkles className="w-6 h-6 text-white" />
                                    </div>
                                    <h3 className="text-sm font-bold">新建工作流</h3>
                                </div>
                                <div 
                                    onClick={e => {
                                        e.stopPropagation();
                                        createWorkflowLocal()
                                    }}
                                    className="flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-all duration-300 p-10 bg-blue-900/20 rounded-xl border border-slate-700" >
                                    <div className="w-24 h-24 bg-gradient-to-bl from-blue-800 to-blue-400 flex justify-center items-center rounded-xl">
                                        <FolderUp className="w-6 h-6 text-white" />
                                    </div>
                                    <h3 className="text-sm font-bold">打开本地工作流</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </div>
    );
} 