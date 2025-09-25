'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
// import { clientFetch } from '@/utils/clientFetch';
// import Image from "next/image";
import SelectAvatarModal from './SelectAvatarModal';
// import { eventManager } from "@/lib/eventManager";
import { useUserStore } from '@/store/userStore';

interface UpdateInfoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userMetadata: {
    id: string;
    name: string;
    avatar?: string;
    introduction?: string;
  };
  onSuccess: () => void;
}

const UpdateInfoModal = ({ open, onOpenChange, userMetadata, onSuccess }: UpdateInfoModalProps) => {
  const [name, setName] = useState<string>(userMetadata.name || '');
  const [introduction, setIntroduction] = useState<string>(userMetadata.introduction || '');
  const [avatar, setAvatar] = useState<string>(userMetadata.avatar || '');
  const [loading, setLoading] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const { toast } = useToast();
  const { updateUserMetadata, metadata } = useUserStore();

  useEffect(() => {
    if (open) {
      setName(userMetadata.name || '');
      setIntroduction(userMetadata.introduction || '');
      setAvatar(userMetadata.avatar || '');
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast({
        title: '错误',
        description: '昵称不能为空',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      await updateUserMetadata({
        name: name,
        introduction: introduction,
        avatar: avatar,
      });

      toast({
        title: '更新成功',
        description: '个人信息已更新',
        duration: 3000,
        className: 'bg-green-500/60 text-white border-green-600',
      });
      onSuccess();
      onOpenChange(false);
      if (metadata) {
        metadata.avatar = avatar;
      }
      // fetchUserMetadata
    } catch (error) {
      toast({
        title: '更新失败',
        description: error instanceof Error ? error.message : '请稍后重试',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarSelect = (avatarUrl: string) => {
    setAvatar(avatarUrl);
    setShowAvatarModal(false);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[420px] bg-[#1E1E2F] p-6 rounded-lg">
          <DialogHeader>
            <DialogTitle className="sr-only">更新个人信息</DialogTitle>
          </DialogHeader>

          <div className="p-4">
            <div className="relative w-20 h-20 mx-auto mb-6 group">
              <img
                src={
                  avatar ||
                  'https://storage.bizyair.cn/img/20250309/16Jt4mOF7VFsG30OHYKVK4SHe8rRISl3.webp'
                }
                alt="Avatar"
                width={80}
                height={80}
                className="rounded-full"
              />
              <div
                className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                onClick={() => setShowAvatarModal(true)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="white"
                >
                  <path d="M19 6.5h-1.28l-.32-1a3 3 0 0 0-2.84-2H9.44A3 3 0 0 0 6.6 5.55l-.32 1H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3v-8a3 3 0 0 0-3-3.05m1 11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h2a1 1 0 0 0 1-.68l.54-1.64a1 1 0 0 1 .95-.68h5.12a1 1 0 0 1 .95.68l.54 1.64a1 1 0 0 0 .9.68h2a1 1 0 0 1 1 1Zm-8-9a4 4 0 1 0 4 4a4 4 0 0 0-4-4m0 6a2 2 0 1 1 2-2a2 2 0 0 1-2 2" />
                </svg>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">昵称 *</label>
                <Input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="请输入昵称"
                  maxLength={50}
                  className="bg-[#000] border-[#000] text-white"
                />
              </div>

              <div>
                <label className="text-sm text-gray-400 mb-1 block">个性签名</label>
                <Textarea
                  value={introduction}
                  onChange={e => setIntroduction(e.target.value)}
                  placeholder="请输入个性签名"
                  maxLength={50}
                  className="bg-[#000] border-[#000] text-white h-20"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <Button
                variant="outline"
                className="flex-1 border-[#334155] text-white hover:bg-[#334155]"
                onClick={() => onOpenChange(false)}
              >
                取消
              </Button>
              <Button
                className="flex-1 bg-[#7c3aed] hover:bg-[#6b2fb8]"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? '更新中...' : '确认'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <SelectAvatarModal
        open={showAvatarModal}
        onOpenChange={setShowAvatarModal}
        onSelect={handleAvatarSelect}
      />
    </>
  );
};

export default UpdateInfoModal;
