'use client';
import React, { useState } from 'react';
import { Dialog } from "@/components/ui/dialog";

interface WalletModalProps {
    onBack: () => void;
}

// 模拟数据
const mockCoinsData = {
    total: 2,
    list: [
        { id: 1, amount: "1w", coin_type: 2, expired_at: '2026-03-31' },
        { id: 2, amount: "4804", coin_type: 1, expired_at: '2025-04-20' }
    ]
};

// 过期时间选项
const expireDaysOptions = [
    { label: '1天内', value: '1' },
    { label: '7天内', value: '7' },
    { label: '15天内', value: '15' },
    { label: '30天内', value: '30' },
    { label: '1年内', value: '365' }
];

const WalletModal: React.FC<WalletModalProps> = ({ onBack }) => {
    // 状态
    const [activeTab, setActiveTab] = useState<'all' | '1' | '2'>('all');
    const [expireDays, setExpireDays] = useState<string>('365');
    const [currentPage, setCurrentPage] = useState<number>(1);

    // 模拟筛选后的数据
    const getFilteredData = () => {
        return mockCoinsData.list.filter(item => {
            if (activeTab !== 'all' && item.coin_type.toString() !== activeTab) {
                return false;
            }
            return true;
        });
    };

    // 每行是否即将过期（小于一天）
    const isExpiringSoon = (expiredAt: string) => {
        const expireDate = new Date(expiredAt).getTime();
        const now = Date.now();
        const daysLeft = Math.ceil((expireDate - now) / (1000 * 60 * 60 * 24));
        return daysLeft <= 1;
    };

    // 计算币种总额
    const calculateTotalByType = (type: number) => {
        const items = mockCoinsData.list.filter(item => item.coin_type === type);
        return items.length > 0 ? items[0].amount : "0";
    };

    return (
        <div className="w-full">
            {/* 头部区域 */}
            <div className="flex items-center pb-2 px-4 pt-4">
                <div className="flex items-center">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-violet-600 mr-2">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <rect x="2" y="5" width="20" height="14" rx="2" />
                            <path d="M16 14h.01" />
                            <path d="M2 10h20" />
                        </svg>
                    </div>
                    <h2 className="text-lg font-semibold">我的 BZ 币</h2>
                </div>
            </div>

            <p className="text-xs text-gray-400 mb-4 mt-2 px-4">查看您即将过期的BZ币列表，并进行筛选查看。</p>

            {/* 余额显示区 */}
            <div className="flex gap-3 mb-4 px-4">
                <div className="flex-1 bg-[#0e172a] p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-4 h-4 rounded-full bg-yellow-500 flex items-center justify-center">
                            <img
                                src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/AdLFMb6DyYnpsJArdSpbPz8P7SzMFw3u.webp"
                                alt=""
                                className="w-3 h-3"
                            />
                        </div>
                        <span className="text-xs">即将过期的金币总额</span>
                    </div>
                    <p className="text-yellow-400 text-2xl font-bold">{calculateTotalByType(2)}</p>
                </div>

                <div className="flex-1 bg-[#0e172a] p-3 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-4 h-4 rounded-full bg-gray-400 flex items-center justify-center">
                            <img
                                src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/web/FLrDPYmbuUnXSygQF1iePicnQwbPSWXD.webp"
                                alt=""
                                className="w-3 h-3"
                            />
                        </div>
                        <span className="text-xs">即将过期的银币总额</span>
                    </div>
                    <p className="text-gray-300 text-2xl font-bold">{calculateTotalByType(1)}</p>
                </div>
            </div>

            {/* 筛选区域 */}
            <div className="flex justify-between items-center mb-3 px-4">
                <div className="inline-flex rounded overflow-hidden bg-[#1e293b]">
                    <button
                        className={`px-4 py-2 text-xs transition-colors ${activeTab === 'all' ? 'bg-[#334155]' : 'hover:bg-[#1e2a3d]'}`}
                        onClick={() => setActiveTab('all')}
                    >
                        全部
                    </button>
                    <button
                        className={`px-3 py-2 text-xs flex items-center gap-1 transition-colors ${activeTab === '1' ? 'bg-[#334155]' : 'hover:bg-[#1e2a3d]'}`}
                        onClick={() => setActiveTab('1')}
                    >
                        银币
                        <div className="w-4 h-4 rounded-full bg-gray-400 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-white"></div>
                        </div>
                    </button>
                    <button
                        className={`px-3 py-2 text-xs flex items-center gap-1 transition-colors ${activeTab === '2' ? 'bg-[#334155]' : 'hover:bg-[#1e2a3d]'}`}
                        onClick={() => setActiveTab('2')}
                    >
                        金币
                        <div className="w-4 h-4 rounded-full bg-yellow-500 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-yellow-300"></div>
                        </div>
                    </button>
                </div>

                <div className="flex items-center">
                    <span className="mr-1 text-xs text-gray-400">过期时间:</span>
                    <div className="relative">
                        <select
                            className="appearance-none bg-[#1e293b] border border-[#334155] rounded-md pl-3 pr-8 py-1 text-xs focus:outline-none min-w-[80px]"
                            value={expireDays}
                            onChange={(e) => setExpireDays(e.target.value)}
                        >
                            <option value="365">1年内</option>
                            {expireDaysOptions.filter(o => o.value !== '365').map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                            <svg
                                className="w-4 h-4 text-gray-400"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* 表格标题 */}
            <div className="grid grid-cols-2 bg-[#1e293b] text-gray-400 text-xs px-6 py-2 mx-4 rounded-t-md">
                <div>数额</div>
                <div>过期时间</div>
            </div>

            {/* 表格内容 */}
            <div className="min-h-[200px] overflow-hidden px-4 pb-4">
                {getFilteredData().map((item) => (
                    <div
                        key={item.id}
                        className={`grid grid-cols-2 px-6 py-3 border-b border-[#1e293b] ${isExpiringSoon(item.expired_at) ? 'text-red-400' : ''}`}
                    >
                        <div className="flex items-center">
                            <span className="mr-2 text-sm">{item.amount}</span>
                            {item.coin_type === 1 ? (
                                <div className="w-4 h-4 rounded-full bg-gray-400 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-white"></div>
                                </div>
                            ) : (
                                <div className="w-4 h-4 rounded-full bg-yellow-500 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-yellow-300"></div>
                                </div>
                            )}
                        </div>
                        <div className="text-sm">{item.expired_at}</div>
                    </div>
                ))}

                {getFilteredData().length === 0 && (
                    <div className="flex items-center justify-center h-[150px] text-gray-500 text-sm">
                        暂无数据
                    </div>
                )}
            </div>
        </div>
    );
};

export default WalletModal; 