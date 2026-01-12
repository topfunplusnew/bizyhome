'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import type { OpenSourceProjectResp } from '@/types/openSourceProject';
import OpenSourceCard from '@/components/pc/openSource/OpenSourceCard';

function getSafeList(res: any): OpenSourceProjectResp[] {
  return (res?.data?.list as OpenSourceProjectResp[]) || [];
}

export default function OpenSourceEcosystem() {
  const [list, setList] = useState<OpenSourceProjectResp[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    clientFetch('/x/v1/open_source_project', {
      method: 'GET',
      param: { current: 1, page_size: 10 },
    })
      .then(res => {
        setList(getSafeList(res));
      })
      .catch(() => {
        setList([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const isEmpty = useMemo(() => !isLoading && (list || []).length === 0, [isLoading, list]);

  // 如果数据为空且不是加载状态，则不渲染组件
  if (isEmpty) {
    return null;
  }

  return (
    <section className="pr-8 pt-[80px] pb-[26px]">
      <div className="rounded-2xl bg-gradient-to-b from-slate-950 to-slate-950/60 px-10 py-10">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h3 className="text-[28px] font-medium text-slate-50">BizyAir 生态社区</h3>
            <p className="text-base mt-2 text-slate-400">
              众多优秀的项目基于 BizyAir API 二次开发，BizyAir 为 AIGC
              社区提供稳定、强大、快速、智能的底层能力。
            </p>
          </div>
          <Link
            className="shrink-0 cursor-pointer font-bold flex items-center gap-2 text-slate-400 hover:text-white mt-2"
            href="/open-source"
          >
            <span>查看更多</span>&gt;
          </Link>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <div className="rounded-lg bg-slate-900/30 border border-slate-800/60 py-12 flex items-center justify-center">
              <p className="text-slate-400 text-base">加载中...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {(list || []).map(item => {
                return <OpenSourceCard key={item.id} item={item} className="w-full" />;
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
