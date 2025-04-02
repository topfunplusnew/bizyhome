'use client';
import React, { useState, useEffect } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';

interface BillHistoryModalProps {
  onBack: () => void;
}

// 模拟数据 - 账单
const mockYearlyBillData = [
  { time: '1月', charge_amount: 30, gift_amount: 20 },
  { time: '2月', charge_amount: 45, gift_amount: 15 },
  { time: '3月', charge_amount: 28, gift_amount: 22 }
];

const mockMonthlyBillData = [
  { time: '1日', charge_amount: 10, gift_amount: 5 },
  { time: '2日', charge_amount: 8, gift_amount: 7 },
  { time: '3日', charge_amount: 12, gift_amount: 8 }
];

const mockDailyBillData = [
  { time: '17:00-17:59', charge_amount: 0, gift_amount: 23 },
  { time: '18:00-18:59', charge_amount: 5, gift_amount: 5 },
  { time: '19:00-19:59', charge_amount: 7, gift_amount: 3 }
];

// 模拟数据 - 最近消费
const mockRecentBillData = [
  { prompt_id: 'prompt_123456', charge_amount: 5, gift_amount: 0 },
  { prompt_id: 'prompt_789012', charge_amount: 0, gift_amount: 7 },
  { prompt_id: 'prompt_345678', charge_amount: 3, gift_amount: 2 }
];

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
  const [yearlyBillList, setYearlyBillList] = useState(mockYearlyBillData);
  const [monthlyBillList, setMonthlyBillList] = useState(mockMonthlyBillData);
  const [dailyBillList, setDailyBillList] = useState(mockDailyBillData);
  const [recentBillList, setRecentBillList] = useState(mockRecentBillData);
  const [loading, setLoading] = useState(false);
  
  // 总数据量和分页
  const pageSize = 10;
  const totalCount = 15; // 模拟数据总量
  const pageCount = Math.ceil(totalCount / pageSize);

  // 获取当前账单数据
  const getCurrentBillData = () => {
    switch (currentBillLevel) {
      case 'yearly':
        return yearlyBillList;
      case 'monthly':
        return monthlyBillList;
      case 'daily':
        return dailyBillList;
      default:
        return [];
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
    fetchData();
    setShowApiKeyInput(false);
  };

  // 处理分页变更
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (activeTab === 'yearly') {
      fetchData();
    } else {
      fetchRecentData();
    }
  };

  // 模拟获取账单数据
  const fetchData = () => {
    setLoading(true);
    // 这里应该是真实的API调用，我们现在使用模拟数据
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  // 模拟获取最近消费数据
  const fetchRecentData = () => {
    setLoading(true);
    // 这里应该是真实的API调用，我们现在使用模拟数据
    setTimeout(() => {
      setLoading(false);
    }, 500);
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

  useEffect(() => {
    fetchData();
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
                {getCurrentBillData().length > 0 ? (
                  getCurrentBillData().map((item) => (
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
                {recentBillList.length > 0 ? (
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