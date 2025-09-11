'use client';
import { useState, useEffect } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import {
  NotificationItem,
  NotificationType,
  UnreadCountResponse,
  NotificationDetailModal,
} from '@/components/pc/models/notification';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import HomeHead from '@/components/pc/models/homeHead';
import { useNotificationStore } from '@/store/notificationStore';
import { useRouter, usePathname } from 'next/navigation';
import Cookies from 'js-cookie';
import Sidebar from '@/components/pc/models/Sidebar';
// 通知页面的Tab类型
type TabType = 'all' | 'system' | 'favorite' | 'like';

// 阅读状态类型
type ReadStatusType = 'all' | 'read' | 'unread';

export default function NotifyPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { fetchUnreadCount } = useNotificationStore();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [readStatus, setReadStatus] = useState<ReadStatusType>('all');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lastPmId, setLastPmId] = useState(0);
  const [lastBroadcastId, setLastBroadcastId] = useState(0);
  const [unreadCounts, setUnreadCounts] = useState<{ [key: number]: number }>({});
  const [totalUnreadCount, setTotalUnreadCount] = useState(0);
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 获取未读消息数量
  const fetchUnreadCountDetail = async () => {
    try {
      const response = await clientFetch('/x/v1/notifications/unread_count');

      if (response && response.data) {
        const data = response.data as UnreadCountResponse;
        if (data.types && data.counts && Array.isArray(data.types) && Array.isArray(data.counts)) {
          const countsMap: { [key: number]: number } = {};
          let total = 0;

          data.types.forEach((type, index) => {
            countsMap[type] = data.counts![index];
            total += data.counts![index];
          });

          setUnreadCounts(countsMap);
          setTotalUnreadCount(total);
        }
      }
    } catch (error) {
      console.error('获取未读通知数量失败', error);
    }
  };

  // 获取通知列表
  const fetchNotifications = async (
    isLoadMore = false,
    tabType: TabType = activeTab,
    status: ReadStatusType = readStatus
  ) => {
    try {
      setLoading(true);
      const params: any = { page_size: 20 };

      if (isLoadMore) {
        params.last_pm_id = lastPmId;
        params.last_broadcast_id = lastBroadcastId;
      }

      // 根据不同的Tab设置不同的类型参数
      switch (tabType) {
        case 'system':
          params.types = [
            NotificationType.SYSTEM,
            NotificationType.PAYMENT,
            NotificationType.REVIEW,
            NotificationType.SYSTEM_PAYMENT,
          ]; // 系统通知、账单通知和审核结果
          break;
        case 'favorite':
          params.types = [NotificationType.USER_FORK]; // 用户收藏
          break;
        case 'like':
          params.types = [NotificationType.USER_LIKE]; // 收到的点赞
          break;
        default:
          break;
      }

      // 已读/未读筛选
      if (status !== 'all') {
        params.read_status = status === 'read' ? 'true' : 'false';
      }

      const response = await clientFetch('/x/v1/notifications', { param: params });

      if (response && response.data) {
        const data = response.data;
        if (isLoadMore) {
          setNotifications([...notifications, ...data.notifications]);
        } else {
          setNotifications(data.notifications);
        }
        setHasMore(data.has_more);
        setLastPmId(data.last_pm_id);
        setLastBroadcastId(data.last_broadcast_id);
      }
    } catch (error) {
      console.error('获取通知列表失败', error);
    } finally {
      setLoading(false);
    }
  };

  // 标记消息为已读
  const markAsRead = async (ids: number[]) => {
    if (!ids.length) return;

    try {
      await clientFetch('/x/v1/notifications/read', {
        method: 'POST',
        body: { ids },
      });

      // 更新本地状态
      setNotifications(
        notifications.map(item => (ids.includes(item.id) ? { ...item, read: true } : item))
      );

      // 更新未读计数
      fetchUnreadCountDetail();
      fetchUnreadCount(); // 更新全局状态
    } catch (error) {
      console.error('标记已读失败', error);
    }
  };

  // 标记所有消息为已读
  const markAllAsRead = async () => {
    try {
      await clientFetch('/x/v1/notifications/read_all', {
        method: 'POST',
      });

      // 更新本地状态
      setNotifications(notifications.map(item => ({ ...item, read: true })));

      // 更新未读计数
      fetchUnreadCountDetail();
      fetchUnreadCount(); // 更新全局状态

      // 触发全局通知已读事件
      const event = new CustomEvent('notificationsReadAll');
      document.dispatchEvent(event);
    } catch (error) {
      console.error('标记全部已读失败', error);
    }
  };

  // 处理通知点击
  const handleNotificationClick = (notification: NotificationItem) => {
    // 设置选中的通知并打开模态框
    setSelectedNotification(notification);
    setIsModalOpen(true);
  };

  // 关闭模态框
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // 模态框中标记通知为已读
  const handleMarkAsRead = (id: number) => {
    markAsRead([id]);
  };

  // 加载更多
  const loadMore = () => {
    if (!loading && hasMore) {
      fetchNotifications(true);
    }
  };

  // 切换Tab
  const switchTab = (tab: TabType) => {
    setActiveTab(tab);
    setNotifications([]);
    setLastPmId(0);
    setLastBroadcastId(0);
    fetchNotifications(false, tab, readStatus);
  };

  // 切换阅读状态
  const switchReadStatus = (status: ReadStatusType) => {
    setReadStatus(status);
    setNotifications([]);
    setLastPmId(0);
    setLastBroadcastId(0);
    fetchNotifications(false, activeTab, status);
  };

  // 格式化时间
  const formatTime = (dateStr: string) => {
    try {
      return formatDistanceToNow(new Date(dateStr), {
        addSuffix: true,
        locale: zhCN,
      });
    } catch {
      return dateStr;
    }
  };

  // 获取通知类型名称
  const getNotificationTypeName = (type: number) => {
    switch (type) {
      case NotificationType.SYSTEM:
        return '系统通知';
      case NotificationType.PAYMENT:
        return '账单通知';
      case NotificationType.REVIEW:
        return '审核结果';
      case NotificationType.USER_LIKE:
        return '收到的点赞';
      case NotificationType.USER_FORK:
        return '用户收藏';
      case NotificationType.SYSTEM_PAYMENT:
        return '系统通知';
      default:
        return '通知';
    }
  };

  // 获取指定Tab的未读计数
  const getUnreadCountForTab = (tab: TabType) => {
    switch (tab) {
      case 'all':
        return totalUnreadCount;
      case 'system': {
        const systemCount =
          (unreadCounts[NotificationType.SYSTEM] || 0) +
          (unreadCounts[NotificationType.PAYMENT] || 0) +
          (unreadCounts[NotificationType.REVIEW] || 0) +
          (unreadCounts[NotificationType.SYSTEM_PAYMENT] || 0);
        return systemCount;
      }
      case 'favorite':
        return unreadCounts[NotificationType.USER_FORK] || 0;
      case 'like':
        return unreadCounts[NotificationType.USER_LIKE] || 0;
      default:
        return 0;
    }
  };

  // 首次挂载检查登录状态
  useEffect(() => {
    const authToken = Cookies.get('auth_token');
    if (!authToken) {
      router.push('/login');
      return;
    }
    fetchNotifications();
    fetchUnreadCountDetail();
    fetchUnreadCount(); // 更新全局状态
  }, []);

  // 监听滚动加载更多
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
          document.documentElement.offsetHeight - 100 &&
        !loading &&
        hasMore
      ) {
        loadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, hasMore, lastPmId, lastBroadcastId]);

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="fixed top-0 left-0 z-10 w-full">
        <HomeHead />
      </div>
      {/* 通知详情模态框 */}
      <NotificationDetailModal
        notification={selectedNotification}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onMarkAsRead={handleMarkAsRead}
      />
      <div className="flex relative">
        {/* Sidebar - fixed position */}
        <div className="fixed top-16 left-0 z-10">
          <Sidebar showLogo={false} currentPath={pathname || ''} />
        </div>

        {/* Main content - with proper margin to avoid overlapping the sidebar */}
        <div className="w-full pl-[260px] pt-24 pr-6 mx-auto max-w-[1400px]">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold text-white">消息通知</h1>
            <button
              onClick={markAllAsRead}
              className="px-4 py-2 text-sm text-slate-300 hover:text-white border border-slate-700 rounded-md hover:border-slate-500 transition-colors"
            >
              全部标记为已读
            </button>
          </div>

          <div className="flex flex-wrap gap-4 mb-6">
            {/* 消息类型标签栏 */}
            <div className="flex border-b border-slate-800 flex-1">
              <button
                className={`px-6 py-3 text-sm relative ${activeTab === 'all' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-slate-300'}`}
                onClick={() => switchTab('all')}
              >
                全部
                {getUnreadCountForTab('all') > 0 && (
                  <span className="absolute top-1/2 -translate-y-1/2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {getUnreadCountForTab('all')}
                  </span>
                )}
              </button>
              <button
                className={`px-6 py-3 text-sm relative ${activeTab === 'system' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-slate-300'}`}
                onClick={() => switchTab('system')}
              >
                系统通知
                {getUnreadCountForTab('system') > 0 && (
                  <span className="absolute top-1/2 -translate-y-1/2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {getUnreadCountForTab('system')}
                  </span>
                )}
              </button>
              <button
                className={`px-6 py-3 text-sm relative ${activeTab === 'favorite' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-slate-300'}`}
                onClick={() => switchTab('favorite')}
              >
                用户收藏
                {getUnreadCountForTab('favorite') > 0 && (
                  <span className="absolute top-1/2 -translate-y-1/2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {getUnreadCountForTab('favorite')}
                  </span>
                )}
              </button>
              <button
                className={`px-6 py-3 text-sm relative ${activeTab === 'like' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-slate-300'}`}
                onClick={() => switchTab('like')}
              >
                收到的点赞
                {getUnreadCountForTab('like') > 0 && (
                  <span className="absolute top-1/2 -translate-y-1/2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {getUnreadCountForTab('like')}
                  </span>
                )}
              </button>
            </div>

            {/* 已读/未读筛选 */}
            <div className="flex border-b border-slate-800">
              <button
                className={`px-4 py-3 text-sm ${readStatus === 'all' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-slate-300'}`}
                onClick={() => switchReadStatus('all')}
              >
                全部
              </button>
              <button
                className={`px-4 py-3 text-sm ${readStatus === 'read' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-slate-300'}`}
                onClick={() => switchReadStatus('read')}
              >
                已读
              </button>
              <button
                className={`px-4 py-3 text-sm ${readStatus === 'unread' ? 'text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-slate-300'}`}
                onClick={() => switchReadStatus('unread')}
              >
                未读
              </button>
            </div>
          </div>

          {/* 通知列表 */}
          <div className="space-y-4 pb-10">
            {notifications?.length > 0 ? (
              notifications.map(notification => (
                <div
                  key={notification.id}
                  className="p-4 bg-slate-900 border border-slate-800 rounded-lg cursor-pointer hover:bg-slate-800/50 relative"
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm text-slate-400">
                      {getNotificationTypeName(notification.type)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatTime(notification.created_at)}
                    </span>
                  </div>
                  <h3 className="text-lg text-white mb-2">{notification.title}</h3>
                  <p className="text-sm text-slate-400">{notification.content}</p>
                  {!notification.read && (
                    <span className="block w-2 h-2 rounded-full bg-red-500 absolute top-1/2 -translate-y-1/2 right-4"></span>
                  )}
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                {loading ? <p>加载中...</p> : <p>暂无消息</p>}
              </div>
            )}

            {loading && notifications.length > 0 && (
              <div className="py-8 text-center text-slate-500">加载中...</div>
            )}

            {hasMore && !loading && notifications.length > 0 && (
              <div className="text-center py-4">
                <button
                  onClick={loadMore}
                  className="px-6 py-2 text-sm text-slate-300 hover:text-white border border-slate-700 rounded-md hover:border-slate-500 transition-colors"
                >
                  加载更多
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
