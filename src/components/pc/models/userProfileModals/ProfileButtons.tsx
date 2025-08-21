'use client';
import React from 'react';

// 定义模态框内容类型
export type ModalContentType =
  | 'userInfo'
  | 'wallet'
  | 'topupHistory'
  | 'billHistory'
  | 'apiKey'
  | 'topup'
  | 'thirdPartyAuth'
  | 'exclusiveInstance'
  | 'logout';

interface ProfileButtonsProps {
  onButtonClick: (type: ModalContentType) => void;
}

const ProfileButtons: React.FC<ProfileButtonsProps> = ({ onButtonClick }) => {
  return (
    <div className="mt-2 mx-3 mb-4">
      <div className="grid grid-cols-2 gap-2.5 mb-2.5">
        {/* 我的钱包 */}
        <button
          onClick={() => onButtonClick('wallet')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#222] hover:bg-slate-800 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5 mr-1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <path d="M16 14h.01" />
            <path d="M2 10h20" />
          </svg>
          <span className="text-xs">我的钱包</span>
        </button>

        {/* 充值记录 */}
        <button
          onClick={() => onButtonClick('topupHistory')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#222] hover:bg-slate-800 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5 mr-1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 8v4l3 3" />
            <circle cx="12" cy="12" r="10" />
          </svg>
          <span className="text-xs">充值记录</span>
        </button>

        {/* 消费账单 */}
        <button
          onClick={() => onButtonClick('billHistory')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#222] hover:bg-slate-800 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5 mr-1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M16 13H8" />
            <path d="M16 17H8" />
            <path d="M10 9H8" />
          </svg>
          <span className="text-xs">消费账单</span>
        </button>

        {/* API密钥 */}
        <button
          onClick={() => onButtonClick('apiKey')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#222] hover:bg-slate-800 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5 mr-1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
          </svg>
          <span className="text-xs">API密钥</span>
        </button>

        {/* 三方账号 */}
        <button
          onClick={() => onButtonClick('thirdPartyAuth')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#222] hover:bg-slate-800 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5 mr-1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
          </svg>
          <span className="text-xs">三方账号</span>
        </button>

        {/* 专属实例 */}
        <button
          onClick={() => onButtonClick('exclusiveInstance')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#222] hover:bg-slate-800 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5 mr-1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <span className="text-xs">专属实例</span>
        </button>
      </div>
      {/* 退出登录*/}
      <button
        onClick={() => onButtonClick('logout')}
        className="w-full flex items-center justify-center h-[38px] rounded-lg bg-[#7d1a1a] hover:bg-[#5e0f0f] transition-colors border border-[#973030]"
      >
        <svg
          className="w-3.5 h-3.5 mr-1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        <span className="text-xs">退出登录</span>
      </button>
    </div>
  );
};

export default ProfileButtons;
