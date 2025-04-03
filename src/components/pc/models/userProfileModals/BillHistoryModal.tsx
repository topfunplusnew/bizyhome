'use client';
import React, { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import clientHttpApi from '@/lib/clientHttpApi';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';

// 类型定义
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
  value: currentYear - i
}));

const BillHistoryModal: React.FC<BillHistoryModalProps> = ({ onBack }) => {
  // 标签状态
  const [activeTab, setActiveTab] = useState<'yearly' | 'recent'>('yearly');
  
  // 账单层级状态
  const [currentBillLevel, setCurrentBillLevel] = useState<'yearly' | 'monthly' | 'daily'>('yearly');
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // 总数据量和分页
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 10;
  const pageCount = Math.ceil(totalCount / pageSize);
  
  // 获取最近消费数据
  const fetchRecentData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 使用httpClient，不需要手动处理token
      const params: Record<string, any> = {};
      if (apiKey) {
        params.api_key = apiKey;
      }
      
      // 使用httpClient，自动处理认证和错误
      const data = await clientHttpApi.get('/api/user/invoices/recent_cost', params);
      
      // 确保数据是数组
      const fullDataList = Array.isArray(data.data) ? data.data : [];
      console.log(fullDataList,'fullDataList');
      
      // 设置总数量
      setTotalCount(data.total);
      
      // 根据当前页码和每页数量计算要显示的数据
      const startIndex = (currentPage - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      
      // 确保使用数组方法
      const paginatedData = fullDataList.slice(startIndex, endIndex);        
      setRecentBillList(paginatedData);
      
      // 存储完整数据列表，用于分页
      setFullRecentBillList(fullDataList);
    } catch (error) {
      console.error('获取最近消费数据失败:', error);
      setError(error instanceof Error ? error.message : '获取最近消费数据失败');
      setRecentBillList([]);
      setFullRecentBillList([]);
    } finally {
      setLoading(false);
    }
  };
  
  // 获取年度账单数据
  const fetchYearlyData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 使用httpClient，自动处理认证和错误
      const params: Record<string, any> = {
        year: selectedYear.toString()
      };
      
      if (apiKey) {
        params.api_key = apiKey;
      }
      
      const data = await clientHttpApi.get('/api/user/invoices/year_cost', params);
      
      setYearlyBillList(data.data || []);
      setTotalCount(data.total || 0);
    } catch (error) {
      console.error('获取年度账单数据失败:', error);
      setError(error instanceof Error ? error.message : '获取年度账单数据失败');
      setYearlyBillList([]);
    } finally {
      setLoading(false);
    }
  };

  // 获取月度账单数据
  const fetchMonthlyData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 月份格式：YYYY-MM
      const month = `${selectedYear}-${selectedMonth.padStart(2, '0')}`;
      
      // 使用httpClient，自动处理认证和错误
      const params: Record<string, any> = { month };
      if (apiKey) {
        params.api_key = apiKey;
      }
      
      const data = await clientHttpApi.get('/api/user/invoices/month_cost', params);
      
      setMonthlyBillList(data.data || []);
      setTotalCount(data.total || 0);
    } catch (error) {
      console.error('获取月度账单数据失败:', error);
      setError(error instanceof Error ? error.message : '获取月度账单数据失败');
      setMonthlyBillList([]);
    } finally {
      setLoading(false);
    }
  };

  // 获取日度账单数据
  const fetchDailyData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 日期格式：YYYY-MM-DD
      const day = `${selectedYear}-${selectedMonth.padStart(2, '0')}-${selectedDay.padStart(2, '0')}`;
      
      // 使用httpClient，自动处理认证和错误
      const params: Record<string, any> = { day };
      if (apiKey) {
        params.api_key = apiKey;
      }
      
      const data = await clientHttpApi.get('/api/user/invoices/day_cost', params);
      
      setDailyBillList(data.data || []);
      setTotalCount(data.total || 0);
    } catch (error) {
      console.error('获取日度账单数据失败:', error);
      setError(error instanceof Error ? error.message : '获取日度账单数据失败');
      setDailyBillList([]);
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
      fetchData();
    } else {
      // 切换到最近消费记录，获取所有数据
      fetchRecentData();
    }
  };

  // 处理年份变更
  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedYear(Number(e.target.value));
    fetchData();
  };

  // 处理API Key搜索
  const handleApiKeySearch = () => {
    if (apiKey) {
      // 如果有API Key，将其作为查询参数重新获取数据
      setCurrentPage(1); // 重置到第一页
      if (activeTab === 'yearly') {
        fetchData();
      } else {
        fetchRecentData();
      }
      setShowApiKeyInput(false);
    } else {
      setError('请输入有效的API Key以查询账单数据');
      return; // 如果没有输入API Key，不继续请求
    }
  };

  // 处理分页变更
  const handlePageChange = (page: number) => {
    console.log(`分页变化: ${currentPage} -> ${page}`);
    setCurrentPage(page);
    if (activeTab === 'yearly') {
      fetchData();
    } else {
      // 确保fullRecentBillList是数组
      if (!Array.isArray(fullRecentBillList)) {
        console.error('fullRecentBillList不是数组:', fullRecentBillList);
        return;
      }
      
      // 对于最近消费记录，使用前端分页，不需要重新请求数据
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      console.log(`前端分页: ${startIndex}-${endIndex}, 共 ${fullRecentBillList.length} 条数据`);
      // 从完整数据中截取当前页的数据
      const paginatedData = fullRecentBillList.slice(startIndex, endIndex);
      setRecentBillList(paginatedData);
    }
  };

  // 导航到特定层级
  const navigateToLevel = (level: 'yearly' | 'monthly' | 'daily') => {
    setCurrentBillLevel(level);
    fetchData();
  };

  // 返回到年度视图
  const backToYearly = () => {
    navigateToLevel('yearly');
  };

  // 返回到月度视图
  const backToMonthly = () => {
    navigateToLevel('monthly');
  };

  // 下钻到月度视图
  const drillDownToMonthly = (month: string) => {
    setSelectedMonth(month);
    setCurrentBillLevel('monthly');
    fetchData();
  };

  // 下钻到日度视图
  const drillDownToDaily = (day: string) => {
    setSelectedDay(day);
    setCurrentBillLevel('daily');
    fetchData();
  };

  // 格式化金额显示
  const formatCoinAmount = (amount: number) => {
    return amount > 10000 ? `${(amount / 10000).toFixed(1)}w` : amount.toString();
  };

  // 初始化时检查是否有API Key
  useEffect(() => {
    // 初始加载时，如果没有API Key，显示提示信息
    if (!apiKey) {
      setError('请点击"选择API Key"按钮并输入您的API Key以获取账单数据');
      // 不自动加载数据
    } else {
      if (activeTab === 'yearly') {
        fetchData();
      } else {
        fetchRecentData();
      }
    }
  }, []);
  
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
          onClick={backToYearly}
        >
          年度账单
        </span>
        
        {(currentBillLevel === 'monthly' || currentBillLevel === 'daily') && (
          <>
            <span>/</span>
            <span 
              className={`cursor-pointer ${currentBillLevel === 'daily' ? 'hover:text-violet-500' : 'text-gray-400'}`}
              onClick={currentBillLevel === 'daily' ? backToMonthly : undefined}
            >
              {selectedMonth} 月度账单
            </span>
          </>
        )}
        
        {currentBillLevel === 'daily' && (
          <>
            <span>/</span>
            <span className="text-gray-400">
              {selectedDay} 日度账单
            </span>
          </>
        )}
      </div>
    );
  };
  
  // 渲染表格行点击事件
  const handleRowClick = (item: any) => {
    if (currentBillLevel === 'yearly') {
      drillDownToMonthly(item.time);
    } else if (currentBillLevel === 'monthly') {
      drillDownToDaily(item.time);
    }
  };

  return (
    <div className="w-full h-full bg-[#0a0e1c] p-6">
      {/* 标题 */}
      <div className="flex items-center pb-3">
        <h2 className="text-1xl font-semibold">消费账单</h2>
      </div>
      
      {/* 标签切换 */}
      <div className="flex mb-6 bg-[#1c2537] w-fit rounded-md">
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
      
      {/* 年度账单视图 */}
      {activeTab === 'yearly' && (
        <>
          <div className="flex justify-between items-center mb-4">
            {/* 面包屑导航 */}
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
          
          {/* API Key 输入框 */}
          {showApiKeyInput && (
            <div className="bg-[#1c2537] p-3 rounded-md mb-4 flex items-center">
              <input 
                type="text" 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="输入 API Key"
                className="flex-1 bg-[#0a0e1c] border border-[#2a3349] rounded px-3 py-1 text-sm mr-2"
              />
              <button 
                className="bg-[#334155] px-3 py-1 rounded text-sm"
                onClick={handleApiKeySearch}
              >
                搜索
              </button>
            </div>
          )}
          
          {/* 账单表格 */}
          <div className="overflow-hidden rounded-md border border-[#1c2537]">
            <Table>
              <TableHeader className="bg-[#1c2537]">
                <TableRow className="border-b border-[#2a3349]">
                  <TableHead className="text-gray-400 w-[25%]">账期</TableHead>
                  <TableHead className="text-gray-400 w-[25%]">消费总额</TableHead>
                  <TableHead className="text-gray-400 w-[25%]">金币抵扣</TableHead>
                  <TableHead className="text-gray-400 w-[25%]">银币抵扣</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.isArray(yearlyBillList) && yearlyBillList.length > 0 ? (
                  yearlyBillList.map((item) => (
                    <TableRow 
                      key={item.time} 
                      className="border-b border-[#1c2537] hover:bg-[#131d31] cursor-pointer"
                      onClick={() => handleRowClick(item)}
                    >
                      <TableCell className="py-5">{item.time}</TableCell>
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
      
      {/* 最近消费视图 */}
      {activeTab === 'recent' && (
        <>
          <div className="mb-4">
            <h3 className="text-sm font-medium">最近消费详情</h3>
          </div>
          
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
                {Array.isArray(recentBillList) && recentBillList.length > 0 ? (
                  recentBillList.map((item) => (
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