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

interface ApiKey {
  id: string;
  description: string;
  secret_key: string;
}

interface ApiKeyModalProps {
  onBack: () => void;
  onSuccess?: () => void;
}

// 创建API密钥的子模态窗口组件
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
      <DialogContent className="bg-[#0a0e1c] p-6 rounded-lg max-w-md">
        <DialogTitle className="text-lg font-semibold mb-4">新建API密钥</DialogTitle>

        <div className="mb-4">
          <label className="block text-sm text-gray-400 mb-2">密钥描述（选填）</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="例如：个人项目、测试用途等"
            className="w-full px-3 py-2 bg-[#131d31] text-white rounded-md border border-[#2a3349] text-sm"
          />
        </div>
        <DialogFooter className="mt-4 space-x-3">
          <button
            onClick={() => onConfirm(description)}
            className="px-5 py-1.5 text-sm bg-violet-600 hover:bg-violet-700 text-white rounded transition-colors"
          >
            确定
          </button>
          <button
            onClick={onClose}
            className="px-5 py-1.5 text-sm border border-[#334155] text-white rounded hover:bg-[#1c2537] transition-colors"
          >
            取消
          </button>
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
      <DialogContent className="bg-[#0a0e1c] p-6 rounded-lg max-w-md">
        <DialogTitle className="text-lg font-semibold mb-2">确认删除</DialogTitle>
        <DialogDescription className="text-sm text-gray-300 mb-4">
          您确定要删除此API密钥&ldquo;{description || '无描述'}&rdquo;吗？此操作无法撤销。
        </DialogDescription>
        <DialogFooter className="mt-4 space-x-3">
          <button
            onClick={onConfirm}
            className="px-5 py-1.5 text-sm bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
          >
            删除
          </button>
          <button
            onClick={onClose}
            className="px-5 py-1.5 text-sm border border-[#334155] text-white rounded hover:bg-[#1c2537] transition-colors"
          >
            取消
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onBack, onSuccess }) => {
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
    console.log('重新获取了');

    setIsLoading(true);
    const response = await clientFetch('/x/v1/api_key', {
      method: 'GET',
      param: {
        current: currentPage,
        page_size: pageSize,
      },
    });
    console.log(response.data.list, '获取API密钥列表');
    console.log('API密钥示例:', response.data.list?.[0]);

    setIsLoading(false);
    if (!response.data) {
      toast({
        variant: 'destructive',
        title: '获取失败',
        description: response.error
          ? typeof response.error === 'object' && 'message' in response.error
            ? response.error.message
            : '获取API密钥列表失败'
          : '获取API密钥列表失败',
      });
      return;
    }

    const newList = response.data?.list || [];
    const newTotal = response.data?.total || 0;

    setApiKeys(newList);
    setTotalItems(newTotal);

    // 如果当前页为空且不是第一页且总数不为0，说明需要跳转到上一页
    if (newList.length === 0 && currentPage > 1 && newTotal > 0) {
      setCurrentPage(prev => prev - 1);
    }
  }, [currentPage, toast]);

  // 创建新API密钥
  const createApiKey = async (description: string) => {
    if (isCreating) return;

    setIsCreating(true);
    const response = await clientFetch('/x/v1/api_key', {
      method: 'POST',
      body: {
        description: description || '未命名',
      },
    }).catch(() => ({
      success: false,
      error: { message: '网络错误，请稍后重试' },
    }));

    setIsCreating(false);
    setShowCreateDialog(false); // 关闭创建对话框

    if (!response.data) {
      toast({
        variant: 'destructive',
        title: '创建失败',
        description: response.error?.message || '创建API密钥失败',
      });
      return;
    }

    if (response.data) {
      // 复制密钥到剪贴板
      // await navigator.clipboard.writeText(response.data.key).catch(() => {
      //   toast({
      //     variant: 'destructive',
      //     title: '复制失败',
      //     description: '无法复制密钥到剪贴板，请手动复制',
      //   });
      // });
      toast({
        title: '创建成功',
        description: 'API密钥已创建并复制到剪贴板',
      });

      // 创建成功后立即刷新列表以显示最新数据
      fetchApiKeys();
      if (onSuccess) onSuccess();
    }
  };

  // 处理删除API密钥点击事件 - 显示确认对话框
  const handleDeleteClick = (id: string, description: string) => {
    setDeleteConfirmDialog({
      show: true,
      id,
      description,
    });
  };

  // 删除API密钥
  const deleteApiKey = async () => {
    if (isDeleting || !deleteConfirmDialog.id) return;

    setIsDeleting(true);
    await clientFetch(`/x/v1/api_key/${deleteConfirmDialog.id}`, {
      method: 'DELETE',
    });

    setIsDeleting(false);
    setDeleteConfirmDialog({ show: false, id: '', description: '' }); // 关闭删除确认对话框

    toast({
      title: '删除成功',
      description: 'API密钥已删除',
    });

    // 检查当前页的API密钥数量
    if (apiKeys.length === 1 && currentPage > 1) {
      // 如果当前页只有一个密钥（删除后会为空）且不是第一页，则返回上一页
      setCurrentPage(prev => prev - 1);
    } else {
      // 否则在当前页刷新
      fetchApiKeys();
    }
  };

  // 复制密钥
  const copyApiKey = async (apiKey: string) => {
    await navigator.clipboard
      .writeText(apiKey)
      .then(() => {
        toast({
          title: '复制成功',
          description: 'API密钥已复制到剪贴板',
          duration: 1000,
          className: 'bg-green-500/60 text-white border-green-600',
        });
      })
      .catch(() => {
        toast({
          variant: 'destructive',
          title: '复制失败',
          description: '无法复制到剪贴板',
        });
      });
  };

  // 切换密钥可见性
  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // 组件加载时获取列表
  useEffect(() => {
    fetchApiKeys();
  }, [currentPage, fetchApiKeys]);

  // 处理分页
  const goToPage = (page: number) => currentPage !== page && setCurrentPage(page);

  return (
    <>
      <div className="w-full bg-[#0a0e1c] px-8 py-7 min-h-[450px]">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-semibold">API密钥管理</h2>
          <button
            onClick={onBack}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            返回
          </button>
        </div>

        <div className="mb-6">
          <div className="flex mb-4">
            <button
              onClick={() => setShowCreateDialog(true)}
              disabled={isCreating}
              className="flex items-center px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-md text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="mr-1">🔑</span>
              <span>{isCreating ? '创建中...' : '新建 API 密钥'}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm border-b border-[#2a3349]">
                <th className="p-3 font-normal text-gray-400 w-10">
                  <span className="sr-only">可见性</span>
                </th>
                <th className="p-3 font-normal text-gray-400">密钥(点击复制)</th>
                <th className="p-3 font-normal text-gray-400">描述</th>
                <th className="p-3 font-normal text-gray-400 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="p-3 text-center text-sm text-gray-400">
                    加载中...
                  </td>
                </tr>
              ) : apiKeys.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-3 text-center text-sm text-gray-400">
                    暂无API密钥
                  </td>
                </tr>
              ) : (
                apiKeys.map(key => (
                  <tr key={key.id} className="border-b border-[#2a3349]">
                    <td className="p-3">
                      <button
                        onClick={() => toggleKeyVisibility(key.id)}
                        className="flex items-center justify-center text-gray-400 hover:text-violet-400 transition-colors"
                        title={visibleKeys[key.id] ? '隐藏密钥' : '显示密钥'}
                      >
                        <svg
                          className="w-4 h-4"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          {visibleKeys[key.id] ? (
                            <>
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </>
                          ) : (
                            <>
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                              <line x1="1" y1="1" x2="23" y2="23"></line>
                            </>
                          )}
                        </svg>
                      </button>
                    </td>
                    <td className="p-3 font-mono text-sm">
                      <button
                        onClick={() => copyApiKey(key.secret_key)}
                        className="hover:text-violet-400 transition-colors truncate max-w-[200px] inline-block"
                        title="点击复制"
                      >
                        {visibleKeys[key.id]
                          ? `${key.secret_key}`
                          : `${String(key.secret_key).substring(0, 4)}${'*'.repeat(32)}${String(key.secret_key).slice(-4)}`}
                      </button>
                    </td>
                    <td className="p-3 text-sm">{key.description || '无描述'}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleDeleteClick(key.id, key.description)}
                        className="text-red-400 hover:text-red-300 transition-colors text-sm"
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

        {totalItems > 0 && Math.ceil(totalItems / pageSize) > 1 && (
          <div className="flex justify-center mt-4">
            <div className="flex space-x-2">
              <button
                onClick={() => goToPage(Math.max(currentPage - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-[#2a3349] rounded text-sm disabled:opacity-50"
              >
                &lt;
              </button>

              {/* 生成页码按钮 */}
              {Array.from({ length: Math.ceil(totalItems / pageSize) }, (_, i) => i + 1).map(
                page => (
                  <button
                    key={page}
                    onClick={() => goToPage(page)}
                    className={`px-3 py-1 rounded text-sm ${
                      currentPage === page
                        ? 'bg-violet-600'
                        : 'border border-[#2a3349] hover:bg-[#1c2537]'
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage * pageSize >= totalItems}
                className="px-3 py-1 border border-[#2a3349] rounded text-sm disabled:opacity-50"
              >
                &gt;
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 创建API密钥的子模态窗口 */}
      <CreateApiKeyDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onConfirm={createApiKey}
      />

      {/* 删除确认对话框 */}
      <DeleteConfirmDialog
        open={deleteConfirmDialog.show}
        onClose={() => setDeleteConfirmDialog({ show: false, id: '', description: '' })}
        onConfirm={deleteApiKey}
        description={deleteConfirmDialog.description}
      />
    </>
  );
};

export default ApiKeyModal;
