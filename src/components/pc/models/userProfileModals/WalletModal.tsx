'use client';
import React, { useState, useEffect } from 'react';
import { Dialog } from "@/components/ui/dialog";
import clientHttpApi from '@/lib/clientHttpApi';
import { toast } from '@/hooks/use-toast';

interface WalletModalProps {
    onBack: () => void;
}

// BZ币数据类型定义
interface CoinItem {
    id: number;
    amount: string;
    coin_type: 1 | 2;  // 1: 银币, 2: 金币
    expired_at: string;
}

interface CoinsData {
    total: number;
    list: CoinItem[];
}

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
    const [loading, setLoading] = useState<boolean>(true);
    const [coinsData, setCoinsData] = useState<CoinsData>({ total: 0, list: [] });
    const [pageSize] = useState<number>(10);
    const [error, setError] = useState<string | null>(null);

    // 加载BZ币数据
    const loadCoinsData = async () => {
        setLoading(true);
        setError(null);
        try {
            const params: Record<string, string> = {
                days: expireDays,
                page: currentPage.toString(),
                page_size: pageSize.toString()
            };
            
            // 只有当不是"全部"选项时，才添加币种类型
            if (activeTab !== 'all') {
                params.coin_type = activeTab;
            }
            
            const response = await clientHttpApi.get('/api/user/coins', params);
            if (response.success && response.data) {
                setCoinsData(response.data.data);
            } else {
                setError('获取BZ币数据失败');
                toast({
                    title: "加载失败",
                    description: "无法获取BZ币数据，请稍后再试。",
                    variant: "destructive",
                });
            }
        } catch (error) {
            console.error('获取BZ币数据错误:', error);
            setError('获取BZ币数据时发生错误');
            toast({
                title: "加载失败",
                description: "无法获取BZ币数据，请稍后再试。",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    // 当筛选条件或页数变化时重新加载数据
    useEffect(() => {
        loadCoinsData();
    }, [activeTab, expireDays, currentPage]);

    // 每行是否即将过期（小于一天）
    const isExpiringSoon = (expiredAt: string) => {
        const expireDate = new Date(expiredAt).getTime();
        const now = Date.now();
        const daysLeft = Math.ceil((expireDate - now) / (1000 * 60 * 60 * 24));
        return daysLeft <= 1;
    };

    // 计算即将过期的币种总额
    const calculateExpiringAmount = (type: number) => {
        let total = 0;
        const items = coinsData.list.filter(item => item.coin_type === type);
        items.forEach(item => {
            total += parseFloat(item.amount);
        });
        return total.toString();
    };

    // 计算即将过期的金币总额
    const expiringGoldAmount = calculateExpiringAmount(2);
    
    // 计算即将过期的银币总额
    const expiringSilverAmount = calculateExpiringAmount(1);

    // 分页处理
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    // 计算总页数
    const totalPages = Math.ceil(coinsData.total / pageSize);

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
                    <p className="text-yellow-400 text-2xl font-bold">{expiringGoldAmount}</p>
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
                    <p className="text-gray-300 text-2xl font-bold">{expiringSilverAmount}</p>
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
                {loading ? (
                    <div className="flex items-center justify-center h-[150px]">
                        <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-violet-600"></div>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center h-[150px] text-red-400 text-sm">
                        {error}
                    </div>
                ) : coinsData.list.length === 0 ? (
                    <div className="flex items-center justify-center h-[150px] text-gray-500 text-sm">
                        暂无数据
                    </div>
                ) : (
                    <>
                        {coinsData.list.map((item) => (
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

                        {/* 分页组件 */}
                        {totalPages > 1 && (
                            <div className="flex justify-center items-center gap-2 mt-4">
                                <button
                                    className="w-6 h-6 rounded flex items-center justify-center text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={currentPage === 1}
                                    onClick={() => handlePageChange(currentPage - 1)}
                                >
                                    &lt;
                                </button>
                                <span className="text-xs">
                                    {currentPage} / {totalPages}
                                </span>
                                <button
                                    className="w-6 h-6 rounded flex items-center justify-center text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={currentPage === totalPages}
                                    onClick={() => handlePageChange(currentPage + 1)}
                                >
                                    &gt;
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default WalletModal; 