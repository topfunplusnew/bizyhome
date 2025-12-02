'use client';

// import { ReactNode } from 'react';
import Image from 'next/image';
// import { ThumbsUp, GitFork, Play } from 'lucide-react';
// import { formatCoinAmount } from '@/lib/utils';
import mcpIcon from '@/assets/images/MCP.svg';
import { McpServer } from '@/app/pc/community/types';

interface McpItemProps {
  server: McpServer;
  onClick?: (id: string) => void;
}

// interface StatItemProps {
//   icon: ReactNode;
//   count?: number;
// }

// const StatItem = ({ icon, count }: StatItemProps) => (
//   <div className="bg-slate-800 rounded-full py-1 px-2 flex items-center gap-1 min-w-[40px]">
//     {icon}
//     <span className="text-xs">{formatCoinAmount(count ?? 0)}</span>
//   </div>
// );

export default function McpItem({ server, onClick }: McpItemProps) {
  const handleClick = () => {
    if (!onClick) return;
    onClick(server.id);
  };

  return (
    <div
      className="bg-slate-900 rounded-lg p-4 hover:bg-slate-800 transition-colors cursor-pointer border border-slate-700 flex flex-col h-full"
      onClick={handleClick}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center">
          {server.icon && server.icon.startsWith('https') ? (
            <Image
              src={server.icon}
              alt={server.name}
              width={32}
              height={32}
              className="w-full h-full object-cover rounded"
              unoptimized
            />
          ) : (
            <Image src={mcpIcon} alt="MCP图标" width={24} height={24} />
          )}
        </div>
        <h3 className="text-lg font-semibold truncate flex-1" title={server.name}>
          {server.name}
        </h3>
      </div>

      <p className="text-slate-400 text-sm mb-3 line-clamp-2 flex-1">
        {server.intro || '暂无简介'}
      </p>

      <div className="flex items-center gap-2 mt-auto">
        {/* <StatItem
          icon={<ThumbsUp className="w-3 h-3" />}
          count={server.counter?.liked_count || 0}
        />
        <StatItem
          icon={<GitFork className="w-3 h-3" />}
          count={server.counter?.forked_count || 0}
        />
        <StatItem icon={<Play className="w-3 h-3" />} count={server.counter?.used_count || 0} /> */}
      </div>
    </div>
  );
}
