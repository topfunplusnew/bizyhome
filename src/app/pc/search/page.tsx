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
  const [keyword, setKeyword] = useState('');
  const [keywordTh, setKeywordTh] = useState('');
  const [mbvKey, setMbvKey] = useState<any[]>([]);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 存储各类型的总数
  const [typeTotals, setTypeTotals] = useState<Record<string, number>>({});

  // 更新总数
  useEffect(() => {
    const fetchTotals = async () => {
      try {
        const res = await clientFetch('/x/v1//bizy_models/query/multi', {
          method: 'GET',
          param: {
            keyword: keywordTh || 'test',
            types: 'Application',
            page: 1,
            page_size: 1,
          },
        });

        const totals: Record<string, number> = {};
        if (keywordTh !== '') {
          Object.entries(res.data.bmv_results).forEach(([key, val]: any) => {
            totals[key] = val?.total || 0;
          });
          totals['mcp_results'] = res.data.mcp_results?.total || 0;
        }
        // for (const key of mbvKey) {
        //   const data = res.data.bmv_results[key] || res.data.mcp_results[key];
        //   totals[key] = data?.total || 0;
        // }
        setMbvKey([...Object.keys(res.data.bmv_results), 'mcp_results']);
        setTypeTotals(totals);
      } catch (error) {
        console.error('获取总数失败:', error);
      }
    };
    fetchTotals();
  }, [keywordTh]);
  return (
    <div className="flex justify-between w-full h-full">
      <div className="flex-1 flex flex-col min-w-[960px] overflow-hidden">
        <div className="pl-8 flex flex-col flex-1 overflow-hidden">
          <div className="flex items-center gap-6 flex-shrink-0">
            <h3>搜索结果</h3>
            <div className="relative">
              <Input
                type="text"
                placeholder="搜索"
                className="w-[420px] pl-8 rounded-full bg-slate-800 focus:bg-slate-700 transition-all"
                value={keyword}
                onChange={e => {
                  setKeyword(e.target.value);
                }}
              />
              <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
          <div className="flex flex-wrap gap-4 mt-7 flex-shrink-0 mb-3">
            {mbvKey.map(item => (
              <button
                key={item}
                type="button"
                className={`flex items-center gap-2 px-3 py-1 rounded-md cursor-pointer ${item === currentKey ? 'bg-slate-600/80' : ''}`}
                onClick={() => mbvKeyChange(item)}
              >
                {mbvMap[item]}
                {keywordTh && (
                  <span
                    className={`w-12 text-center text-sm text-slate-50 bg-slate-700 rounded-full px-2.5 py-.5 ${item === currentKey ? 'bg-slate-400' : ''}`}
                  >
                    {(typeTotals[item] > 999 ? 999 : typeTotals[item]) || 0}
                  </span>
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
