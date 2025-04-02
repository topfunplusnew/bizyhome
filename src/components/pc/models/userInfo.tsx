'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

// 导入独立组件
import ProfileButtons, { ModalContentType } from './userProfileModals/ProfileButtons';
import WalletModal from './userProfileModals/WalletModal';
import TopupHistoryModal from './userProfileModals/TopupHistoryModal';
import BillHistoryModal from './userProfileModals/BillHistoryModal';
import ApiKeyModal from './userProfileModals/ApiKeyModal';

interface UserInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const UserInfoDialog = ({ open, onOpenChange }: UserInfoDialogProps) => {
  const router = useRouter();
  
  // 子模态框状态
  const [walletOpen, setWalletOpen] = useState(false);
  const [topupHistoryOpen, setTopupHistoryOpen] = useState(false);
  const [billHistoryOpen, setBillHistoryOpen] = useState(false);
  const [apiKeyOpen, setApiKeyOpen] = useState(false);
  
  const logout = () => {
    Cookies.remove('auth_token');
    onOpenChange(false);
  }

  // 处理按钮点击事件，打开相应的子模态框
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
      case 'apiKey':
        setApiKeyOpen(true);
        break;
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[360px] bg-[#020617] p-4">
          <DialogHeader>
            <DialogTitle className="sr-only">用户信息</DialogTitle>
          </DialogHeader>
          <div className="flex gap-2 items-center w-full box-border">
            <img
              className="avatar w-12 h-12 rounded-full"
              src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/img/20250309/16Jt4mOF7VFsG30OHYKVK4SHe8rRISl3.webp"
              alt="User Avatar"
            />
            <div className="flex-1">
              <p className="text-1xl font-semibold leading-5 truncate w-[194px]">Rachelwangshuididdd</p>
              <p className="text-xs mt-1 leading-4 text-[#94A3B8]">BizyAir高级设计师</p>
            </div>
          </div>
          
          <div className="flex flex-col gap-2 p-2 mt-2 rounded-lg bg-gradient-to-r from-[#FFF3E2] via-[#FCEACF] to-[#FFDBA6]">
            <div className="flex items-center gap-2 text-[#1F2937]">
              <img
                className="w-4 h-4"
                src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/img/20250310/p3tqfe1o62WUCbFjcOWUk9n2dlCXyCB6.webp"
                alt="Coin Icon"
              />
              <span className="text-xs">BZ币余额</span>
            </div>
            <div className="flex justify-between items-center w-full text-[#1F2937]">
              <span className="text-[#B45309] text-xl truncate">
                2999<span className="text-xs">币</span>
              </span>
              <span onClick={() => router.push('/topup')} className="w-14 h-6 pt-[1px] rounded-full text-xs text-white text-center cursor-pointer bg-gradient-to-r from-[#FF740A] to-[#FFB200] hover:from-[#FFB200] hover:to-[#FFB200]">
                充值
              </span>
            </div>
          </div>
          
          {/* 使用独立的按钮组件 */}
          <ProfileButtons onButtonClick={handleButtonClick} />
          
          <div className="mt-2" onClick={logout}>
            <span className="flex h-8 justify-center items-center gap-2 rounded-full border border-[#334155] cursor-pointer select-none transition-all duration-300 hover:bg-violet-600 text-xs">
              退出登录
            </span>
          </div>
        </DialogContent>
      </Dialog>

      {/* 子模态框，作为独立模态框显示 */}
      <Dialog open={walletOpen} onOpenChange={setWalletOpen}>
        <DialogContent className="w-[520px] bg-[#020617] p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="sr-only">我的 BZ 币</DialogTitle>
          </DialogHeader>
          <WalletModal onBack={() => setWalletOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={topupHistoryOpen} onOpenChange={setTopupHistoryOpen}>
        <DialogContent 
          className="w-[800px] max-w-[900px] !w-[900px] bg-[#0a0e1c] p-0 overflow-hidden" 
  
        >
          <DialogHeader>
            <DialogTitle className="sr-only">充值记录</DialogTitle>
          </DialogHeader>
          <TopupHistoryModal onBack={() => setTopupHistoryOpen(false)} />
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
        <DialogContent className="w-[520px] bg-[#020617] p-0 overflow-hidden">
          <DialogHeader>
            <DialogTitle className="sr-only">切换API密钥</DialogTitle>
          </DialogHeader>
          <ApiKeyModal onBack={() => setApiKeyOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default UserInfoDialog;