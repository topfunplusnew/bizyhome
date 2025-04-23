'use client';

import { useEffect, useState, useCallback } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import Image from 'next/image';
import HomeHead from "@/components/pc/models/homeHead";
import HomeFoot from "@/components/pc/models/homeFoot";
import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { useToast } from "@/components/ui/use-toast"
import Sidebar from '@/app/pc/community/Sidebar';

// 导入SVG图标
import playIcon from '@/assets/images/icon-model-play.svg';
import downloadIcon from '@/assets/images/icon-model-download.svg';
import starIcon from '@/assets/images/icon-model-star.svg';
import likeIcon from '@/assets/images/icon-model-like.svg';
import copyIcon from '@/assets/images/icon-model-copy.svg';

interface ModelVersion {
  id: string;
  name: string;
  description: string;
  cover_urls: string[];
  created_at: string;
  updated_at: string;
  version: string;
  sign: string;
  file_name: string;
  file_size: number;
  base_model: string;
  intro: string;
  review_state?: number;
  review_result?: string;
  review_at?: string;
  user_name?: string;
  user_avatar?: string;
  parent_id?: number;
  original_user_name?: string;
  original_user_avatar?: string;
  public?: boolean;
  counter: {
    liked_count: number;
    forked_count: number;
    download_count: number;
    used_count?: number;
  };
  liked: boolean;
  forked: boolean;
}

interface Model {
  id: string;
  name: string;
  description: string;
  type: string;
  versions: ModelVersion[];
  tags?: string[];
  user_id?: string;
  counter: {
    liked_count: number;
    forked_count: number;
    download_count: number;
    used_count?: number;
  };
  created_at: string;
  updated_at: string;
}

interface PageProps {
  params: Promise<{ id: string, type: string }>;
}

