'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCoinAmount } from '@/lib/utils';

interface BillItem {
  time: string;
  charge_amount: number;
  gift_amount: number;
}

interface RecentBillItem {
  prompt_id: string;
  charge_amount: number;
  gift_amount: number;
}

interface BillHistoryModalProps {
  onBack: () => void;
}

// 年份选项
const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: 5 }, (_, i) => ({
  label: `${currentYear - i}年`,
  value: currentYear - i,
}));

const BillHistoryModal: React.FC<BillHistoryModalProps> = () => {
  // 标签状态
  const [activeTab, setActiveTab] = useState<'yearly' | 'recent'>('yearly');

  // 账单层级状态
  const [currentBillLevel, setCurrentBillLevel] = useState<'yearly' | 'monthly' | 'daily'>(
    'yearly'
  );
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedDay, setSelectedDay] = useState('');

  // 选中的年份
  const [selectedYear, setSelectedYear] = useState(currentYear);

  // 查询参数
  const [apiKey, setApiKey] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);

  // 数据状态
  const [yearlyBillList, setYearlyBillList] = useState<BillItem[]>([]);
  const [monthlyBillList, setMonthlyBillList] = useState<BillItem[]>([]);
  const [dailyBillList, setDailyBillList] = useState<BillItem[]>([]);
  const [recentBillList, setRecentBillList] = useState<RecentBillItem[]>([]);
  const [fullRecentBillList, setFullRecentBillList] = useState<RecentBillItem[]>([]);

  // 总数据量和分页
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;
  const pageCount = Math.ceil(totalCount / pageSize);

  // 加载状态
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // 获取最近消费数据
  const fetchRecentData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: Record<string, any> = {};
      if (apiKey) {
        params.apiKey = apiKey;
      }
      const data = await clientFetch('/y/v1/invoices/recent_cost', {
        method: 'GET',
        param: params,
      });
      console.log(data.data?.prompt_results, '最近消费账单的数组');

      const fullDataList = data.data?.prompt_results || [];
      console.log(fullDataList, 'fullDataList');

      // 设置总数量并添加空值检查
      setTotalCount(fullDataList?.length || 0);

      // 根据当前页码和每页数量计算要显示的数据
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;

      const paginatedData = fullDataList.slice(startIndex, endIndex);
      setRecentBillList(paginatedData);
      setFullRecentBillList(fullDataList);
    } catch (err) {
      console.error('获取最近消费数据失败:', err);
      setError(err instanceof Error ? err : new Error('获取数据失败'));
      setRecentBillList([]);
      setFullRecentBillList([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [apiKey, currentPage, pageSize]);

  // 获取年度账单数据
  const fetchYearlyData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: Record<string, any> = {
        year: selectedYear.toString(),
      };
      if (apiKey) {
        params.api_key = apiKey;
      }
      const response = await clientFetch('/y/v1/invoices/year_cost', {
        method: 'GET',
        param: params,
      });
      console.log(response.data?.by_time_results, '年度账单数据');

      const yearData = response.data?.by_time_results || [];
      setYearlyBillList(yearData);
      setTotalCount(yearData?.length || 0);
    } catch (err) {
      console.error('获取年度账单数据失败:', err);
      setError(err instanceof Error ? err : new Error('获取数据失败'));
      setYearlyBillList([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [apiKey, selectedYear]);

  // 获取月度账单数据
  const fetchMonthlyData = async (monthParam?: string) => {
    try {
      setLoading(true);
      setError(null);
      const month = monthParam || selectedMonth;
      console.log('获取月度账单数据, 月份:', month);

      if (!month) {
        throw new Error('月份参数不能为空');
      }

      const params: Record<string, any> = { month };

      if (apiKey) {
        params.api_key = apiKey;
      }

      const response = await clientFetch('/y/v1/invoices/month_cost', {
        method: 'GET',
        param: params,
      });
      console.log('月度账单数据-----------', response.data?.by_time_results);

      const monthData = response.data?.by_time_results || [];
      setMonthlyBillList(monthData);
      setTotalCount(monthData?.length || 0);
    } catch (err) {
      console.error('获取月度账单数据失败:', err);
      setError(err instanceof Error ? err : new Error('获取数据失败'));
      setMonthlyBillList([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  // 获取日度账单数据
  const fetchDailyData = async (dayParam?: string) => {
    try {
      setLoading(true);
      setError(null);
      const date = dayParam || selectedDay;
      console.log('获取日度账单数据, 日期:', date);

      if (!date) {
        throw new Error('日期参数不能为空');
      }
      const params: Record<string, any> = { date };
      if (apiKey) {
        params.apiKey = apiKey;
      }
      const response = await clientFetch('/y/v1/invoices/day_cost', {
        method: 'GET',
        param: params,
      });
      console.log('日度账单数据:', response.data?.by_time_results);
      const dayData = response.data?.by_time_results || [];

      setDailyBillList(dayData);
      setTotalCount(dayData?.length || 0);
    } catch (err) {
      console.error('获取日度账单数据失败:', err);
      setError(err instanceof Error ? err : new Error('获取数据失败'));
      setDailyBillList([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  // 根据当前视图级别获取数据
  const fetchData = () => {
    switch (currentBillLevel) {
      case 'yearly':
        fetchYearlyData();
        break;
      case 'monthly':
        fetchMonthlyData();
        break;
      case 'daily':
        fetchDailyData();
        break;
      default:
        fetchYearlyData();
    }
  };

  // 处理标签切换
  const handleTabChange = (tab: 'yearly' | 'recent') => {
    setActiveTab(tab);
    setCurrentPage(1);
    if (tab === 'yearly') {
      setCurrentBillLevel('yearly');
      fetchYearlyData();
    } else {
      fetchRecentData();
    }
  };

  // 处理年份变更
  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const year = Number(e.target.value);
    setSelectedYear(year);
    setTimeout(() => {
      fetchYearlyData();
    }, 0);
  };

  // API Key搜索
  const handleApiKeySearch = () => {
    if (apiKey) {
      setCurrentPage(1);
      if (activeTab === 'yearly') {
        fetchData();
      } else {
        fetchRecentData();
      }
      setShowApiKeyInput(false);
    } else {
      console.error('请输入有效的API Key以查询账单数据');
      return;
    }
  };

  // 处理分页变更
  const handlePageChange = (page: number) => {
    console.log(`分页变化: ${currentPage} -> ${page}`);
    setCurrentPage(page);
    if (activeTab === 'yearly') {
      fetchData();
    } else {
      if (!Array.isArray(fullRecentBillList) || !fullRecentBillList) {
        console.error('fullRecentBillList不是数组或为空:', fullRecentBillList);
        setRecentBillList([]);
        return;
      }

      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      console.log(`前端分页: ${startIndex}-${endIndex}, 共 ${fullRecentBillList.length} 条数据`);
      const paginatedData = fullRecentBillList.slice(startIndex, endIndex);
      setRecentBillList(paginatedData);
    }
  };

  // 导航到特定层级
  const navigateToLevel = (level: 'yearly' | 'monthly' | 'daily') => {
    setCurrentBillLevel(level);
  };

  // 返回到年度视图
  const backToYearly = () => {
    setCurrentBillLevel('yearly');
    fetchYearlyData();
  };

  // 返回到月度视图
  const backToMonthly = () => {
    navigateToLevel('monthly');
    fetchMonthlyData();
  };

  // 下钻到月度视图
  const drillDownToMonthly = (monthData: string) => {
    console.log('点击的月份数据:', monthData);
    setSelectedMonth(monthData);
    setCurrentBillLevel('monthly');
    fetchMonthlyData(monthData);
  };

  // 下钻到日度视图
  const drillDownToDaily = (dayData: string) => {
    console.log('点击的日期数据:', dayData);
    setSelectedDay(dayData);
    setCurrentBillLevel('daily');
    fetchDailyData(dayData);
  };

  // 初始化时获取账单数据
  useEffect(() => {
    if (activeTab === 'yearly') {
      fetchYearlyData();
    } else {
      fetchRecentData();
    }
  }, [activeTab, fetchYearlyData, fetchRecentData]); // 添加依赖项

  // 计算总金额
  const calculateTotal = (item: any) => {
    return (item.charge_amount || 0) + (item.gift_amount || 0);
  };

  // 渲染面包屑导航
  const renderBreadcrumb = () => {
    return (
      <div className="flex items-center text-sm space-x-2">
        <span
          className="cursor-pointer hover:text-violet-500"
          onClick={() => {
            backToYearly();
          }}
        >
          {selectedYear}年账单
        </span>

        {(currentBillLevel === 'monthly' || currentBillLevel === 'daily') && (
          <>
            <span>/</span>
            <span
              className={`cursor-pointer ${currentBillLevel === 'daily' ? 'hover:text-violet-500' : 'text-gray-400'}`}
              onClick={() => {
                if (currentBillLevel === 'daily') {
                  backToMonthly();
                }
              }}
            >
              {selectedYear}年{selectedMonth}月
            </span>
          </>
        )}

        {currentBillLevel === 'daily' && (
          <>
            <span>/</span>
            <span className="text-gray-400">{selectedDay}日</span>
          </>
        )}
      </div>
    );
  };

  // 渲染表格行点击事件
  const handleRowClick = (item: any) => {
    console.log('点击行:', item, '当前层级:', currentBillLevel);
    if (currentBillLevel === 'yearly') {
      drillDownToMonthly(item.time);
    } else if (currentBillLevel === 'monthly') {
      drillDownToDaily(item.time);
    }
  };

  return (
    <div
      className="w-full h-full bg-[#0a0e1c] p-6 max-h-[80vh] overflow-y-auto flex flex-col"
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      {/* 固定高度的头部区域 */}
      <div className="flex-none">
        <div className="flex items-center h-10">
          <h2 className="text-1xl font-semibold">消费账单</h2>
        </div>

        <div className="flex h-12 items-center">
          <div className="bg-[#1c2537] w-fit rounded-md">
            <button
              className={`px-4 py-2 text-sm rounded-md ${activeTab === 'yearly' ? 'bg-[#334155] text-white' : 'text-gray-400'}`}
              onClick={() => handleTabChange('yearly')}
            >
              年度账单
            </button>
            <button
              className={`px-4 py-2 text-sm rounded-md ${activeTab === 'recent' ? 'bg-[#334155] text-white' : 'text-gray-400'}`}
              onClick={() => handleTabChange('recent')}
            >
              最近消费
            </button>
          </div>
        </div>

        {activeTab === 'yearly' && (
          <div className="h-16 flex items-center">
            {/* 面包屑导航 */}
            <div className="flex justify-between items-center w-full">
              {renderBreadcrumb()}

              {/* 右侧工具栏 */}
              <div className="flex items-center space-x-3">
                {currentBillLevel === 'yearly' && (
                  <select
                    className="bg-[#1c2537] border border-[#2a3349] rounded px-2 py-1 text-sm"
                    value={selectedYear}
                    onChange={handleYearChange}
                  >
                    {yearOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  className="flex items-center space-x-1 bg-black text-white px-3 py-1 rounded text-sm"
                  onClick={() => setShowApiKeyInput(!showApiKeyInput)}
                >
                  <svg
                    width="16"
                    height="14"
                    viewBox="0 0 16 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M14.6666 1H1.33325L6.66658 7.30667V11.6667L9.33325 13V7.30667L14.6666 1Z"
                      stroke="#F9FAFB"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>选择API Key</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'recent' && (
          <div className="h-16 flex items-center">
            <h3 className="text-sm font-medium">最近30分钟的费用明细</h3>
          </div>
        )}

        {showApiKeyInput && (
          <div className="bg-[#1c2537] p-3 rounded-md mb-4 flex items-center h-14">
            <input
              type="text"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="输入 API Key"
              className="flex-1 bg-[#0a0e1c] border border-[#2a3349] rounded px-3 py-1 text-sm mr-2"
            />
            <button className="bg-[#334155] px-3 py-1 rounded text-sm" onClick={handleApiKeySearch}>
              搜索
            </button>
          </div>
        )}
      </div>

      {/* 年度账单表格 */}
      {activeTab === 'yearly' && (
        <div className="flex-grow overflow-y-auto min-h-[300px] mt-4">
          <div className="overflow-hidden rounded-md border border-[#1c2537]">
            <Table>
              <TableHeader className="bg-[#1c2537]">
                <TableRow className="border-b border-[#2a3349]">
                  <TableHead className="text-gray-400 w-[25%]">
                    {currentBillLevel === 'yearly'
                      ? '月份'
                      : currentBillLevel === 'monthly'
                        ? '日期'
                        : '时间'}
                  </TableHead>
                  <TableHead className="text-gray-400 w-[25%]">消费总额</TableHead>
                  <TableHead className="text-gray-400 w-[25%]">金币抵扣</TableHead>
                  <TableHead className="text-gray-400 w-[25%]">银币抵扣</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10">
                      <div className="flex items-center justify-center">
                        <svg
                          className="animate-spin h-5 w-5 text-violet-500 mr-2"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-red-500">
                      {error.message || '加载数据出错，请重试'}
                    </TableCell>
                  </TableRow>
                ) : currentBillLevel === 'yearly' &&
                  Array.isArray(yearlyBillList) &&
                  yearlyBillList.length > 0 ? (
                  yearlyBillList.map(item => (
                    <TableRow
                      key={item.time}
                      className="border-b border-[#1c2537] hover:bg-[#131d31] cursor-pointer"
                      onClick={() => {
                        console.log('点击年度行:', item);
                        setSelectedMonth(item.time);
                        handleRowClick(item);
                      }}
                    >
                      <TableCell className="py-5" title={item.time}>
                        {item.time}
                      </TableCell>
                      <TableCell className="py-5">
                        <div className="flex items-center">
                          <div className="w-4 h-4 mr-2">
                            <img
                              src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/p3tqfe1o62WUCbFjcOWUk9n2dlCXyCB6.webp"
                              alt="Coin"
                              className="w-full h-full"
                            />
                          </div>
                          <span title={calculateTotal(item).toString()}>
                            {formatCoinAmount(calculateTotal(item))}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-5" title={item.charge_amount.toString()}>
                        {formatCoinAmount(item.charge_amount)}
                      </TableCell>
                      <TableCell className="py-5 relative" title={item.gift_amount.toString()}>
                        <div className="flex items-center justify-between">
                          <span>{formatCoinAmount(item.gift_amount)}</span>
                          <svg
                            className="w-4 h-4 text-gray-400 ml-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M9 5l7 7-7 7"
                            ></path>
                          </svg>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : currentBillLevel === 'monthly' &&
                  Array.isArray(monthlyBillList) &&
                  monthlyBillList.length > 0 ? (
                  monthlyBillList.map(item => (
                    <TableRow
                      key={item.time}
                      className="border-b border-[#1c2537] hover:bg-[#131d31] cursor-pointer"
                      onClick={() => {
                        console.log('点击月度行:', item);
                        handleRowClick(item);
                      }}
                    >
                      <TableCell className="py-5" title={item.time}>
                        {item.time}
                      </TableCell>
                      <TableCell className="py-5">
                        <div className="flex items-center">
                          <div className="w-4 h-4 mr-2">
                            <img
                              src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/p3tqfe1o62WUCbFjcOWUk9n2dlCXyCB6.webp"
                              alt="Coin"
                              className="w-full h-full"
                            />
                          </div>
                          <span title={calculateTotal(item).toString()}>
                            {formatCoinAmount(calculateTotal(item))}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-5" title={item.charge_amount.toString()}>
                        {formatCoinAmount(item.charge_amount)}
                      </TableCell>
                      <TableCell className="py-5 relative" title={item.gift_amount.toString()}>
                        <div className="flex items-center justify-between">
                          <span>{formatCoinAmount(item.gift_amount)}</span>
                          <svg
                            className="w-4 h-4 text-gray-400 ml-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M9 5l7 7-7 7"
                            ></path>
                          </svg>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : currentBillLevel === 'daily' &&
                  Array.isArray(dailyBillList) &&
                  dailyBillList.length > 0 ? (
                  dailyBillList.map(item => (
                    <TableRow
                      key={item.time}
                      className="border-b border-[#1c2537] hover:bg-[#131d31]"
                    >
                      <TableCell className="py-5" title={item.time}>
                        {item.time}
                      </TableCell>
                      <TableCell className="py-5">
                        <div className="flex items-center">
                          <div className="w-4 h-4 mr-2">
                            <img
                              src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/p3tqfe1o62WUCbFjcOWUk9n2dlCXyCB6.webp"
                              alt="Coin"
                              className="w-full h-full"
                            />
                          </div>
                          <span title={calculateTotal(item).toString()}>
                            {formatCoinAmount(calculateTotal(item))}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-5" title={item.charge_amount.toString()}>
                        {formatCoinAmount(item.charge_amount)}
                      </TableCell>
                      <TableCell className="py-5" title={item.gift_amount.toString()}>
                        {formatCoinAmount(item.gift_amount)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-gray-500">
                      暂无消费记录
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* 最近消费视图 */}
      {activeTab === 'recent' && (
        <>
          <div className="overflow-hidden rounded-md border border-[#1c2537]">
            <Table>
              <TableHeader className="bg-[#1c2537]">
                <TableRow className="border-b border-[#2a3349]">
                  <TableHead className="text-gray-400 w-[40%]">Prompt ID</TableHead>
                  <TableHead className="text-gray-400 w-[20%]">消费总额</TableHead>
                  <TableHead className="text-gray-400 w-[20%]">金币抵扣</TableHead>
                  <TableHead className="text-gray-400 w-[20%]">银币抵扣</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10">
                      <div className="flex items-center justify-center">
                        <svg
                          className="animate-spin h-5 w-5 text-violet-500 mr-2"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-red-500">
                      {error.message || '加载数据出错，请重试'}
                    </TableCell>
                  </TableRow>
                ) : Array.isArray(recentBillList) && recentBillList.length > 0 ? (
                  recentBillList.map(item => (
                    <TableRow
                      key={item.prompt_id}
                      className="border-b border-[#1c2537] hover:bg-[#131d31]"
                    >
                      <TableCell className="py-5">{item.prompt_id}</TableCell>
                      <TableCell className="py-5">
                        <div className="flex items-center">
                          <div className="w-4 h-4 mr-2">
                            <img
                              src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/p3tqfe1o62WUCbFjcOWUk9n2dlCXyCB6.webp"
                              alt="Coin"
                              className="w-full h-full"
                            />
                          </div>
                          <span title={calculateTotal(item).toString()}>
                            {formatCoinAmount(calculateTotal(item))}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="py-5" title={item.charge_amount.toString()}>
                        {formatCoinAmount(item.charge_amount)}
                      </TableCell>
                      <TableCell className="py-5" title={item.gift_amount.toString()}>
                        {formatCoinAmount(item.gift_amount)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-10 text-gray-500">
                      暂无消费记录
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {/* 分页 */}
      {activeTab === 'recent' && pageCount > 1 && (
        <div className="flex justify-center mt-6">
          <div className="flex space-x-2">
            {Array.from({ length: pageCount }).map((_, i) => (
              <button
                key={i}
                onClick={() => handlePageChange(i + 1)}
                className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${
                  currentPage === i + 1
                    ? 'bg-violet-600 text-white'
                    : 'bg-[#1c2537] hover:bg-[#2a3349]'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BillHistoryModal;
