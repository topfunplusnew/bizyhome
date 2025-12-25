'use client';
import { clientFetch } from '@/utils/clientFetch';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { SearchIcon } from 'lucide-react';
import ModelList from './components/ModelList';
import { throttleLast } from '@/utils/utils';
import McpGrid from './components/McpGrid';

export default function PCSearchPage() {
  const searchParams = useSearchParams();
  const initialKeyword = searchParams.get('keyword') || '';
  const [keyword, setKeyword] = useState(initialKeyword);
  const [keywordTh, setKeywordTh] = useState(initialKeyword);
  const [mbvKey, setMbvKey] = useState<any[]>(['Application', 'Model', 'Workflow', 'mcp_results']);
  const [currentKey, setCurrentKey] = useState('Application');
  const mbvMap: any = {
    Application: 'AI应用',
    Model: '模型',
    Workflow: '工作流',
    mcp_results: 'MCP',
  };

  const mbvKeyChange = (key: string) => {
    setCurrentKey(key);
  };
  const updateKeywordRef = useMemo(
    () =>
      throttleLast((newKeyword: string) => {
        setKeywordTh(newKeyword);
      }, 1000),
    []
  );

  useEffect(() => {
    // if (keyword === '' && keywordTh !== '') {
    //   showErrorToast('搜索不可为空');
    // }
    updateKeywordRef(keyword);
  }, [keyword]);
  useEffect(() => {
    const keywordParam = searchParams.get('keyword') || '';
    setKeyword(keywordParam);
    setKeywordTh(keywordParam);
  }, [searchParams]);

  // 存储各类型的总数
  const [typeTotals, setTypeTotals] = useState<Record<string, number>>({});

  // 更新总数
  useEffect(() => {
    let isMounted = true;
    const fetchTotals = async () => {
      if (!keywordTh) {
        setTypeTotals({});
        return;
      }
      try {
        const res = await clientFetch('/x/v1/bizy_models/query/multi', {
          method: 'GET',
          param: {
            keyword: keywordTh,
            types: ['Application'],
            page: 1,
            page_size: 1,
          },
        });

        if (!isMounted) return;

        const totals: Record<string, number> = {
          Application: 0,
          Model: 0,
          Workflow: 0,
          mcp_results: 0,
        };
        if (res.data?.bmv_results) {
          Object.entries(res.data.bmv_results).forEach(([key, val]: any) => {
            totals[key] = val?.total || 0;
          });
        }
        if (res.data?.mcp_results) {
          totals['mcp_results'] = res.data.mcp_results?.total || 0;
        }

        setMbvKey(['Application', 'Model', 'Workflow', 'mcp_results']);
        setTypeTotals(totals);
        // 自动定位到个数最多的类别
        const maxKey = (Object.keys(totals) as (keyof typeof totals)[]).reduce((a, b) =>
          totals[a] >= totals[b] ? a : b
        );
        if (totals[maxKey] > 0) {
          setCurrentKey(maxKey);
        }
      } catch (error) {
        console.error('获取总数失败:', error);
      }
    };
    fetchTotals();
    return () => {
      isMounted = false;
    };
  }, [keywordTh]);
  return (
    <div className="flex justify-between w-full h-full">
      <div className="flex-1 flex flex-col min-w-[960px] overflow-hidden">
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="flex items-center gap-6 flex-shrink-0">
            <div className="text-2xl font-bold">搜索结果</div>
            <div className="relative">
              <Input
                type="text"
                placeholder="搜索"
                className="w-[420px] pl-8 rounded-full bg-transparent border-[#334155] focus:border-[#475569] transition-all"
                value={keyword}
                onChange={e => {
                  setKeyword(e.target.value);
                }}
              />
              <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
          <div className="flex flex-wrap gap-8 mt-7 flex-shrink-0 mb-3 border-b border-white/5">
            {mbvKey.map(item => (
              <button
                key={item}
                type="button"
                className="group relative flex items-center gap-2 pb-3 cursor-pointer transition-all"
                onClick={() => mbvKeyChange(item)}
              >
                <span
                  className={`text-base font-medium transition-colors ${
                    item === currentKey ? 'text-white' : 'text-[#94A3B8] group-hover:text-white'
                  }`}
                >
                  {mbvMap[item]}
                </span>
                {keywordTh && (
                  <span
                    className={`text-[10px] min-w-[32px] px-2 py-0.5 rounded-full transition-all flex items-center justify-center font-bold ${
                      item === currentKey
                        ? 'bg-[#c1c5cc] text-[#0f172a]'
                        : 'bg-[#1e293b] text-[#94A3B8] group-hover:bg-[#c1c5cc] group-hover:text-[#0f172a]'
                    }`}
                  >
                    {typeTotals[item] > 999 ? '999+' : typeTotals[item] || 0}
                  </span>
                )}
                {item === currentKey && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-[3px] bg-[#6E29F6] rounded-full" />
                )}
              </button>
            ))}
          </div>
          {currentKey === 'mcp_results' ? (
            <McpGrid keyword={keywordTh} />
          ) : (
            <ModelList
              key={currentKey + keywordTh}
              pageName={currentKey}
              keyword={keywordTh}
            ></ModelList>
          )}
        </div>
      </div>
    </div>
  );
}
