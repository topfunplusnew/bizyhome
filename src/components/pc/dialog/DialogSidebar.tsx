'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/utils/utils';
import type { ContentGroup } from './configs/BaseConfig';
import dividerIcon from '@/assets/images/dialog-divider.svg';

interface DialogSidebarProps {
  contentGroups: ContentGroup[];
  currentContentId: string;
  onContentChange: (contentId: string) => void;
}

export default function DialogSidebar({
  contentGroups,
  currentContentId,
  onContentChange,
}: DialogSidebarProps) {
  return (
    <div className="w-[13rem] h-full flex-shrink-0">
      <div className="flex flex-col p-2 pl-8 pr-2 h-full">
        <div className="flex-1">
          <h3 className="pt-2 pb-4 text-[#F9FAFB] font-['Inter'] text-[14px] font-medium leading-[14px]"></h3>
          <div className="space-y-4">
            {contentGroups.map((group, groupIndex) => (
              <div key={groupIndex}>
                {groupIndex > 0 && (
                  <div className="h-4">
                    <Image src={dividerIcon} alt="divider" width={161} height={1} />
                  </div>
                )}
                <div className="space-y-4">
                  {group.contents.map(content => (
                    <div
                      key={content.id}
                      className={cn(
                        'flex items-center space-x-3 p-3 w-full h-9 rounded-full cursor-pointer text-gray-300 transition-colors',
                        currentContentId === content.id
                          ? ' text-white bg-[#6E29F6]'
                          : 'hover:bg-[#6E29F6] hover:text-white'
                      )}
                      onClick={() => onContentChange(content.id)}
                    >
                      {content.icon && (
                        <div className="w-4 h-4 flex items-center justify-center text">
                          {content.icon}
                        </div>
                      )}
                      <div className="flex-1 flex flex-col">
                        <span className="text-sm font-medium">{content.label}</span>
                        {content.subtitle && (
                          <div className="text-sm font-medium text-[#9CA3AF]">
                            {content.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
