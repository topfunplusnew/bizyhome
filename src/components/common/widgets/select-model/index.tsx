'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Cookies from 'js-cookie';

const bizyair_frontend_js = `${process.env.NEXT_PUBLIC_COMFY_URL}/extensions/BizyAir/bizyair_frontend.js`;

const SelectModelWidget = ({
  value = '',
  label,
  placeholder = '请选择模型',
  disabled = false,
  modelType,
  // onChange,
  className = '',
}: any) => {
  const [inputValue, setInputValue] = useState(value);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const loadBizyairFrontend = (): Promise<boolean> => {
    // (window as any).bizyAirHost = 'https://uat87-comfy.bizyair.cn';
    (window as any).bizyAirHost = `${location.origin}/comfy-api`;
    (window as any).bizyAirAuthorization = Cookies.get('auth_token');
    return new Promise(resolve => {
      // 检查是否已经加载过
      if (typeof (window as any).bizyAirLib !== 'undefined') {
        resolve(true);
        return;
      }
      // 检查是否已经有script标签
      const existingScript = document.querySelector(`script[src="${bizyair_frontend_js}"]`);
      if (existingScript) {
        // 如果script已存在，等待加载完成
        const checkLoaded = () => {
          if (typeof (window as any).bizyAirLib !== 'undefined') {
            resolve(true);
          } else {
            setTimeout(checkLoaded, 100);
          }
        };
        checkLoaded();
        return;
      }
      // 创建新的script标签
      const script = document.createElement('script');
      script.src = bizyair_frontend_js;
      script.type = 'text/javascript';

      script.onload = () => {
        // 等待一段时间确保脚本完全执行
        setTimeout(() => {
          if (typeof (window as any).bizyAirLib !== 'undefined') {
            resolve(true);
          } else {
            resolve(false);
          }
        }, 500); // 增加等待时间
      };

      script.onerror = () => {
        resolve(false);
      };

      // 添加到页面
      document.head.appendChild(script);
      // 添加超时检查
      setTimeout(() => {
        if (typeof (window as any).bizyAirLib === 'undefined') {
          resolve(false);
        }
      }, 10000); // 10秒超时_
    });
  };

  const handleInputClick = async () => {
    if (disabled || isLoading) return;

    try {
      setIsLoading(true);

      // 加载 bizyair_frontend
      const loaded = await loadBizyairFrontend();
      if (!loaded) {
        return;
      }
      // 执行 showModelSelect 函数
      if (typeof (window as any).bizyAirLib.showModelSelect === 'function') {
        (window as any).bizyAirLib.showModelSelect({
          modelType,
          selectedBaseModels: [],
          onApply: (version: any, model: any) => {
            console.log(version, model);
            setInputValue(model);
          },
        });
      } else {
        console.error(
          'showModelSelect 函数不存在，可用方法:',
          Object.keys((window as any).bizyAirLib)
        );
      }
    } catch (error) {
      console.error('处理点击事件时出错:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {label && <Label className="text-sm font-medium text-gray-200">{label}</Label>}
      <Input
        value={inputValue}
        placeholder={placeholder}
        disabled={disabled || isLoading}
        readOnly={true}
        onClick={handleInputClick}
        className={`cursor-pointer bg-gray-950 border-gray-700 text-gray-200 ${isLoading ? 'opacity-50' : ''} ${className}`}
        style={{ pointerEvents: disabled ? 'none' : 'auto' }}
      />
    </>
  );
};

export default SelectModelWidget;
