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
  onChange?: (value: string) => void;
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
  // 本地状态用于控制输入值
  const [inputValue, setInputValue] = useState(value);
  const [selectOptions, setSelectOptions] = useState([]);

  // 当外部value变化时更新本地状态
  useEffect(() => {
    // 处理双重引号问题
    let cleanValue = value;
    if (typeof value === 'string' && value.startsWith('"') && value.endsWith('"')) {
      cleanValue = value.slice(1, -1);
    }

    // 确保 cleanValue 始终是字符串类型，解决数字类型不匹配问题
    cleanValue = String(cleanValue);
    setInputValue(cleanValue);

    if (options.values) {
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
              onChange(value);
            }
          }
        }}
        // disabled={disabled}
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
