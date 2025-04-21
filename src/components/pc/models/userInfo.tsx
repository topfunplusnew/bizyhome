'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle} from "@/components/ui/dialog";
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface UserInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const UserInfoDialog = ({ open, onOpenChange }: UserInfoDialogProps) => {
  
  const router = useRouter();
  
  const logout = () => {
    Cookies.remove('auth_token');
    onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[360px] bg-[#020617] px-8">
        <DialogHeader>
          <DialogTitle className="hidden">User Info</DialogTitle>
        </DialogHeader>
        <div className="flex gap-4 items-center pr-4 w-full box-border">
          <Image
            className="avatar"
            width={40}
            height={40}
            src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/img/20250309/16Jt4mOF7VFsG30OHYKVK4SHe8rRISl3.webp"
            alt="User Avatar"
          />
          <div className="flex-1">
            <p className="text-lg font-semibold leading-6 truncate w-[194px]">Rachelwangshuididdd</p>
            <p className="text-xs leading-[22px] text-[#94A3B8]">BizyAir高级设计师</p>
          </div>
          <span className="icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 1024 1024">
              <path fill="#64748B" d="M765.7 486.8L314.9 134.7A7.97 7.97 0 0 0 302 141v77.3c0 4.9 2.3 9.6 6.1 12.6l360 281.1l-360 281.1c-3.9 3-6.1 7.7-6.1 12.6V883c0 6.7 7.7 10.4 12.9 6.3l450.8-352.1a31.96 31.96 0 0 0 0-50.4" />
            </svg>
          </span>
        </div>
        <div className="flex flex-col gap-3 p-2 pb-0 mt-4 rounded-lg bg-gradient-to-r from-[#FFF3E2] via-[#FCEACF] to-[#FFDBA6]">
          <div className="flex items-center gap-2 text-[#1F2937]">
            <Image
              className="w-6 h-6"
              width={24}
              height={24}
              src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/img/20250310/p3tqfe1o62WUCbFjcOWUk9n2dlCXyCB6.webp"
              alt="Coin Icon"
            />
            <span>BZ币余额</span>
          </div>
          <div className="flex justify-between items-center w-full text-[#1F2937]">
            <span className="text-[#B45309] text-3xl truncate">
              2999<span className="text-xs">币</span>
            </span>
            <span onClick={() => router.push('/topup')} className="w-16 h-8 pt-1 rounded-full text-white text-center cursor-pointer bg-gradient-to-r from-[#FF740A] to-[#FFB200] hover:from-[#FFB200] hover:to-[#FFB200]">
              充值
            </span>
          </div>
          <div className="bg-[rgba(41,41,41,0.2)] backdrop-blur-sm mx-[-40px] mb-[-10px] w-[360px] px-12 py-4">
            <div className="flex justify-between w-full text-[#1F2937]">
              <div>
                <span className="flex items-center gap-1 text-sm font-medium">
                  <Image
                    className="w-6 h-6"
                    width={24}
                    height={24}
                    src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/img/20250310/FLrDPYmbuUnXSygQF1iePicnQwbPSWXD.webp"
                    alt="Silver Coin Icon"
                  />
                  赠送银币
                  <span className="flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                      <path fill="#64748B" d="M8 9q-.425 0-.712-.288T7 8t.288-.712T8 7h12q.425 0 .713.288T21 8t-.288.713T20 9zm0 4q-.425 0-.712-.288T7 12t.288-.712T8 11h12q.425 0 .713.288T21 12t-.288.713T20 13zm0 4q-.425 0-.712-.288T7 16t.288-.712T8 15h12q.425 0 .713.288T21 16t-.288.713T20 17zM4 9q-.425 0-.712-.288T3 8t.288-.712T4 7t.713.288T5 8t-.288.713T4 9m0 4q-.425 0-.712-.288T3 12t.288-.712T4 11t.713.288T5 12t-.288.713T4 13m0 4q-.425 0-.712-.288T3 16t.288-.712T4 15t.713.288T5 16t-.288.713T4 17" />
                    </svg>
                  </span>
                </span>
                <span className="block text-[#B45309] text-lg text-center">30</span>
              </div>
              <div>
                <span className="flex items-center gap-1 text-sm font-medium">
                  <Image
                    className="w-6 h-6"
                    width={24}
                    height={24}
                    src="https://bizyair-prod.oss-cn-shanghai.aliyuncs.com/img/20250310/AdLFMb6DyYnpsJArdSpbPz8P7SzMFw3u.webp"
                    alt="Gold Coin Icon"
                  />
                  充值金币
                </span>
                <span className="block text-[#B45309] text-lg text-center">60.37</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6" onClick={logout}>
          <span className="flex h-10 px-6 justify-center items-center gap-2 rounded-full border border-[#334155] cursor-pointer select-none transition-all duration-300 hover:bg-violet-600">
            退出登录
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UserInfoDialog;