export default function ModelDetailPage({ params }: PageProps) {
  const { toast } = useToast()
  const resolvedParams = React.use(params);
  const { type, id } = resolvedParams;
  const [model, setModel] = useState<Model | null>(null);
  const [currentVersion, setCurrentVersion] = useState<ModelVersion | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("");
  const [showAllTags, setShowAllTags] = useState(false);

  const fetchModelDetail = useCallback(async () => {
    setLoading(true);
    const source = type === 'my' ? 'my' : 'publicity';
    const res = await clientFetch(`/community/models/${id}?source=${source}`);
    console.log(res.data.data);
    setModel(res.data.data);
    if (res.data.data.versions?.length > 0) {
      setCurrentVersion(res.data.data.versions[0]);
      setActiveTab(res.data.data.versions[0].id);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    fetchModelDetail();
  }, [fetchModelDetail]);

  const handleTabChange = (versionId: string) => {
    const version = model?.versions?.find(v => v.id === versionId);
    if (version) {
      setCurrentVersion(version);
      setActiveTab(versionId);
    }
  };

  const handleFork = async () => {
    if (!currentVersion) return;
    
    try {
      // 如果已经fork，则取消fork，否则fork
      if (currentVersion.forked) {
        await clientFetch(`/community/models/fork`, {
          method: 'DELETE',
          body: { model_version_id: currentVersion.id }
        });
      } else {
        await clientFetch(`/community/models/fork`, {
          method: 'POST',
          body: { model_version_id: currentVersion.id }
        });
      }
      
      setCurrentVersion(prev => prev ? {
        ...prev,
        forked: !prev.forked,
        counter: {
          ...prev.counter,
          forked_count: prev.forked ? prev.counter.forked_count - 1 : prev.counter.forked_count + 1
        }
      } : null);
      
      // 更新整体模型的计数
      if (model && model.versions) {
        const newTotal = model.versions.reduce((sum, version) => {
          if (version.id === currentVersion.id) {
            return sum + (version.forked ? version.counter.forked_count - 1 : version.counter.forked_count + 1);
          }
          return sum + version.counter.forked_count;
        }, 0);
        
        setModel(prev => prev ? {
          ...prev,
          counter: {
            ...prev.counter,
            forked_count: newTotal
          }
        } : null);
      }
    } catch (error) {
      console.error('Fork操作失败:', error);
      toast({
        title: "操作失败",
        description: "Fork操作出现错误，请稍后再试",
        className: "bg-red-500/60 text-white border-red-600",
        duration: 3000
      });
    }
  };

  const handleDownload = async () => {
    if (!currentVersion) return;
    const sign = currentVersion.sign;
    const model_version_id = currentVersion.id;
    const res = await clientFetch(`/community/models/versions/${model_version_id}/workflow_json/${sign}`, {
      method: 'GET',
    });
    // 处理下载逻辑
    console.log(res);
    window.open(res.data.url, '_blank');
  };
  
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        variant: "default",
        title: "复制成功",
        className: "bg-green-500/60 text-white border-green-600",
        duration: 3000
      })
    } catch (error) {
      console.error('复制失败:', error);
      toast({
        title: "复制失败",
        className: "bg-red-500/60 text-white border-red-600",
        duration: 3000
      })
    }
  };
  
  const handleShowAllTags = () => {
    setShowAllTags(true);
  };
  
  const handleTagClick = (tagId: string) => {
    console.log('Tag clicked:', tagId);
    // 可以实现标签点击后的导航或筛选逻辑
  };
  
  const formatSize = (size?: number) => {
    if (!size) return '0 KB';
    const kb = size / 1024;
    if (kb < 1024) {
      return `${kb.toFixed(2)} KB`;
    }
    const mb = kb / 1024;
    if (mb < 1024) {
      return `${mb.toFixed(2)} MB`;
    }
    const gb = mb / 1024;
    return `${gb.toFixed(2)} GB`;
  };
  
  const formatNumber = (num?: number) => {
    if (num === undefined) return '0';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };
  
  const sliceString = (str?: string, len: number = 20) => {
    if (!str) return '';
    return str.length > len ? str.slice(0, len) + '...' : str;
  };

  if (loading) {
    return <div className="p-4">加载中...</div>;
  }

  if (!model) {
    return <div className="p-4 text-red-500">模型不存在</div>;
  }

  return (
    <div>
      <HomeHead />
      <div className='flex mt-16'>
        <div className='w-64'>
            <Sidebar currentPath={type} />
        </div>
        <div className="flex-1">
            <div className="container mx-auto px-4 py-8">
            {/* 标题和状态信息 */}
            <div className="flex flex-col gap-1.5 items-start justify-start self-stretch shrink-0 relative mb-6">
                <div className="flex flex-row gap-2 items-center justify-start self-stretch shrink-0 relative">
                <div className="text-text-text-foreground text-left font-semibold text-lg leading-[18px] relative">
                    {sliceString(model?.name, 60)}
                </div>
                
                <div className="flex flex-row gap-2">
                    {model?.type !== 'Workflow' ? (
                    <div className="bg-[#6D28D933] rounded-radius-rounded-xl pr-1.5 pl-1.5 flex flex-row gap-1 items-center justify-center shrink-0 min-w-[40px] relative overflow-hidden">
                        <Image
                        src={playIcon}
                        alt="Play Icon"
                        width={20}
                        height={20}
                        />
                        <div className="text-text-text-foreground text-left font-normal text-sm leading-5 relative flex-1">
                        {formatNumber(model?.counter?.used_count)}
                        </div>
                    </div>
                    ) : (
                    <div className="bg-[#6D28D933] rounded-radius-rounded-xl pr-1.5 pl-1.5 flex flex-row gap-1 items-center justify-center shrink-0 min-w-[40px] relative overflow-hidden">
                        <Image
                        src={downloadIcon}
                        alt="Download Icon"
                        width={20}
                        height={20}
                        />
                        <div className="text-text-text-foreground text-left font-normal text-sm leading-5 relative flex-1">
                        {formatNumber(model?.counter?.download_count)}
                        </div>
                    </div>
                    )}
                    
                    <div className="bg-[#6D28D933] rounded-radius-rounded-xl pr-1.5 pl-1.5 flex flex-row gap-1 items-center justify-center shrink-0 min-w-[40px] relative overflow-hidden">
                    <Image
                        src={starIcon}
                        alt="Star Icon"
                        width={20}
                        height={20}
                    />
                    <div className="text-text-text-foreground text-left font-normal text-sm leading-5 relative flex-1">
                        {formatNumber(model?.counter?.forked_count)}
                    </div>
                    </div>
                    
                    <div className="bg-[#6D28D933] rounded-radius-rounded-xl pr-1.5 pl-1.5 flex flex-row gap-1 items-center justify-center shrink-0 min-w-[40px] relative overflow-hidden">
                    <Image
                        src={likeIcon}
                        alt="Like Icon"
                        width={20}
                        height={20}
                    />
                    <div className="text-text-text-foreground text-left font-normal text-sm leading-5 relative flex-1">
                        {formatNumber(model?.counter?.liked_count)}
                    </div>
                    </div>
                </div>
                </div>
                
                {/* 标签展示 */}
                {model?.tags && model.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-1">
                    {model.tags.slice(0, 6).map((tagId) => (
                    <div
                        key={tagId}
                        className="px-2 py-0.5 text-xs bg-[rgba(105,109,118,0.8)] text-[#F9FAFB] rounded cursor-pointer"
                        onClick={() => handleTagClick(tagId)}
                    >
                        {tagId}
                    </div>
                    ))}
                    
                    {model.tags.length > 6 && !showAllTags && (
                    <div
                        className="px-2 py-0.5 text-xs bg-[rgb(105,109,118)]/80 text-white rounded cursor-pointer hover:bg-[#5B21B6] hover:scale-105 transition-colors"
                        onClick={handleShowAllTags}
                    >
                        +{model.tags.length - 6}
                    </div>
                    )}
                    
                    {showAllTags && model.tags.slice(6).map((tagId) => (
                    <div
                        key={tagId}
                        className="px-2 py-0.5 text-xs bg-[#4E4E4E] text-[#F9FAFB] rounded cursor-pointer hover:bg-[#6D28D9] hover:scale-105 transition-colors"
                        onClick={() => handleTagClick(tagId)}
                    >
                        {tagId}
                    </div>
                    ))}
                </div>
                )}

                {/* 版本选择器 */}
                <div className="flex flex-row gap-1 items-center justify-start self-stretch shrink-0 relative">
                    <div className="bg-[#4e4e4e] rounded-lg p-1 flex flex-row gap-4 items-start justify-start self-stretch shrink-0 relative">
                        <div className="overflow-x-auto whitespace-nowrap">
                            <div className="inline-flex bg-transparent text-sm text-white">
                                {model.versions && model.versions.map((version) => (
                                <button
                                    key={version.id}
                                    className={`text-sm h-10 px-3 py-2 mx-1 ${
                                    activeTab === version.id ? 'bg-[#7C3AED]' : 'bg-[#9CA3AF]'
                                    }`}
                                    onClick={() => handleTabChange(version.id)}
                                >
                                    {version.version}
                                </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* 时间信息 */}
                <div className="flex flex-row gap-4 items-start justify-start shrink-0 relative mt-2">
                <div className="text-text-text-muted-foreground text-left font-normal text-xs leading-5 relative">
                    首次发布: {currentVersion?.created_at}
                </div>
                <div className="text-text-text-muted-foreground text-left font-normal text-xs leading-5 relative">
                    最后更新: {currentVersion?.updated_at}
                </div>
                </div>
            </div>

            {/* 主内容区域 */}
            <div className="flex flex-col md:flex-row gap-8">
                {/* 左侧图片和介绍区域 */}
                <div className="flex flex-col gap-4 items-start justify-start relative md:w-[65%] overflow-hidden">
                <div className="w-full">
                    {currentVersion?.cover_urls && currentVersion.cover_urls.length > 0 ? (
                    <div className="mb-4">
                        <Image
                        src={currentVersion.cover_urls[0]}
                        alt={model.name}
                        width={620}
                        height={512}
                        className="object-cover rounded-lg"
                        />
                    </div>
                    ) : null}
                    
                    {currentVersion?.intro ? (
                    <div className="w-full prose prose-invert max-w-none">
                        <div className="markdown-content">
                        <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                            {currentVersion.intro}
                        </ReactMarkdown>
                        </div>
                    </div>
                    ) : null}
                </div>
                </div>

                {/* 右侧信息区域 */}
                <div className="flex flex-col gap-6 items-start justify-start md:w-[35%] relative">
                    {/* 用户信息和操作按钮 */}
                    <div className="pb-8 flex flex-col gap-6 items-start justify-start shrink-0 relative">
                        <div className="flex flex-row gap-2 items-center justify-start shrink-0 relative">
                        <div className="w-10 h-10 rounded-full bg-gray-600 overflow-hidden">
                            {currentVersion?.user_avatar ? (
                            <Image 
                                src={currentVersion.user_avatar}
                                alt="用户头像"
                                width={40}
                                height={40}
                                className="object-cover"
                            />
                            ) : (
                            <div className="w-full h-full flex items-center justify-center text-white">
                                {currentVersion?.user_name?.slice(0, 2) || '用户'}
                            </div>
                            )}
                        </div>
                        <span>{currentVersion?.user_name}</span>
                        </div>
                        
                        <div className="flex flex-row gap-1.5 items-start justify-start self-stretch shrink-0 relative">
                        <button
                            className={`w-[124px] flex h-9 px-3 py-2 justify-center items-center gap-2 flex-1 rounded-md ${
                            currentVersion?.forked ? 'bg-[#6D28D9]' : 'bg-[#4e4e4e] hover:bg-[#4e4e4e]/60'
                            }`}
                            onClick={handleFork}
                        >
                            {currentVersion?.forked ? '取消收藏' : '收藏'}
                        </button>
                        </div>
                    </div>
                    
                    {/* 模型属性表格 */}
                    <div className="rounded-[6px] border-solid border-[rgba(78,78,78,0.50)] border flex flex-col gap-0 items-start justify-start self-stretch shrink-0 relative text-[#F9FAFB] font-inter text-sm font-medium leading-5 w-full">
                        <div className="flex w-full text-gray-300 text-sm">
                        <div className="w-[100px] bg-[#4E4E4E80] p-4 border-b border-[rgba(78,78,78,0.50)]">
                            类型
                        </div>
                        <div className="flex-1 p-4 border-b text-sm border-[rgba(78,78,78,0.50)]">
                            <span className={`${model?.type} inline-flex px-[10px] py-[2px] items-start gap-[10px] rounded-[9999px] relative overflow-hidden`}>
                            {model?.type}
                            </span>
                        </div>
                        </div>
                        
                        <div className="flex w-full">
                        <div className="w-[100px] bg-[#4E4E4E80] p-4 text-sm border-b border-[rgba(78,78,78,0.50)] whitespace-nowrap">
                            基础模型
                        </div>
                        <div className="flex-1 p-4 border-b border-[rgba(78,78,78,0.50)]">
                            {currentVersion?.base_model}
                        </div>
                        </div>
                        
                        <div className="flex w-full">
                        <div className="w-[100px] bg-[#4E4E4E80] p-4 border-b border-[rgba(78,78,78,0.50)]">
                            发布时间
                        </div>
                        <div className="flex-1 p-4 border-b border-[rgba(78,78,78,0.50)]">
                            {currentVersion?.created_at}
                        </div>
                        </div>
                        
                        <div className="flex w-full">
                        <div className="w-[100px] bg-[#4E4E4E80] p-4 border-b border-[rgba(78,78,78,0.50)]">
                            Hash
                        </div>
                        <div className="flex-1 p-4 border-b border-[rgba(78,78,78,0.50)] flex items-center gap-2">
                            <span>
                            {currentVersion?.sign ? sliceString(currentVersion?.sign, 15) : ''}
                            </span>
                            {currentVersion?.sign && (
                            <Image
                                src={copyIcon}
                                alt="Copy Icon"
                                width={20}
                                height={20}
                                className="cursor-pointer hover:opacity-80"
                                onClick={() => handleCopy(currentVersion?.sign || '')}
                            />
                            )}
                        </div>
                        </div>
                        
                        <div className="flex w-full">
                        <div className="w-[100px] bg-[#4E4E4E80] p-4 text-gray-300 border-b border-[rgba(78,78,78,0.50)]">
                            统计
                        </div>
                        <div className="flex-1 p-4 border-b border-[rgba(78,78,78,0.50)] flex flex-row gap-2">
                            {model?.type !== 'Workflow' && (
                            <div className="bg-[#6D28D933] rounded-radius-rounded-xl pr-1.5 pl-1.5 flex flex-row gap-1 items-center justify-center shrink-0 min-w-[40px] relative overflow-hidden">
                                <Image
                                src={playIcon}
                                alt="Play Icon"
                                width={20}
                                height={20}
                                />
                                <div className="text-text-text-foreground text-left font-normal text-sm leading-5 relative flex-1">
                                {formatNumber(currentVersion?.counter?.used_count)}
                                </div>
                            </div>
                            )}
                            
                            <div className="bg-[#6D28D933] rounded-radius-rounded-xl pr-1.5 pl-1.5 flex flex-row gap-1 items-center justify-center shrink-0 min-w-[40px] relative overflow-hidden">
                            <Image
                                src={starIcon}
                                alt="Star Icon"
                                width={20}
                                height={20}
                            />
                            <div className="text-text-text-foreground text-left font-normal text-sm leading-5 relative flex-1">
                                {formatNumber(currentVersion?.counter?.forked_count)}
                            </div>
                            </div>
                            
                            <div className="bg-[#6D28D933] rounded-radius-rounded-xl pr-1.5 pl-1.5 flex flex-row gap-1 items-center justify-center shrink-0 min-w-[40px] relative overflow-hidden">
                            <Image
                                src={likeIcon}
                                alt="Like Icon"
                                width={20}
                                height={20}
                            />
                            <div className="text-text-text-foreground text-left font-normal text-sm leading-5 relative flex-1">
                                {formatNumber(currentVersion?.counter?.liked_count)}
                            </div>
                            </div>
                            
                            {model?.type === 'Workflow' && (
                            <div className="bg-[#6D28D933] rounded-radius-rounded-xl pr-1.5 pl-1.5 flex flex-row gap-1 items-center justify-center shrink-0 min-w-[40px] relative overflow-hidden">
                                <Image
                                src={downloadIcon}
                                alt="Download Icon"
                                width={20}
                                height={20}
                                />
                                <div className="text-text-text-foreground text-left font-normal text-sm leading-5 relative flex-1">
                                {formatNumber(currentVersion?.counter?.download_count)}
                                </div>
                            </div>
                            )}
                        </div>
                        </div>
                    </div>
                    
                    {/* 文件信息 */}
                    <div className="rounded-md border-solid border-[#4e4e4e] border flex flex-col gap-0 items-start justify-start self-stretch shrink-0 relative w-full">
                        <div className="bg-[#424242] rounded-md flex items-center justify-start self-stretch shrink-0 relative h-[44px] pl-2">
                        文件
                        </div>
                        <div className="flex px-[8px] py-4 items-center self-stretch text-[#F9FAFB] font-inter text-xs font-medium leading-5">
                        {currentVersion?.file_name ? sliceString(currentVersion?.file_name, 20) : ''} ({formatSize(currentVersion?.file_size)})
                        {model?.type === 'Workflow' && (
                            <span className="cursor-pointer ml-2 hover:opacity-80" onClick={handleDownload}>
                            <Image
                                src={downloadIcon}
                                alt="Download Icon"
                                width={20}
                                height={20}
                            />
                            </span>
                        )}
                        </div>
                    </div>
                </div>
            </div>
            </div>
        </div>
      </div>
      <HomeFoot className="mt-0" />
      
      <style jsx>{`
        .Checkpoint {
          background: rgba(109, 40, 217, 0.4);
        }
        
        .LoRA {
          background: rgba(244, 63, 94, 0.4);
        }
        
        .Controlnet {
          background: rgba(255, 255, 255, 0.4);
        }
        
        .VAE {
          background: rgba(234, 179, 8, 0.4);
        }
        
        .Upscaler {
          background: rgba(69, 244, 63, 0.4);
        }
        
        .Embeddings {
          background: rgba(0, 26, 255, 0.4);
        }
        
        .Workflow {
          background: rgba(0, 178, 255, 0.4);
        }
      `}</style>
      
      <style jsx global>{`
        .markdown-content {
          color: #F9FAFB;
          padding: 16px;
        }
        
        .markdown-content h1 {
          font-size: 24px;
          font-weight: 600;
          margin-top: 24px;
          margin-bottom: 16px;
        }
        
        .markdown-content h2 {
          font-size: 20px;
          font-weight: 600;
          margin-top: 20px;
          margin-bottom: 12px;
        }
        
        .markdown-content h3 {
          font-size: 18px;
          font-weight: 600;
          margin-top: 16px;
          margin-bottom: 8px;
        }
        
        .markdown-content p {
          margin-bottom: 16px;
          line-height: 1.6;
        }
        
        .markdown-content ul, .markdown-content ol {
          margin-left: 24px;
          margin-bottom: 16px;
        }
        
        .markdown-content li {
          margin-bottom: 4px;
        }
        
        .markdown-content a {
          color: #7C3AED;
          text-decoration: underline;
        }
        
        .markdown-content blockquote {
          border-left: 4px solid #4e4e4e;
          padding-left: 16px;
          color: #9CA3AF;
          margin: 16px 0;
        }
        
        .markdown-content img {
          max-width: 100%;
          border-radius: 4px;
          margin: 16px 0;
        }
        
        .markdown-content code {
          background-color: #1E1E1E;
          padding: 2px 4px;
          border-radius: 4px;
          font-family: monospace;
        }
        
        .markdown-content pre {
          background-color: #1E1E1E;
          padding: 16px;
          border-radius: 4px;
          overflow-x: auto;
          margin: 16px 0;
        }
        
        .markdown-content pre code {
          background-color: transparent;
          padding: 0;
        }
        
        .markdown-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 16px 0;
        }
        
        .markdown-content th, .markdown-content td {
          border: 1px solid #4e4e4e;
          padding: 8px 12px;
          text-align: left;
        }
        
        .markdown-content th {
          background-color: #2e2e2e;
        }
      `}</style>
    </div>
  );
} 