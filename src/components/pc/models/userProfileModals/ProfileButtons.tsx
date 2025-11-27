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
  | 'couponCenter'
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
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#1e293b] hover:bg-slate-800 transition-colors"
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

        {/* 订单明细 */}
        <button
          onClick={() => onButtonClick('topupHistory')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#1e293b] hover:bg-slate-800 transition-colors"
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
          <span className="text-xs">订单明细</span>
        </button>

        {/* 消费账单 */}
        <button
          onClick={() => onButtonClick('billHistory')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#1e293b] hover:bg-slate-800 transition-colors"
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
        {/* 我的优惠券 */}
        <button
          onClick={() => onButtonClick('couponCenter')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#1e293b] hover:bg-slate-800 transition-colors"
        >
          <svg
            className="w-3.5 h-3.5 mr-1"
            viewBox="0 0 1024 1024"
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
          >
            <path d="M195.281067 301.674667l420.5312-0.298667-367.428267-89.902933a33.480533 33.480533 0 0 0-39.466667 25.898666l-13.636266 64.302934z m-49.4336 10.282666a25.4848 25.4848 0 0 1-1.723734-15.872l14.698667-69.316266a84.667733 84.667733 0 0 1 100.5824-65.297067l0.7296 0.1664L830.613333 301.226667l10.299734-0.008534a84.612267 84.612267 0 0 1 85.248 85.0688l-0.055467 70.826667a25.6 25.6 0 0 1-17.053867 24.1152c-49.8304 17.646933-83.170133 64.776533-83.208533 117.610667a124.381867 124.381867 0 0 0 82.986667 117.4272 25.6 25.6 0 0 1 14.378666 12.6976l0.708267 1.416533a25.6 25.6 0 0 1 2.696533 11.460267l-0.0512 70.805333a84.778667 84.778667 0 0 1-84.804266 84.782933l-655.287467-0.597333a84.612267 84.612267 0 0 1-85.248-85.0688l0.055467-70.826667a25.6 25.6 0 0 1 17.053866-24.1152c49.8304-17.646933 83.170133 64.776533 83.208534-117.610666a124.381867 124.381867 0 0 0-82.986667-117.4272 25.6 25.6 0 0 1-17.0752-24.157867l0.046933-70.656a84.778667 84.778667 0 0 1 44.322134-75.008z m628.795733 286.848c0.046933-68.309333 39.560533-129.8432 100.2752-158.784l0.042667-53.943466a33.412267 33.412267 0 0 0-9.783467-23.880534 33.518933 33.518933 0 0 0-24.055467-9.7792l-654.613333 0.4608a33.578667 33.578667 0 0 0-23.940267 9.8432 33.685333 33.685333 0 0 0-9.8432 24.1152l-0.0384 53.725867a175.6032 175.6032 0 0 1 100.053334 158.6816c-0.046933 68.309333-39.560533 129.8432-100.2752 158.784l-0.042667 53.943467a33.412267 33.412267 0 0 0 9.783467 23.880533c6.3232 6.3232 14.9248 9.847467 24.098133 9.7792l655.479467 0.597333a33.578667 33.578667 0 0 0 33.578666-33.6l0.042667-54.8096a175.598933 175.598933 0 0 1-100.7616-159.018666z m-416.725333-108.330666h320.964266a25.796267 25.796267 0 1 1 0 51.584H357.917867a25.796267 25.796267 0 0 1 0-51.584z m0 166.4h320.964266a25.796267 25.796267 0 1 1 0 51.584H357.917867a25.796267 25.796267 0 1 1 0-51.584z" />
          </svg>
          <span className="text-xs inline-block min-w-[4em] text-center">优惠券</span>
        </button>

        {/* API密钥 */}
        <button
          onClick={() => onButtonClick('apiKey')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#1e293b] hover:bg-slate-800 transition-colors"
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
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#1e293b] hover:bg-slate-800 transition-colors"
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
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#1e293b] hover:bg-slate-800 transition-colors"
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
        {/* 退出登录 */}
        <button
          onClick={() => onButtonClick('logout')}
          className="flex items-center justify-center h-[38px] rounded-lg bg-[#6e29f6] hover:bg-[#5b21b6] transition-colors"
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
    </div>
  );
};

export default ProfileButtons;
