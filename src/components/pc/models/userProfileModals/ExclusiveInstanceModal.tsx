'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import { useUserStore } from '@/store/userStore';
import { ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react';
import VTooltip from '../vTooltip';

interface ExclusiveInstance {
  id: number;
  name: string;
  types: string[];
  expired_at: string;
  created_at: string;
  backend_replicas: number;
}

interface ExclusiveInstanceModalProps {
  onBack: () => void;
}

const ExclusiveInstanceModal: React.FC<ExclusiveInstanceModalProps> = () => {
  const [instances, setInstances] = useState<ExclusiveInstance[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const { metadata: userMetadata } = useUserStore();
  const pageSize = 20;

  const fetchInstances = useCallback(async () => {
    if (!userMetadata?.id) return;

    setLoading(true);
    setError(null);

    try {
      const response = await clientFetch(
        `/w/v1/comfy_backend_group/${userMetadata.id}/list?current=${currentPage}&page_size=${pageSize}`
      );

      const data = response?.data || response;
      setInstances(data?.list || []);
      setTotalCount(data?.total || 0);
      setTotalPages(Math.ceil((data?.total || 0) / pageSize));
    } catch (err: any) {
      setError(err?.message || '获取专属实例列表失败');
      console.error('获取专属实例列表失败:', err);
    } finally {
      setLoading(false);
    }
  }, [userMetadata?.id, currentPage, pageSize]);

  useEffect(() => {
    fetchInstances();
  }, [fetchInstances]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTypes = (types: string[]) => {
    const typeMap: Record<string, string> = {
      API: 'API',
      WEBAPP: 'AI应用',
      ONLINE_COMFYUI: '在线ComfyUI',
    };

    return types.map(type => typeMap[type] || type);
  };

  const isExpired = (dateString: string) => {
    const expireTime = new Date(dateString).getTime();
    return Number.isNaN(expireTime) ? false : expireTime < Date.now();
  };

  return (
    <div className="w-full h-full bg-[#0a0e1c] text-white flex flex-col">
      {/* 头部 */}
      <div className="flex items-center justify-between p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold">专属实例</h2>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-600"></div>
          </div>
        ) : error ? (
          <div className="flex justify-center items-center h-full">
            <div className="text-red-500 text-center">
              <p className="text-lg mb-2">加载失败</p>
              <p className="text-sm text-gray-400">{error}</p>
            </div>
          </div>
        ) : instances.length === 0 ? (
          <div className="flex justify-center items-center h-full">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 mt-4 bg-slate-800 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-500"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <p className="text-lg text-gray-300 mb-4">您还没有专属实例</p>
              <p className="text-sm text-gray-400 mb-8 inline-flex items-center gap-1 whitespace-nowrap">
                <a
                  href="https://siliconflow.feishu.cn/share/base/form/shrcnk0Rp7z2kOlu2NWjRPmBDxc"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  aria-label="帮助"
                  className="inline-flex items-center"
                >
                  <VTooltip content="点击获取专属实例">
                    <span>获取专属实例</span>
                  </VTooltip>
                  &nbsp;
                  <VTooltip
                    content={
                      <div className="space-y-2">
                        <p className="font-medium">
                          专属实例为您提供<strong>独占式算力环境</strong>：
                        </p>
                        <ul className="space-y-1 text-xs">
                          <li className="flex items-start gap-2">
                            <span className="text-blue-400 mt-1">•</span>
                            <span>
                              <strong>资源隔离</strong>：实例内
                              GPU/CPU、显存均独享，避免与其他用户争抢，保障稳定、低延迟的服务。
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-blue-400 mt-1">•</span>
                            <span>
                              <strong>专属任务队列</strong>
                              ：您的任务将直接进入独立队列，无需排队，可实现毫秒级调度响应。
                            </span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="text-blue-400 mt-1">•</span>
                            <span>
                              <strong>持久化缓存</strong>
                              ：工作流所需的模型权重、预处理数据可缓存，后续相同工作流不再有额外加载时间。
                            </span>
                          </li>
                        </ul>
                      </div>
                    }
                  >
                    <VTooltip content="点击获取专属实例">
                      <HelpCircle className="w-4 h-4 text-white/80 hover:text-white cursor-pointer" />
                    </VTooltip>
                  </VTooltip>
                </a>
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {/* 右上角操作区 */}
            <div className="flex items-center  justify-end gap-2 px-6 pt-4">
              <button
                className="px-4 py-2 text-sm rounded-lg bg-violet-600 hover:bg-violet-700 transition-colors inline-flex items-center gap-2"
                onClick={() =>
                  window.open(
                    'https://siliconflow.feishu.cn/share/base/form/shrcnk0Rp7z2kOlu2NWjRPmBDxc',
                    '_blank'
                  )
                }
              >
                获取专属实例
                <VTooltip content="点击获取专属实例">
                  <HelpCircle className="w-4 h-4 text-white/80 hover:text-white cursor-pointer" />
                </VTooltip>
              </button>
            </div>
            {/* 表格 */}
            <div className="flex-1 overflow-auto mb-4 p-6">
              <div className="bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-700/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 w-32">
                        实例名称
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 w-12">
                        ID
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 w-54">
                        类型
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 w-20">
                        副本数
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 w-36">
                        创建时间
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-300 w-40">
                        过期时间
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {instances.map(instance => {
                      const typeLabels = formatTypes(instance.types);
                      return (
                        <tr key={instance.id} className="hover:bg-slate-700/30 transition-colors">
                          <td
                            className={`px-4 py-3 text-sm font-medium ${isExpired(instance.expired_at) ? 'text-gray-400' : 'text-green-400'}`}
                          >
                            {isExpired(instance.expired_at) ? (
                              <VTooltip content="已过期">
                                <span className="cursor-pointer">{instance.name}</span>
                              </VTooltip>
                            ) : (
                              instance.name
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-400">{instance.id}</td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            <div className="flex flex-nowrap gap-1">
                              {typeLabels.map((label, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 text-xs bg-blue-600/20 text-blue-400 rounded border border-blue-600/30 whitespace-nowrap"
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {instance.backend_replicas}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {formatDate(instance.created_at)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-400">
                            {formatDate(instance.expired_at)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 分页 */}
            {totalPages > 1 && (
              <div className="border-t border-slate-800 p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-400">共 {totalCount} 个实例</div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="p-2 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm text-gray-300">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExclusiveInstanceModal;
