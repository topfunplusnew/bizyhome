'use client';
import React, { useState } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';

interface TopupHistoryModalProps {
  onBack: () => void;
}

// 模拟数据
const mockPayList = {
  total: 5,
  list: [
    { 
      order_no: '202503311819293324923', 
      product_name: '5000 BZ币', 
      created_at: '2025-03-31 18:19:29', 
      amount: 5, 
      platform: 'wechat',
      status: 'success'
    },
    { 
      order_no: '202503311800017633912', 
      product_name: '5000 BZ币', 
      created_at: '2025-03-31 18:00:01', 
      amount: 5, 
      platform: 'wechat',
      status: 'not_pay'
    }
  ]
};

// 订单状态选项
const orderOptions = [
  { value: '', label: '选择订单', color: '' },
  { value: 'success', label: '支付成功', color: '#16A34A' },
  { value: 'not_pay', label: '未支付', color: '#F59E0B' },
  { value: 'refund', label: '退款中', color: '#3B82F6' },
  { value: 'refund_processing', label: '退款处理中', color: '#F59E0B' },
  { value: 'refund_success', label: '退款成功', color: '#16A34A' },
  { value: 'refund_closed', label: '退款关闭', color: '#16A34A' },
  { value: 'refund_abnormal', label: '退款异常', color: '#EF4444' }
];

const TopupHistoryModal: React.FC<TopupHistoryModalProps> = ({ onBack }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const pageSize = 10;

  // 计算总页数
  const pageCount = Math.ceil(mockPayList.total / pageSize);

  // 处理筛选状态变更
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
    // 这里可以调用获取数据的接口
    // getPayPage()
  };

  // 处理分页变更
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // 这里可以调用获取数据的接口
    // getPayPage()
  };

  // 复制订单号
  const copyOrderNo = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('订单号已复制');
  };

  // 获取状态标签和颜色
  const getStatusInfo = (status: string) => {
    const statusOption = orderOptions.find(option => option.value === status);
    return {
      label: statusOption?.label || '未知状态',
      color: statusOption?.color || '#94A3B8'
    };
  };

  // 获取筛选后的数据
  const getFilteredData = () => {
    return mockPayList.list.filter(item => {
      // 如果没有选择状态筛选，则显示所有数据
      if (!statusFilter) return true;
      // 筛选匹配状态的数据
      return item.status === statusFilter;
    });
  };

  // 支付操作
  const handlePay = (orderNo: string) => {
    alert(`支付订单: ${orderNo}`);
    // 在这里处理支付逻辑
  };

  // 取消订单操作
  const handleCancel = (orderNo: string) => {
    if (window.confirm('确定要取消订单吗？')) {
      alert(`取消订单: ${orderNo}`);
      // 在这里处理取消订单逻辑
    }
  };

  return (
    <div className="w-full h-full bg-[#0a0e1c] p-6">
      {/* 标题 */}
      <div className="flex items-center pb-3">
        <h2 className="text-1xl font-semibold">充值记录</h2>
      </div>
      
      {/* 筛选条件 */}
      <div className="flex items-center mb-6">
        <span className="text-sm mr-6">订单状态</span>
        <div className="relative w-[180px]">
          <select
            className="w-full appearance-none bg-[#1c2537] border border-[#2a3349] rounded pl-4 pr-10 py-2 text-sm focus:outline-none"
            value={statusFilter}
            onChange={handleStatusChange}
          >
            {orderOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
            <svg
              className="w-5 h-5 text-gray-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
      </div>
      
      {/* 表格区域 */}
      <div className="overflow-hidden rounded-md border border-[#1c2537]">
        <Table>
          <TableHeader className="bg-[#1c2537]">
            <TableRow className="border-b border-[#2a3349]">
              <TableHead className="text-gray-400 w-[20%]">订单编号</TableHead>
              <TableHead className="text-gray-400 w-[18%]">商品名称</TableHead>
              <TableHead className="text-gray-400 w-[20%]">交易时间</TableHead>
              <TableHead className="text-gray-400 w-[14%]">交易金额</TableHead>
              <TableHead className="text-gray-400 w-[14%]">订单状态</TableHead>
              <TableHead className="text-gray-400 w-[14%]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {getFilteredData().length > 0 ? (
              getFilteredData().map((item) => {
                const statusInfo = getStatusInfo(item.status);
                return (
                  <TableRow 
                    key={item.order_no} 
                    className="border-b border-[#1c2537] hover:bg-[#131d31]"
                  >
                    <TableCell className="py-5">
                      <div className="flex items-center">
                        <div className="truncate max-w-[180px] mr-1" title={item.order_no}>
                          {item.order_no}
                        </div>
                        <button 
                          onClick={() => copyOrderNo(item.order_no)}
                          className="flex-shrink-0"
                          title="复制订单号"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <rect x="5" y="1" width="10" height="10" rx="1" stroke="#94a3b8" strokeWidth="1.5"/>
                            <path d="M3 5H2C1.44772 5 1 5.44772 1 6V14C1 14.5523 1.44772 15 2 15H10C10.5523 15 11 14.5523 11 14V13" stroke="#94a3b8" strokeWidth="1.5"/>
                          </svg>
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="py-5">{item.product_name}</TableCell>
                    <TableCell className="py-5">{item.created_at}</TableCell>
                    <TableCell className="py-5">
                      <div className="flex whitespace-nowrap">
                        {item.amount} BZ币
                      </div>
                    </TableCell>
                    <TableCell className="py-5">
                      <div className="flex items-center">
                        <div 
                          className="w-4 h-4 rounded-full mr-2 flex-shrink-0" 
                          style={{ backgroundColor: statusInfo.color }}
                        ></div>
                        <span style={{ color: statusInfo.color }}>{statusInfo.label}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-5">
                      {item.status === 'not_pay' && (
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handlePay(item.order_no)} 
                            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                          >
                            支付
                          </button>
                          <button 
                            onClick={() => handleCancel(item.order_no)} 
                            className="px-3 py-1 bg-slate-600 text-white text-xs rounded hover:bg-slate-700 transition-colors"
                          >
                            取消
                          </button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-gray-500">
                  暂无充值记录
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* 分页 */}
      {pageCount > 1 && (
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

export default TopupHistoryModal; 