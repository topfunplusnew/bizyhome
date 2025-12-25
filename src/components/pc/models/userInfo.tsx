'use client';
import Cookies from 'js-cookie';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuthStore } from '@/store/authStore';
import { useUserStore } from '@/store/userStore';
import { useUiStore } from '@/store/uiStore';
import { eventManager } from '@/lib/eventManager';
import Image from 'next/image';
import headerVipLogo from '@/assets/images/coupon/headerVipLogo.svg';
import { vConfirm } from '@/components/vConfirm';

// 导入独立组件
import ProfileButtons, { ModalContentType } from './userProfileModals/ProfileButtons';
import WalletModal from './userProfileModals/WalletModal';
import TopupHistoryModal from './userProfileModals/TopupHistoryModal';
import BillHistoryModal from './userProfileModals/BillHistoryModal';
import ApiKeyModal from './userProfileModals/ApiKeyModal';
import UpdateInfoModal from './userProfileModals/UpdateInfoModal';
import ThirdPartyAuthModal from './userProfileModals/ThirdPartyAuthModal';
import ExclusiveInstanceModal from './userProfileModals/ExclusiveInstanceModal';

interface UserInfoDialogProps {
  triggerElement?: React.ReactNode;
}

const UserInfoDialog = ({ triggerElement }: UserInfoDialogProps) => {
  const router = useRouter();
  const { toast } = useToast();
  const { setAuthenticated } = useAuthStore();
  const {
    metadata: userMetadata,
    wallet: userWallet,
    isLoading: loading,
    fetchUserMetadata,
    fetchUserWallet,
  } = useUserStore();
  const { thirdPartyAuthDialogOpen, openThirdPartyAuthDialog, closeThirdPartyAuthDialog } =
    useUiStore();

  // 用户数据状态
  // const [dataLoaded, setDataLoaded] = useState(false);

  // 子模态框状态
  const [walletOpen, setWalletOpen] = useState(false);
  const [topupHistoryOpen, setTopupHistoryOpen] = useState(false);
  const [billHistoryOpen, setBillHistoryOpen] = useState(false);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);
  const [updateInfoOpen, setUpdateInfoOpen] = useState(false);
  const [exclusiveInstanceOpen, setExclusiveInstanceOpen] = useState(false);
  // 复制按钮防抖
  const [copyDisabled, setCopyDisabled] = useState(false);

  // 组件加载时预加载用户数据
  useEffect(() => {
    // 如果当前有认证token，则预加载用户数据
    const authToken = Cookies.get('auth_token');
    if (authToken) {
      // 立即加载数据
      loadUserData();
    }
  }, [fetchUserMetadata, fetchUserWallet]);

  // 监听余额不足事件：提示后 1.5 秒跳转到充值页面
  useEffect(() => {
    const handleBalanceNotEnough = () => {
      setTimeout(() => router.push('/pc/user/topup'), 1500);
    };

    eventManager.on('balanceNotEnough', handleBalanceNotEnough);
    return () => {
      eventManager.off('balanceNotEnough', handleBalanceNotEnough);
    };
  }, [toast]);

  // 加载用户数据
  const loadUserData = useCallback(async () => {
    try {
      // 使用userStore获取数据，第一次获取时强制刷新
      await fetchUserMetadata(true);
      await fetchUserWallet(true);
    } catch (error) {
      console.error('获取用户数据失败:', error);
      setAuthenticated(false);
    }
  }, [fetchUserMetadata, fetchUserWallet, setAuthenticated]);

  // 组件加载时预加载用户数据
  useEffect(() => {
    // 如果当前有认证token，则预加载用户数据
    const authToken = Cookies.get('auth_token');
    if (authToken) {
      // 立即加载数据
      loadUserData();
    }
  }, [loadUserData]);

  // 监听用户更新事件，支付成功后自动弹出BZ币弹框
  useEffect(() => {
    const handleUserUpdate = (data?: any) => {
      // 重新加载用户数据
      loadUserData();
      // 关闭其他所有子弹框
      setTopupHistoryOpen(false);
      setBillHistoryOpen(false);
      setApiKeyOpen(false);
      closeThirdPartyAuthDialog();
      setExclusiveInstanceOpen(false);
      // 在未指定跳过时打开钱包弹框
      if (!data?.skipWalletDialog) {
        setWalletOpen(true);
      }
    };

    eventManager.on('user:update', handleUserUpdate);

    return () => {
      eventManager.off('user:update', handleUserUpdate);
    };
  }, [loadUserData]);

  const copyUserId = async () => {
    if (userMetadata?.id && !copyDisabled) {
      setCopyDisabled(true);
      await navigator.clipboard.writeText(userMetadata.id);
      toast({
        title: '复制成功',
        className: 'bg-green-500/60 text-white border-green-600',
        duration: 1000,
      });
      setTimeout(() => {
        setCopyDisabled(false);
      }, 1000);
    }
  };
  const logout = async () => {
    if (location.host.search('bizyair') != -1) {
      Cookies.remove('auth_token', {
        domain: '.bizyair.cn',
      });
      Cookies.remove('auth_token');
    } else {
      Cookies.remove('auth_token');
    }
    setAuthenticated(false);
    // toast({
    //   title: '登出成功',
    //   description: '您已成功退出账号',
    //   className: 'bg-[#6D28D9]',
    // });
    // window.location.reload();
    window.location.href = '/';
  };

  const handleLogout = async () => {
    const confirmed = await vConfirm('确定要退出登录吗？', {
      confirmText: '确定',
      cancelText: '取消',
    });
    if (confirmed) {
      logout();
    }
  };

  const handleButtonClick = (content: ModalContentType) => {
    switch (content) {
      case 'wallet':
        setWalletOpen(true);
        break;
      case 'topupHistory':
        setTopupHistoryOpen(true);
        break;
      case 'billHistory':
        setBillHistoryOpen(true);
        break;
      case 'couponCenter':
        window.open('/pc/coupon-center', '_blank');
        break;
      case 'apiKey':
        setApiKeyOpen(true);
        break;
      case 'topup':
        router.push('/pc/user/topup?tab=coins');
        break;
      case 'thirdPartyAuth':
        openThirdPartyAuthDialog();
        break;
      case 'exclusiveInstance':
        setExclusiveInstanceOpen(true);
        break;
      case 'logout':
        handleLogout();
        break;
    }
  };

  // const formatBalance = (balance: string) => {
  //   return formatCoinAmount(balance);
  // };

  // 格式化会员到期时间：显示为“yyyy年M月d日”
  const formatMembershipExpiry = (dateStr: string) => {
    if (!dateStr) return '';
    const datePart = dateStr.split(' ')[0] || '';
    const [y, m, d] = datePart.split('-');
    if (!y || !m || !d) return datePart;
    const mm = String(parseInt(m, 10));
    const dd = String(parseInt(d, 10));
    return `${y}年${mm}月${dd}日`;
  };

  // 获取会员等级名称

  return (
    <>
      {triggerElement ? (
        <div className="relative group">
          {/* 触发元素 */}
          {triggerElement}

          {/* 悬浮弹出层 */}
          <div className="absolute right-0 top-full mt-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
            <div className="w-[360px] bg-[#020617] border border-slate-800 shadow-lg rounded-xl">
              {/* 内容 */}
              {renderContent()}
            </div>
          </div>
        </div>
      ) : (
        // 直接显示内容，不需要触发元素和悬浮逻辑
        <div className="w-[360px] bg-[#020617] border border-slate-800 shadow-lg rounded-xl">
          {/* 内容 */}
          {renderContent()}
        </div>
      )}

      {/* 子模态框 */}
      <Dialog open={walletOpen} onOpenChange={setWalletOpen}>
        <DialogContent className="w-[520px] bg-[#020617] p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="sr-only">我的 BZ 币</DialogTitle>
          </DialogHeader>
          <WalletModal
            expiringGoldAmount={userWallet?.charge_balance_amount || 0}
            expiringSilverAmount={userWallet?.gift_balance_amount || 0}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={topupHistoryOpen} onOpenChange={setTopupHistoryOpen}>
        <DialogContent className="max-w-[1200px] !w-[1200px] bg-[#0a0e1c] p-0 max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">订单明细</DialogTitle>
          </DialogHeader>
          <TopupHistoryModal />
        </DialogContent>
      </Dialog>

      <Dialog open={billHistoryOpen} onOpenChange={setBillHistoryOpen}>
        <DialogContent className="w-[800px] max-w-[800px] bg-[#0a0e1c] p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="sr-only">消费账单</DialogTitle>
          </DialogHeader>
          <BillHistoryModal onBack={() => setBillHistoryOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={apiKeyOpen} onOpenChange={setApiKeyOpen}>
        <DialogContent className="w-[720px] max-w-[720px] bg-[#0a0e1c] p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="sr-only">API密钥管理</DialogTitle>
          </DialogHeader>
          <ApiKeyModal onBack={() => setApiKeyOpen(false)} onSuccess={loadUserData} />
        </DialogContent>
      </Dialog>

      {/* 充值功能已改为页面跳转 */}

      <Dialog
        open={thirdPartyAuthDialogOpen}
        onOpenChange={open => {
          if (!open) closeThirdPartyAuthDialog();
        }}
      >
        <DialogContent className="w-[720px] max-w-[720px] bg-[#0a0e1c] p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="sr-only">三方账号</DialogTitle>
          </DialogHeader>
          <ThirdPartyAuthModal onBack={closeThirdPartyAuthDialog} onSuccess={loadUserData} />
        </DialogContent>
      </Dialog>

      <Dialog open={exclusiveInstanceOpen} onOpenChange={setExclusiveInstanceOpen}>
        <DialogContent className="w-[900px] max-w-[900px] bg-[#0a0e1c] p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="sr-only">专属实例</DialogTitle>
          </DialogHeader>
          <ExclusiveInstanceModal onBack={() => setExclusiveInstanceOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* 更新信息模态框 */}
      <UpdateInfoModal
        open={updateInfoOpen}
        onOpenChange={setUpdateInfoOpen}
        userMetadata={userMetadata || { id: '', name: '', introduction: '' }}
        onSuccess={() => {
          loadUserData();
        }}
      />
    </>
  );

  // 提取内容渲染逻辑为单独函数
  function renderContent() {
    const shouldShowLoading = loading && (!userMetadata || !userWallet);
    return shouldShowLoading ? (
      <div className="flex justify-center items-center h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-600"></div>
      </div>
    ) : (
      <>
        <div
          className="flex gap-4 items-center w-full box-border p-8 pb-4 pt-8 relative cursor-pointer"
          onClick={() => setUpdateInfoOpen(true)}
        >
          <div className="relative">
            {userMetadata?.level && (userMetadata.level === 10 || userMetadata.level === 20) && (
              <Image
                src={headerVipLogo}
                width={20}
                height={20}
                className="absolute z-10"
                style={{ top: 35, left: 43 }}
                alt="VIP"
              />
            )}
            <img
              className="w-14 h-14 rounded-full"
              src={
                userMetadata?.avatar ||
                'https://storage.bizyair.cn/img/20250309/16Jt4mOF7VFsG30OHYKVK4SHe8rRISl3.webp'
              }
              alt="User Avatar"
            />
          </div>
          <div className="flex-1">
            <p className="text-lg font-semibold leading-6 truncate w-[194px] flex items-center">
              {userMetadata?.name || '用户名'}
              {userMetadata?.level && (userMetadata.level === 10 || userMetadata.level === 20) && (
                <span className="ml-2 text-xs px-1.5 py-0.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-black rounded-sm font-medium">
                  VIP
                </span>
              )}
            </p>
            <p className="text-xs leading-[22px] h-[22px] text-[#94A3B8]">
              {userMetadata?.introduction || 'BizyAir用户'}
            </p>
            <p className="text-xs leading-[22px] h-[22px] text-[#94A3B8] flex items-center gap-1.5">
              ID: <span className="text-[10px]">{userMetadata?.id || '未知ID'}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                onClick={e => {
                  e.stopPropagation();
                  copyUserId();
                }}
                className={`cursor-pointer transition-colors duration-300 ${copyDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:text-violet-400'}`}
              >
                <g
                  fill="none"
                  stroke={copyDisabled ? '#94A3B8' : '#64748B'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                >
                  <path d="M7 9.667A2.667 2.667 0 0 1 9.667 7h8.666A2.667 2.667 0 0 1 21 9.667v8.666A2.667 2.667 0 0 1 18.333 21H9.667A2.667 2.667 0 0 1 7 18.333z" />
                  <path d="M4.012 16.737A2 2 0 0 1 3 15V5c0-1.1.9-2 2-2h10c.75 0 1.158.385 1.5 1" />
                </g>
              </svg>
            </p>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="absolute top-1/2 right-8 -translate-y-1/2"
          >
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </div>

        <div
          className={`flex flex-col mx-8 rounded-lg overflow-hidden ${
            userMetadata?.level &&
            (userMetadata.level === 10 || userMetadata.level === 20) &&
            (userMetadata as any)?.sub_expire_at?.[userMetadata.level.toString()]
              ? ''
              : 'h-40'
          }`}
        >
          {/* 会员信息区域 */}
          {userMetadata?.level &&
            (userMetadata.level === 10 || userMetadata.level === 20) &&
            (userMetadata as any)?.sub_expire_at?.[userMetadata.level.toString()] && (
              <div className="bg-[#ffd18e] p-3 flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Image src={headerVipLogo} width={16} height={16} alt="VIP" />
                    <span className="text-sm font-medium text-[#1F2937]">
                      {(userMetadata as any).user_level_str || ''}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-1">
                    有效期至
                    {formatMembershipExpiry(
                      (userMetadata as any).sub_expire_at[userMetadata.level.toString()]
                    )}
                  </p>
                </div>
                <button
                  className="px-4 py-1.5 rounded-full text-sm text-white bg-gradient-to-r from-[#FF740A] to-[#FFB200] hover:from-[#FFB200] hover:to-[#FFB200] transition-colors"
                  onClick={e => {
                    e.stopPropagation();
                    const level = userMetadata?.level;
                    const url = level === 20 ? '/pc/user/topup?level=20' : '/pc/user/topup';
                    window.open(url, '_blank');
                  }}
                >
                  续费
                </button>
              </div>
            )}

          {/* BZ币余额区域 */}
          <div className="flex flex-col h-40 px-4 py-2 bg-gradient-to-r from-[#FFF3E2] via-[#FCEACF] to-[#FFDBA6]">
            <div className="flex items-center gap-2 text-[#1F2937]">
              <img
                className="w-6 h-6"
                src="https://storage.bizyair.cn/img/20250310/p3tqfe1o62WUCbFjcOWUk9n2dlCXyCB6.webp"
                alt="Coin Icon"
              />
              <span className="text-sm">BZ币余额</span>
            </div>
            <div className="flex justify-between items-center w-full text-[#1F2937] mt-3.5">
              <span className="text-[#B45309] text-3xl truncate overflow-hidden">
                {userWallet?.total_balance || 0}
                <span className="text-sm ml-1">币</span>
              </span>
              <span
                onClick={() => window.open('/pc/user/topup?tab=coins', '_blank')}
                className="h-8 px-2.5 rounded-full text-sm text-white text-center cursor-pointer bg-gradient-to-r from-[#FF740A] to-[#FFB200] hover:from-[#FFB200] hover:to-[#FFB200] flex items-center"
              >
                充值
              </span>
            </div>

            <div className="mt-auto -mb-3 -mx-12 py-2 px-12 bg-black/20 backdrop-blur">
              <div className="flex justify-between text-[#1F2937]">
                <div>
                  <span className="flex items-center gap-1">
                    <img
                      className="w-6 h-6"
                      src="https://storage.bizyair.cn/web/FLrDPYmbuUnXSygQF1iePicnQwbPSWXD.webp"
                      alt="Silver Coin"
                    />
                    赠送银币
                  </span>
                  <span className="block text-lg text-[#B45309] text-center cursor-pointer">
                    {userWallet?.gift_balance || '0'}
                  </span>
                </div>
                <div>
                  <span className="flex items-center gap-1">
                    <img
                      className="w-6 h-6"
                      src="https://storage.bizyair.cn/web/AdLFMb6DyYnpsJArdSpbPz8P7SzMFw3u.webp"
                      alt="Gold Coin"
                    />
                    充值金币
                  </span>
                  <span className="block text-lg text-[#B45309] text-center cursor-pointer">
                    {userWallet?.charge_balance || '0'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4">
          <ProfileButtons onButtonClick={handleButtonClick} />
        </div>
      </>
    );
  }
};

export default UserInfoDialog;
