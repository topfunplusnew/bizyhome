'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { clientFetch } from '@/utils/clientFetch';
import HomeHead from '@/components/pc/models/homeHead';
// import { ThumbsUp, Copy, ExternalLink, Download, ArrowLeft } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Play, CopyCheck, Copy, Pencil, Trash2 } from 'lucide-react';
import { McpDetailData } from '@/types/mcp';
import McpHeader from '@/components/pc/community/mcp/McpHeader';
import McpDescription from '@/components/pc/community/mcp/McpDescription';
import McpTools from '@/components/pc/community/mcp/McpTools';
import McpAuthor from '@/components/pc/community/mcp/McpAuthor';
import McpCodeExample from '@/components/pc/community/mcp/McpCodeExample';
import Sidebar from '@/components/pc/models/Sidebar';
import VTooltip from '@/components/pc/models/vTooltip';
import { vConfirm } from '@/components/vConfirm';

export default function McpDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const [detailData, setDetailData] = useState<McpDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isForked, setIsForked] = useState(false);
  const [liking, setLiking] = useState(false);

  const mcpId = params?.id as string;

  const safeApiCall = async <T,>(
    apiCall: () => Promise<T>,
    errorHandler: (error: any) => void
  ): Promise<T | null> => {
    try {
      return await apiCall();
    } catch (error) {
      errorHandler(error);
      return null;
    }
  };

  // 获取MCP详情数据
  const fetchMcpDetail = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await clientFetch(`/x/v1/mcp_server/${mcpId}/detail`, {
        method: 'GET',
      });

      if (response?.data) {
        setDetailData(response.data);
        setIsLiked(response.data.liked);
        setIsForked(response.data.forked);
      }
    } catch {
      setTimeout(() => {
        router.push('/community?path=mcp');
      }, 500);
    } finally {
      setLoading(false);
    }
  };

  // 点赞操作
  const handleLike = async () => {
    if (liking) return;
    const prevLiked = isLiked;
    const prevCount = detailData?.counter.liked_count;
    const nextLiked = !prevLiked;

    setIsLiked(nextLiked);
    setDetailData(prev => {
      if (!prev) return prev;
      const delta = nextLiked ? 1 : -1;
      const current = parseInt(prev.counter.liked_count || '0') || 0;
      const updated = Math.max(0, current + delta);
      return {
        ...prev,
        counter: { ...prev.counter, liked_count: String(updated) },
      };
    });

    setLiking(true);
    const res = await safeApiCall(
      () =>
        clientFetch(`/x/v1/mcp_server/${mcpId}/like`, {
          method: 'POST',
        }),
      (err: any) => {
        console.error('点赞操作失败:', err);
      }
    );

    if (!res) {
      // 回滚
      setIsLiked(prevLiked);
      setDetailData(prev =>
        prev && typeof prevCount !== 'undefined'
          ? { ...prev, counter: { ...prev.counter, liked_count: String(prevCount) } }
          : prev
      );
      setLiking(false);
      return;
    }

    toast({
      title: nextLiked ? '点赞成功' : '取消点赞成功',
      className: 'bg-green-500/60 text-white border-green-600',
      duration: 1000,
    });
    setLiking(false);
  };

  // 复制操作
  const handleFork = async () => {
    if (!detailData) return;
    const endpoint = `/bizy_models/versions/${detailData.bizy_model_version_id}/fork`;

    // 使用 isForked 状态来决定操作类型
    // isForked 已经通过 useEffect 正确监听了不同界面下的状态
    const method = isForked ? 'DELETE' : 'POST';

    const result = await safeApiCall(
      () =>
        clientFetch(`/x/v1${endpoint}`, {
          method,
          body: { model_version_id: detailData.bizy_model_version_id },
        }),
      error => {
        console.error('Fork操作失败:', error);
      }
    );

    if (result) {
      // 更新当前版本状态
      setDetailData((prev: any) => {
        if (!prev) return null;

        const currentForkedCount = prev.counter?.forked_count || 0;
        const newForkedCount = isForked
          ? Math.max(0, currentForkedCount - 1) // 取消收藏，计数减1
          : currentForkedCount + 1; // 添加收藏，计数加1
        return {
          ...prev,
          forked: !isForked, // 切换状态
          counter: {
            ...prev.counter,
            forked_count: newForkedCount,
          },
        };
      });
      setIsForked(prev => !prev);
    }
  };

  // 复制URL
  const handleCopyUrl = () => {
    const currentUrl = window.location.href;
    navigator.clipboard.writeText(currentUrl);
    toast({
      title: '已复制到剪贴板',
      className: 'bg-green-500/60 text-white border-green-600',
      duration: 1000,
    });
  };

  useEffect(() => {
    if (mcpId) {
      fetchMcpDetail();
    }
  }, [mcpId]);

  if (loading) {
    return (
      <>
        <HomeHead />
        <div className="flex justify-center items-center h-screen bg-slate-950">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      </>
    );
  }

  if (error || !detailData) {
    return (
      <>
        <HomeHead />
        <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white">
          <p className="text-red-400 mb-4">{error || 'MCP不存在'}</p>
          <Button onClick={() => router.back()} variant="outline">
            返回
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <HomeHead />
      <div className="min-h-screen bg-slate-950 text-white ">
        <div className="flex">
          {/* 左侧侧边栏 */}
          <Sidebar currentPath="mcp" />
          {/* 右侧主要内容 */}
          <div className="max-w-7xl mx-auto p-6 flex flex-col gap-8">
            {/* 头部信息 */}
            <McpHeader
              data={detailData}
              isLiked={isLiked}
              isForked={isForked}
              onLike={handleLike}
              onFork={handleFork}
              onCopyUrl={handleCopyUrl}
            />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              {/* 左侧主要内容 */}
              {/* 说明 */}
              <div className="lg:col-span-2 space-y-6">
                <McpDescription description={detailData.description} />
                {/* 工具列表 */}
                <McpTools tools={detailData.tools} />
              </div>
              {/* 右侧边栏 */}
              <div className="lg:col-span-1 space-y-4">
                {/* 作者信息 */}
                <McpAuthor data={detailData} />
                {(() => {
                  const shouldShowButtons = detailData.source === 'my';
                  const hasParentId = Boolean(detailData.parent_id && detailData.parent_id > 0);
                  const isDisabled = shouldShowButtons && hasParentId;

                  return shouldShowButtons ? (
                    <div className="space-y-3">
                      {/* 运行按钮单独一行 */}
                      <Button
                        onClick={() => router.push(`/pc/community/app/${detailData.bizy_model_id}`)}
                        className="w-full h-9 px-6 py-2 rounded-lg bg-[#6E29F6] hover:bg-[#6E29F6]/90 text-white gap-2"
                      >
                        <Play className="w-4 h-4" />
                        运行 AI 应用
                      </Button>

                      {/* 收藏、修改、删除按钮同一行 */}
                      <div className="flex gap-2">
                        <Button
                          onClick={handleFork}
                          className={`flex-1 h-9 px-4 py-2 rounded-lg bg-[#0F172A] border border-[#6E29F6] hover:bg-[#0F172A]/50 text-white gap-2`}
                        >
                          {isForked ? (
                            <>
                              <CopyCheck className="w-4 h-4 text-[#6E29F6]" />
                              <span className="text-[#6E29F6]">取消收藏</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>收藏</span>
                            </>
                          )}
                        </Button>

                        <VTooltip content="编辑">
                          <Button
                            onClick={() => {
                              router.push(
                                `/pc/publish/mcp?id=${detailData.bizy_model_id}&source=${detailData.source}&mcp_id=${detailData.id}&mode=edit`
                              );
                            }}
                            disabled={isDisabled}
                            className="flex-1 text-white rounded-md bg-slate-900 hover:bg-slate-900/60"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        </VTooltip>

                        <VTooltip content="删除">
                          <Button
                            onClick={async () => {
                              const confirmed = await vConfirm(
                                '确定要删除这个MCP吗？此操作不可撤销。',
                                {
                                  confirmText: '删除',
                                  cancelText: '取消',
                                  confirmColor: 'bg-red-500',
                                }
                              );
                              if (confirmed) {
                                const response = await clientFetch(
                                  `/x/v1/mcp_server/${detailData.id}`,
                                  {
                                    method: 'DELETE',
                                  }
                                );
                                if (response) {
                                  toast({
                                    title: '删除成功',
                                    description: 'MCP已成功删除',
                                    className: 'bg-green-500/60 text-white border-green-600',
                                  });
                                  setTimeout(() => {
                                    router.push('/community?path=my');
                                  }, 1000);
                                }
                              }
                            }}
                            disabled={isDisabled}
                            className="flex-1 text-white rounded-md bg-slate-900 hover:bg-slate-900/60"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </VTooltip>
                      </div>
                    </div>
                  ) : (
                    // 没有修改删除按钮时
                    <div className="flex gap-3">
                      <Button
                        onClick={() => router.push(`/pc/community/app/${detailData.bizy_model_id}`)}
                        className="flex-1 h-9 px-6 py-2 rounded-lg bg-[#6E29F6] hover:bg-[#6E29F6]/90 text-white gap-2"
                      >
                        <Play className="w-4 h-4" />
                        运行 AI 应用
                      </Button>
                      <Button
                        onClick={handleFork}
                        className={`flex-1 h-9 px-6 py-2 rounded-lg bg-[#0F172A] border border-[#6E29F6] hover:bg-[#0F172A]/50 text-white gap-2`}
                      >
                        {isForked ? (
                          <>
                            <CopyCheck className="w-4 h-4 text-[#6E29F6]" />
                            <span className="text-[#6E29F6]">取消收藏</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>收藏</span>
                          </>
                        )}
                      </Button>
                    </div>
                  );
                })()}
                {/* 代码示例 */}
                <McpCodeExample data={detailData} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
