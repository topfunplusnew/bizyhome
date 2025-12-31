'use client';
import React, { useState, useEffect, useCallback } from 'react';
import {
  DialogFooter,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import { clientFetch } from '@/utils/clientFetch';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ApiKey {
  id: string;
  description: string;
  secret_key: string;
}

// 创建API密钥的对话框组件
const CreateApiKeyDialog = ({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (description: string) => void;
}) => {
  const [description, setDescription] = useState('');

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#020617] border-slate-800 p-8 rounded-xl ">
        <DialogTitle className="text-xl font-bold mb-6 text-white text-center">
          新建 API 密钥
        </DialogTitle>

        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-400 mb-2">密钥描述（选填）</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="例如：个人项目、测试用途等"
            className="w-full px-4 py-3 bg-[#020617] text-white rounded-lg border border-slate-700 text-sm focus:outline-none focus:border-violet-500 transition-colors"
          />
        </div>
        <DialogFooter className="flex gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white h-11"
          >
            取消
          </Button>
          <Button
            onClick={() => {
              onConfirm(description);
              setDescription('');
            }}
            className="flex-1 bg-violet-600 hover:bg-violet-700 text-white h-11"
          >
            确定
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// 删除确认对话框组件
const DeleteConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  description,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  description: string;
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-[#020617] border-slate-800 p-8 rounded-xl max-w-md">
        <DialogTitle className="text-xl font-bold mb-4 text-white text-center">
          确认删除
        </DialogTitle>
        <DialogDescription className="text-sm text-slate-400 mb-8 text-center leading-relaxed">
          您确定要删除此API密钥{' '}
          <span className="text-white font-medium">&ldquo;{description || '无描述'}&rdquo;</span>{' '}
          吗？此操作无法撤销。
        </DialogDescription>
        <DialogFooter className="flex gap-3">
          <Button
            onClick={onClose}
            variant="outline"
            className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white h-11"
          >
            取消
          </Button>
          <Button
            onClick={onConfirm}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white h-11"
          >
            删除
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function ApiKeyPage() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState({
    show: false,
    id: '',
    description: '',
  });
  const [visibleKeys, setVisibleKeys] = useState<{ [key: string]: boolean }>({});
  const pageSize = 10;
  const { toast } = useToast();

  // 获取API密钥列表
  const fetchApiKeys = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await clientFetch('/x/v1/api_key', {
        method: 'GET',
        param: {
          current: currentPage,
          page_size: pageSize,
        },
      });

      if (!response.data) {
        throw new Error(response.error?.message || '获取API密钥列表失败');
      }

      const data = response.data;
      const newList = data?.list || [];

      // 更健壮的总数获取
      const apiTotal =
        typeof data?.total === 'number'
          ? data.total
          : String(data?.total).match(/^\d+$/)
            ? Number(data.total)
            : typeof data?.total_count === 'number'
              ? data.total_count
              : typeof data?.count === 'number'
                ? data.count
                : 0;

      const newTotal = apiTotal || newList.length || 0;

      setApiKeys(newList);
      setTotalItems(newTotal);

      // 如果当前页为空且不是第一页且总数不为0，说明需要跳转到上一页
      if (newList.length === 0 && currentPage > 1 && newTotal > 0) {
        setCurrentPage(prev => prev - 1);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, toast]);

  // 创建新API密钥
  const createApiKey = async (description: string) => {
    if (isCreating) return;

    setIsCreating(true);
    try {
      const response = await clientFetch('/x/v1/api_key', {
        method: 'POST',
        body: {
          description: description || '未命名',
        },
      });

      if (!response.data) {
        throw new Error(response.error?.message || '创建API密钥失败');
      }

      fetchApiKeys();
      setShowCreateDialog(false);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  // 删除API密钥
  const deleteApiKey = async () => {
    if (isDeleting || !deleteConfirmDialog.id) return;

    setIsDeleting(true);
    try {
      await clientFetch(`/x/v1/api_key/${deleteConfirmDialog.id}`, {
        method: 'DELETE',
      });

      toast({
        title: '删除成功',
        description: 'API密钥已删除',
        className: 'bg-green-500/60 text-white border-green-600',
        duration: 1000,
      });

      if (apiKeys.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1);
      } else {
        fetchApiKeys();
      }
      setDeleteConfirmDialog({ show: false, id: '', description: '' });
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  // 复制密钥
  const copyApiKey = async (apiKey: string) => {
    try {
      await navigator.clipboard.writeText(apiKey);
      toast({
        title: '复制成功',
        description: 'API密钥已复制到剪贴板',
        duration: 1000,
        className: 'bg-green-500/60 text-white border-green-600',
      });
    } catch (err) {
      console.error(err);
    }
  };

  // 切换密钥可见性
  const toggleKeyVisibility = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setVisibleKeys(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
    fetchApiKeys();
  }, [fetchApiKeys]);

  const pageCount = Math.ceil(totalItems / pageSize);

  return (
    <div className="flex flex-col h-full bg-[#020617] p-5 overflow-hidden">
      <div className="bg-[#020617] rounded-xl border border-slate-800 flex flex-col h-full overflow-hidden">
        <div className="px-6 py-3 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">API 密钥管理</h2>

          <Button
            onClick={() => setShowCreateDialog(true)}
            disabled={isCreating}
            className="bg-violet-600 hover:bg-violet-700 text-white px-5 h-9 rounded-lg font-medium transition-all shadow-lg shadow-violet-500/20"
          >
            <span className="mr-2 text-base">🔑</span>
            <span>{isCreating ? '控制中...' : '新建 API 密钥'}</span>
          </Button>
        </div>
        <div className="px-4 py-5 flex-1 flex flex-col min-h-0 relative">
          <div className="flex-1 overflow-hidden flex flex-col rounded-lg border border-slate-800">
            <div className="flex-1 overflow-y-auto min-h-0 scrollbar-custom">
              <table className="w-full text-left table-fixed border-collapse">
                <thead className="sticky top-0 z-10 bg-[#1e293b]">
                  <tr className="bg-[#1e293b] border-b border-slate-800">
                    <th className="h-10 px-4 text-sm font-medium text-slate-400 w-16">
                      <span className="sr-only">显示/隐藏</span>
                    </th>
                    <th className="h-10 px-4 text-sm font-medium text-slate-400 w-[550px]">
                      密钥 (点击复制)
                    </th>
                    <th className="h-10 px-4 text-sm font-medium text-slate-400">描述</th>
                    <th className="h-10 px-4 text-sm font-medium text-slate-400 text-center w-[200px]">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={4} className="p-12 text-center">
                        <div className="flex justify-center items-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500"></div>
                        </div>
                      </td>
                    </tr>
                  ) : apiKeys.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-12 text-center text-slate-500">
                        暂无 API 密钥
                      </td>
                    </tr>
                  ) : (
                    apiKeys.map(key => (
                      <tr
                        key={key.id}
                        className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <button
                            onClick={e => toggleKeyVisibility(key.id, e)}
                            className="flex items-center justify-center text-slate-500 hover:text-violet-400 transition-colors"
                          >
                            {visibleKeys[key.id] ? (
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88L4.22 4.22m15.56 15.56l-1.428-1.428m0 0a9.96 9.96 0 01-5.173 1.631m5.173-1.631l-4.243-4.243m4.243 4.243l1.888 1.888A10.05 10.05 0 0021.543 12c-1.274-4.057-5.064-7-9.543-7a9.99 9.99 0 00-4.82 1.239L3.109 3.109"
                                />
                              </svg>
                            )}
                          </button>
                        </td>
                        <td className="py-3.5 px-4">
                          <div
                            onClick={() => copyApiKey(key.secret_key)}
                            className="font-mono text-sm text-slate-300 hover:text-violet-400 transition-colors cursor-pointer truncate max-w-[400px]"
                          >
                            {visibleKeys[key.id]
                              ? key.secret_key
                              : `${key.secret_key.substring(0, 4)}${'*'.repeat(24)}${key.secret_key.slice(-4)}`}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-slate-300 text-sm whitespace-nowrap">
                          {key.description || '无描述'}
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          <button
                            onClick={() =>
                              setDeleteConfirmDialog({
                                show: true,
                                id: key.id,
                                description: key.description,
                              })
                            }
                            className="text-red-400 hover:text-red-300 text-sm font-medium transition-colors ml-4"
                            disabled={isDeleting}
                          >
                            删除
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* 分页 */}
          <div className="flex items-center justify-center h-16 shrink-0">
            {pageCount > 1 && (
              <div className="flex items-center space-x-6">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <span className="text-white text-lg font-medium">
                  {currentPage} / {pageCount}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(pageCount, prev + 1))}
                  disabled={currentPage === pageCount}
                  className="text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 对话框 */}
      <CreateApiKeyDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onConfirm={createApiKey}
      />

      <DeleteConfirmDialog
        open={deleteConfirmDialog.show}
        onClose={() => setDeleteConfirmDialog({ show: false, id: '', description: '' })}
        onConfirm={deleteApiKey}
        description={deleteConfirmDialog.description}
      />
    </div>
  );
}
