'use client';
import React, { useState, useRef } from 'react';
import { DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface ApiKeyModalProps {
  onBack: () => void;
  onSuccess?: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ onBack, onSuccess }) => {
  const [apiKey, setApiKey] = useState('');
  const [hasError, setHasError] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setApiKey(e.target.value);
    setHasError(false);
  };

  const openOAuthPopup = () => {
    const clientId = 'SFaJLLq0y6CAMoyDm81aMu';
    const ACCOUNT_ENDPOINT = 'https://account.siliconflow.cn';
    const authUrl = `${ACCOUNT_ENDPOINT}/oauth?client_id=${clientId}`;
    const popup = window.open(authUrl, 'oauthPopup', 'width=600,height=600');

    const handleMessage = (event: MessageEvent) => {
      if (event.data.length > 0 && event.data[0]?.['secretKey'] !== undefined) {
        setApiKey(event.data[0]['secretKey']);
        if (popup) {
          popup.close();
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  };

  const handleSubmit = async () => {
    if (!apiKey) {
      setHasError(true);
      return;
    }

    try {
      // 这里应该是实际 API 请求实现
      // const response = await fetch('/api/set_api_key', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/x-www-form-urlencoded',
      //   },
      //   body: `api_key=${encodeURIComponent(apiKey)}`,
      // });

      // if (response.ok) {
      //   toast({
      //     title: '成功',
      //     description: 'API 密钥设置成功',
      //   });
      //   onBack();
      // } else {
      //   const errorText = await response.text();
      //   toast({
      //     variant: 'destructive',
      //     title: '失败',
      //     description: `API 密钥设置失败: ${errorText}`,
      //   });
      // }

      // 模拟成功场景
      toast({
        title: '成功',
        description: 'API 密钥设置成功',
      });
      onBack();
      // 调用onSuccess回调
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: '错误',
        description: '发生了错误',
      });
    }
  };

  const handleClose = () => {
    onBack();
  };

  return (
    <div className="w-full bg-[#0a0e1c] px-8 py-7 min-h-[380px]">
      <div className="mb-8">
        <h2 className="text-1xl font-semibold">设置API密钥</h2>
      </div>

      <div className="mb-8">
        <input
          type="password"
          value={apiKey}
          onChange={handleInputChange}
          placeholder="API密钥"
          className={`w-full p-3 text-sm bg-[#131d31] text-white rounded border ${
            hasError ? 'border-red-500' : 'border-[#2a3349]'
          } focus:outline-none focus:ring-1 focus:ring-violet-500`}
        />
      </div>

      <div className="space-y-4 text-sm text-gray-300">
        <p>
          请点击登录并自动填充密钥，
          <button 
            onClick={openOAuthPopup}
            className="text-white underline hover:text-violet-400"
          >
            点击登录
          </button>
          ，
        </p>
        <p>
          或访问 
          <a 
            href="https://cloud.siliconflow.cn" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-white underline hover:text-violet-400"
          >
            https://cloud.siliconflow.cn
          </a> 
          获取您的密钥并手动输入。
        </p>
        <p>
          设置API密钥表示同意 
          <a 
            href="https://docs.siliconflow.cn/docs/user-agreement" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-white underline hover:text-violet-400"
          >
            用户协议
          </a> 
          和 
          <a 
            href="https://docs.siliconflow.cn/docs/privacy-policy" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-white underline hover:text-violet-400"
          >
            隐私政策。
          </a>
        </p>
      </div>

      <DialogFooter className="mt-10 space-x-3">
        <button
          onClick={handleSubmit}
          className="px-5 py-1.5 text-sm bg-violet-600 hover:bg-violet-700 text-white rounded transition-colors"
        >
          提交
        </button>
        <button
          onClick={handleClose}
          className="px-5 py-1.5 text-sm border border-[#334155] text-white rounded hover:bg-[#1c2537] transition-colors"
        >
          关闭
        </button>
      </DialogFooter>
    </div>
  );
};

export default ApiKeyModal; 