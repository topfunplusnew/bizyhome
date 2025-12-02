'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import CustomImage from '@/components/pc/models/customImage';
import { useRouter } from 'next/navigation';
import VTooltip from '@/components/pc/models/vTooltip';
import McpItem from '@/app/pc/search/components/McpItem';

export default function Mbvlis({ title, data, type }: any) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [gridCols, setGridCols] = useState(4);
  const [imageWidth, setImageWidth] = useState(300);
  const router = useRouter();

  // 计算响应式布局
  const updateLayout = useCallback(() => {
    if (!containerRef.current) {
      return;
    }

    const containerWidth = containerRef.current.clientWidth;
    const padding = 32; // 左右 padding
    const availableWidth = containerWidth - padding;

    if (containerWidth === 0) {
      return;
    }
    console.log(availableWidth, 'availableWidth---------------');
    // 计算列数 - 参考 useVirtualModelGrid 的逻辑
    let newCols: number;
    if (availableWidth < 480) {
      newCols = 1;
    } else if (availableWidth < 640) {
      newCols = 1;
    } else if (availableWidth < 768) {
      newCols = 2;
    } else if (availableWidth < 1024) {
      newCols = 3;
    } else if (availableWidth < 1280) {
      newCols = 4;
    } else if (availableWidth < 1600) {
      newCols = 5;
      if (type == 'mcps') newCols = 4;
    } else {
      newCols = 6;
      if (type == 'mcps') newCols = 4;
    }

    // 计算每列宽度
    const gapTotal = (newCols - 1) * 16;
    const newImageWidth = Math.floor((availableWidth - gapTotal) / newCols);

    if (newCols !== gridCols || newImageWidth !== imageWidth) {
      setGridCols(newCols);
      setImageWidth(newImageWidth);
    }
  }, [gridCols, imageWidth]);

  // 监听窗口大小变化
  useEffect(() => {
    updateLayout();
    const resizeObserver = new ResizeObserver(() => {
      updateLayout();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => {
      resizeObserver.disconnect();
    };
  }, [updateLayout]);

  // 计算 item 高度（基于图片 3:4 比例）
  const itemHeight = Math.floor(imageWidth * 1.3333);

  // 获取图片 URL
  const getImageUrl = (item: any) => {
    // 尝试多种可能的图片字段
    if (item?.versions?.[0]?.cover_urls) {
      return item.versions[0].cover_urls;
    }
    if (item?.cover_urls) {
      return item.cover_urls;
    }
    if (item?.cover_url) {
      return item.cover_url;
    }
    if (item?.image) {
      return item.image;
    }
    if (item?.picUrl) {
      return item.picUrl;
    }
    return null;
  };

  return (
    <div className="pt-[80px] pb-[26px]">
      <div className="flex">
        <h3 className="text-[28px] font-medium shrink-0 pr-4">{title.title}</h3>
        <p className="text-base mt-2 w-full flex justify-between items-center text-slate-400">
          <span>{title.hint}</span>
          <span
            onClick={() => router.push(title.router)}
            className="cursor-pointer text-slate-400 hover:text-white"
          >
            探索更多 &gt;
          </span>
        </p>
      </div>
      <div ref={containerRef} className="mt-6">
        {data?.list && data.list.length > 0 && (
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
            }}
          >
            {data.list.slice(0, gridCols * (type === 'mcps' ? 3 : 2)).map((item: any) => {
              if (type === 'mcps') {
                return (
                  <McpItem
                    key={item.id}
                    server={item}
                    onClick={(id: string) => {
                      window.open(`/pc/community/mcp/${id}`, '_blank');
                    }}
                  />
                );
              }

              return (
                <div
                  key={item.id}
                  className="group cursor-pointer overflow-hidden rounded-lg bg-gray-900/30 hover:bg-gray-900/50 transition-colors"
                  onClick={() => {
                    const basePath = '/community';
                    const routeMap: Record<string, string> = {
                      applications: 'app',
                      workflows: 'models/publicity',
                      models: 'models/publicity',
                      mcps: 'mcp',
                      default: 'models',
                    };

                    const modelType = routeMap[type] || routeMap.default;
                    window.open(`${basePath}/${modelType}/${item.id}`, '_blank');
                  }}
                >
                  <div className="relative overflow-hidden" style={{ height: `${itemHeight}px` }}>
                    <CustomImage
                      picUrl={getImageUrl(item)}
                      alt={item.name || '图片'}
                      width={imageWidth}
                      height={itemHeight}
                      className="object-cover w-full h-full"
                    />

                    {/* Type 标签 */}
                    {item.type && (
                      <div className="absolute left-2 top-3 flex items-center justify-start z-10 text-white font-inter text-sm font-normal bg-[#25252566] backdrop-blur-sm px-[10px] py-1 rounded-[20px]">
                        <span>{item.type}</span>
                        {item.versions?.[0]?.base_model &&
                          item.type !== 'Application' &&
                          item.type !== 'Workflow' &&
                          item.type !== 'Other' &&
                          item.versions[0].base_model !== 'Other' && (
                            <>
                              <span
                                className="w-[1px] h-[22px] opacity-25 bg-white mx-[6px]"
                                style={{ boxShadow: 'inset -0.6px 0 0 0 #000' }}
                              />
                              <span className="text-xs">{item.versions[0].base_model}</span>
                            </>
                          )}
                      </div>
                    )}

                    {/* 底部渐变遮罩和名称 */}
                    {item.name && (
                      <div className="p-4 absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent">
                        <h3 className="text-white mb-2 w-full flex items-center">
                          <VTooltip content={item.name}>
                            <span className="truncate text-ellipsis overflow-hidden min-w-0 flex-1">
                              {item.name}
                            </span>
                          </VTooltip>
                        </h3>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
