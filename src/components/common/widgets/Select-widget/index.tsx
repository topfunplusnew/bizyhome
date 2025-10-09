'use client';

import { useState, useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface InputWidgetProps {
  value: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: any) => void;
  options: any;
  className?: string;
}

const SelectWidget = ({
  value = '',
  label,
  placeholder = '请选择',
  disabled = false,
  onChange,
  options,
  className = '',
}: InputWidgetProps) => {
  // 标准化处理函数 - 确保值始终是字符串
  const normalizeValue = (val: any): string => {
    if (val === null || val === undefined) return '';
    let cleanValue = val;
    // 处理双重引号问题
    if (typeof cleanValue === 'string' && cleanValue.startsWith('"') && cleanValue.endsWith('"')) {
      cleanValue = cleanValue.slice(1, -1);
    }
    return String(cleanValue);
  };

  // 本地状态用于控制输入值 - 初始化时就确保是字符串
  const [inputValue, setInputValue] = useState(() => normalizeValue(value));
  const [selectOptions, setSelectOptions] = useState<string[]>([]);
  // 保存原始选项用于类型恢复
  const [originalOptions, setOriginalOptions] = useState<any[]>([]);

  // 当外部value变化时更新本地状态
  useEffect(() => {
    const cleanValue = normalizeValue(value);
    setInputValue(cleanValue);

    if (options?.values) {
      // 保存原始选项
      setOriginalOptions(options.values);
      // 转换为字符串用于UI显示
      setSelectOptions(options.values.map((v: any) => String(v)));
    }
  }, [value, options]);

  return (
    <div className="space-y-2">
      {label && <Label className="text-sm font-medium text-gray-200">{label}</Label>}
      <Select
        value={inputValue}
        disabled={disabled}
        onValueChange={(value: string) => {
          if (!disabled) {
            setInputValue(value);
            if (onChange) {
              // 找到对应的原始值并返回原始类型
              const index = selectOptions.indexOf(value);
              const originalValue =
                index !== -1 && originalOptions[index] !== undefined
                  ? originalOptions[index]
                  : value;
              onChange(originalValue);
            }
          }
        }}
      >
        <SelectTrigger
          disabled={disabled}
          className={`bg-gray-950 border-gray-700 text-gray-200 focus:border-purple-500 ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {(selectOptions.length > 0 ? selectOptions : [inputValue]).map(
            (option: any, index: number) => (
              <SelectItem key={index} value={String(option)}>
                {option}
              </SelectItem>
            )
          )}
        </SelectContent>
      </Select>
    </div>
  );
};

export default SelectWidget;
