'use client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { McpFormData } from './types';
import { useEffect } from 'react';

interface ApiConfigProps {
  formData: McpFormData;
  setFormData: (data: McpFormData) => void;
}

// 生成随机六位数字
const generateRandomSuffix = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};
export default function ApiConfig({ formData, setFormData }: ApiConfigProps) {
  // 设置默认值
  useEffect(() => {
    if (!formData.config_name) {
      const defaultName = `bizyair_${generateRandomSuffix()}`;
      setFormData({ ...formData, config_name: defaultName });
    }
  }, []);
  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="config_name" className="text-sm font-medium text-slate-200">
          MCP Server名称 *
        </Label>
        <div className="flex items-center gap-2 mt-2">
          <Input
            id="config_name"
            value={formData.config_name}
            onChange={e => setFormData({ ...formData, config_name: e.target.value })}
            placeholder="请输入Server名称"
            className="bg-[#0a0a0a] border-slate-600 text-white placeholder:text-slate-400 focus:border-purple-500 focus:ring-purple-500"
          />
          <span className="text-slate-400 text-sm whitespace-nowrap">-mcp</span>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          配置文件中的服务器标识符，格式为&quot;您的输入-mcp&quot;。只能包含字母、数字、下划线和连字符
        </p>
      </div>

      <div className="space-y-4">
        <div className="text-sm text-slate-400">API配置将根据工具定义自动生成</div>
      </div>
    </div>
  );
}
