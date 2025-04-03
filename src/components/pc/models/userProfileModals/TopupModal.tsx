'use client';

import Image from 'next/image';
import bzb from '@/assets/images/bzb.png';
import { useState } from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface TopupModalProps {
  onBack: () => void;
  onSuccess?: () => void;
}

const TopupModal: React.FC<TopupModalProps> = ({ onBack }) => {
  const mockList = [
    {bz: 1000, money: 10},
    {bz: 5000, money: 50},
    {bz: 10000, money: 100},
    {bz: 50000, money: 500},
  
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [checked, setChecked] = useState(false);
  const [amount, setAmount] = useState(mockList[0].money);

  const handleAmount = (index: number) => {
    setActiveIndex(index);
    setAmount(mockList[index].money);
  };

  return (
    <div className="flex flex-col">
      {/* 标题栏 */}
      <div className="flex items-center p-4 border-b border-slate-800">
        <button 
          onClick={onBack}
          className="flex items-center justify-center w-8 h-8 mr-2 rounded-full bg-transparent hover:bg-slate-800"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <h2 className="text-xl font-bold">BZ币充值</h2>
      </div>

      {/* 主体内容 */}
      <div className="p-6 overflow-y-auto">
        <ul className="grid grid-cols-4 gap-3">
          {
            mockList.map((item, index) => (
              <li key={index} className="box-border">
                <div 
                  className={`w-full bg-violet-700/10 cursor-pointer border border-solid border-[#6D28D980] rounded-lg hover:border-[#7C3AED] hover:shadow-[0_0_20px_0_#7C3AED] ${
                    activeIndex === index ? 'border-[#7C3AED] shadow-[0_0_20px_0_#7C3AED]' : ''
                  }`} 
                  onClick={() => handleAmount(index)}
                >
                  <div className={`border-2 transition-all duration-300 border-solid border-violet-700/10 rounded-md ${
                    activeIndex === index ? 'border-[#7C3AED]' : ''
                  } hover:border-[#7C3AED]`}>
                    <p className="flex justify-center justify-items-center items-center gap-2 text-[32px] mt-1">
                      <Image src={bzb} width={24} height={24} alt="coin" />
                      <span>
                        {item.bz}
                        <span className="text-xs ml-1">币</span>
                      </span>
                    </p>
                    <div className="h-[2px] w-[120px] bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto"></div>
                    <p className="text-[#d48806] text-[24px] text-center pb-1">￥{item.money}</p>
                  </div>
                </div>
              </li>
            ))
          }
        </ul>
        
        <div className='mt-6 flex justify-between text-sm'>
          <div className='flex items-center gap-2'>
            <Checkbox id="terms" checked={checked} onCheckedChange={(value) => setChecked(value as boolean)} />
            <Label htmlFor="terms">确认支付即代表同意本平台</Label>
            <span className='text-slate-400 cursor-pointer hover:text-slate-300'>「充值协议」</span>
          </div>
          <span className='text-xs text-slate-400'>注：金币有效期为 1 年</span>
        </div>
        
        <div className='flex justify-end mt-6 py-4 bg-violet-700/10 px-6 rounded-[40px]'>
          <div className='flex items-center gap-2'>
            <span className='text-xs'>实付款</span>
            <span className='text-[#d48806] text-[32px]'>¥ {amount}</span>
            <Button 
              className='rounded-[20px] bg-violet-700 text-white px-8 hover:bg-violet-700/85'
              disabled={!checked}
            >
              支付
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopupModal; 