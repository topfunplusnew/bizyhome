'use client';

import Image from 'next/image';
import { McpDetailData } from '@/types/mcp';
import defaultAvatar from '@/assets/images/avatar.svg';

interface McpAuthorProps {
  data: McpDetailData;
}

export default function McpAuthor({ data }: McpAuthorProps) {
  // 如果是克隆的，显示原作者信息；否则显示当前用户信息
  const isForked = data.parent_id > 0 && data.original_user_name;
  const displayUser = isForked
    ? {
        avatar: data.original_user_avatar,
        name: data.original_user_name,
        intro: data.original_user_intro,
      }
    : {
        avatar: data.user_avatar,
        name: data.user_name,
        intro: data.user_intro,
      };

  return (
    <div className="bg-slate-900 rounded-md p-4 mb-4 h-16 gap-2 flex">
      <div className="flex items-center gap-3">
        <Image
          src={displayUser.avatar || defaultAvatar}
          alt={displayUser.name || ''}
          width={32}
          height={32}
          className="flex rounded-full flex-shrink-0"
          unoptimized
        />
        <div className="flex flex-1 flex-col">
          <p className="font-semibold text-sm">{displayUser.name}</p>
          <p className="text-xs text-slate-400">{displayUser.intro || '这个人很懒，什么都没写'}</p>
        </div>
      </div>
    </div>
  );
}
