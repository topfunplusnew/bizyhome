'use client';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { clientFetch } from '@/utils/clientFetch';
import { UnreadCountResponse } from './types';
import bellIcon from '@/assets/images/mdi-light--bell.svg';
import NotificationList from './NotificationList';
import { cn } from '@/lib/utils';

interface NotificationIconProps {
  className?: string;
}

export default function NotificationIcon({ className }: NotificationIconProps) {
  const [hasUnread, setHasUnread] = useState(false);
  const [isListOpen, setIsListOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 获取未读消息数量
  const fetchUnreadCount = async () => {
    try {
      const response = await clientFetch('/x/v1/notifications/unread_count');
      console.log(response, '0--------------');

      if (response && response.data) {
        const data = response.data as UnreadCountResponse;
        if (data.counts && Array.isArray(data.counts)) {
          const hasAnyUnread = data.counts.some(count => count > 0);
          setHasUnread(hasAnyUnread);
        } else {
          setHasUnread(false);
        }
      }
    } catch (error) {
      console.error('获取未读通知数量失败', error);
    }
  };

  // 定期刷新未读消息数量
  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000); // 60秒刷新一次
    const handleNotificationsReadAll = () => {
      setHasUnread(false);
    };
    document.addEventListener('notificationsReadAll', handleNotificationsReadAll);
    return () => {
      clearInterval(interval);
      document.removeEventListener('notificationsReadAll', handleNotificationsReadAll);
    };
  }, []);

  // 处理通知已读后更新未读数量
  const handleNotificationRead = () => {
    fetchUnreadCount();
  };

  // 处理鼠标悬停事件
  const handleMouseEnter = () => {
    setIsListOpen(true);
  };

  const handleMouseLeave = () => {
    setIsListOpen(false);
  };

  useEffect(() => {
    const handleCloseNotificationList = () => {
      setIsListOpen(false);
    };

    document.addEventListener('closeNotificationList', handleCloseNotificationList);

    return () => {
      document.removeEventListener('closeNotificationList', handleCloseNotificationList);
    };
  }, []);

  return (
    <div
      className="relative"
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className={cn('cursor-pointer relative', className)}>
        <Image src={bellIcon} alt="通知" width={20} height={20} />
        {hasUnread && (
          <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-2 h-2"></div>
        )}
      </div>

      <div
        className={`absolute right-0 top-full mt-2 z-50 transition-all duration-200 ${isListOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
      >
        <NotificationList onNotificationRead={handleNotificationRead} />
      </div>
    </div>
  );
}
