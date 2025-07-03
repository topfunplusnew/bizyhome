'use client';
import React, { useState, useEffect } from 'react';
import { clientFetch } from '@/utils/clientFetch';
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle } from "lucide-react";
import Image from 'next/image';
import iconSiliconflow from '@/assets/images/btn-icon-siliconflow.svg';
import iconWechat from '@/assets/images/hugeicons--wechat.svg';
import iconGithub from '@/assets/images/btn-icon-github.svg';
// import iconGoogle from '@/assets/images/btn-icon-google.svg';
// import iconDiscord from '@/assets/images/btn-icon-discord.svg';
import { useUserStore } from '@/store/userStore';

interface ThirdPartyAuthModalProps {
  onBack: () => void;
  onSuccess?: () => void;
}

const ThirdPartyAuthModal: React.FC<ThirdPartyAuthModalProps> = ({  onSuccess }) => {
  const { toast } = useToast();
  const { metadata, fetchUserMetadata } = useUserStore();
  const [bindingProvider, setBindingProvider] = useState<string | null>(null);
  
  useEffect(() => {
    fetchUserMetadata(true);
  }, [fetchUserMetadata]);

  // 绑定三方账号
  const handleBindProvider = (provider: string) => {
    localStorage.setItem('pre_auth_url', window.location.href)
    const userId = metadata?.id || '';
    
    const isBound = isProviderBound(provider);
    localStorage.setItem('oauth_is_bind', 'true');
    localStorage.setItem('oauth_user_id', userId);
    localStorage.setItem('oauth_is_switch', isBound ? 'true' : 'false'); 
    
    setBindingProvider(provider);
    //硅基流动平台直接调用bind_provider接口，其他平台先进行oauth认证
    if (provider === 'siliconcloud') {
      bindSiliconCloudAccount();
    } else {
      const apiBase = '/api/special/x/v1/auth' ;
      window.location.href = `${apiBase}?provider=${provider}`;
    }
  };

  // 绑定硅基流动账号
  const bindSiliconCloudAccount = async () => {
    try {
      const userId = metadata?.id; 
      if (!userId) {
        throw new Error('未能获取到用户ID');
      }     
      await clientFetch('/x/v1/user/bind_provider', {
        method: 'POST',
        body: {
          provider: 'siliconcloud',
          provider_user_id: userId
        }
      });
      const isBound = isProviderBound('siliconcloud');     
      toast({
        title: isBound ? "切换成功" : "绑定成功",
        description: isBound ? "已成功切换账号" : "已成功绑定账号",
        className: "bg-green-500/60 text-white border-green-600",
      });
      // 刷新用户数据
      await fetchUserMetadata(true);
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error('绑定硅基流动账号失败:', error);
      toast({
        title: "操作失败",
        description: "请稍后再试",
        variant: "destructive",
      });
    } finally {
      setBindingProvider(null);
    }
  };

  // 检查三方平台绑定状态
  const isProviderBound = (provider: string): boolean => {
    if (!metadata?.third_party_binds) return false;
    return !!metadata.third_party_binds[provider as keyof typeof metadata.third_party_binds];
  };

  const getProviderDetails = (provider: string) => {
    const details: Record<string, { name: string, icon: any, color: string }> = {
      'siliconcloud': { 
        name: '硅基流动', 
        icon: iconSiliconflow, 
        color: 'bg-[#6D28D9] hover:bg-[#6D28D9]/80' 
      },
      'wechat': { 
        name: '微信', 
        icon: iconWechat, 
        color: 'bg-[#5AA65A] hover:bg-[#5AA65A]/80' 
      },
      'github': { 
        name: 'GitHub', 
        icon: iconGithub, 
        color: 'bg-[#333333] hover:bg-[#333333]/80' 
      },
    //   'google': { 
    //     name: 'Google', 
    //     icon: iconGoogle, 
    //     color: 'bg-[#DB4437] hover:bg-[#DB4437]/80' 
    //   },
    //   'discord': { 
    //     name: 'Discord', 
    //     icon: iconDiscord, 
    //     color: 'bg-[#5B64EC] hover:bg-[#5B64EC]/80' 
    //   }
    };  
    return details[provider] || { 
      name: provider, 
      icon: iconSiliconflow, 
      color: 'bg-gray-500 hover:bg-gray-500/80' 
    };
  };

  const renderProviderRow = (provider: string) => {
    const isBound = isProviderBound(provider);
    const isBinding = bindingProvider === provider;
    const isSiliconflow = provider === 'siliconcloud';
    
    const { name, icon, color } = getProviderDetails(provider);
    
    return (
      <div className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 mb-3">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-700">
            <Image src={icon} alt={name} className="w-5 h-5" />
          </div>
          <div className="ml-3">
            <h3 className="text-base font-medium">{name}</h3>
            {isBound && (
              <p className="text-xs text-gray-400">已绑定账号</p>
            )}
          </div>
        </div>
        
        {isBound ? (
          <Button 
            variant="destructive"
            size="default"
            className="px-4 min-w-24"
            disabled={isBinding || (isSiliconflow && isBound)}
            onClick={() => handleBindProvider(provider)}
          >
            {isBinding ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {isSiliconflow && isBound ? '已绑定' : '切换账号'}
          </Button>
        ) : (
          <Button 
            className={`px-4 min-w-24 text-white ${color}`}
            size="default"
            disabled={isBinding}
            onClick={() => handleBindProvider(provider)}
          >
            {isBinding ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            绑定账号
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">三方认证管理</h2>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center p-4 bg-slate-800/30 rounded-lg mb-6">
          <AlertCircle className="w-5 h-5 mr-2 text-amber-500 flex-shrink-0" />
          <p className="text-sm text-gray-300">
            绑定三方账号后，您可以使用这些账号直接登录BizyAir，无需重新注册。
          </p>
        </div>
        
        <div>
          {/* 硅基流动 */}
          {renderProviderRow('siliconcloud')}
          
          {/* 微信 */}
          {renderProviderRow('wechat')}
          

          {/* {renderProviderRow('github')} */}
          

          {/* {renderProviderRow('google')}
          

          {renderProviderRow('discord')} */}
        </div>
      </div>
    </div>
  );
};

export default ThirdPartyAuthModal;