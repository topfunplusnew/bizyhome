'use client';

import React from 'react';
import { NumberWidget } from './number';
import { TextWidget } from './text';
import { CustomTextWidget } from './textarea';
import { ToggleWidget } from './toggle';
import SelectModelWidget from './select-model';
import Select from './Select-widget';
import { clientFetch } from '@/utils/clientFetch';
import VUploadImage from '../upload/vUploadImage';
// import SelectWidget from './Select';

// 定义 Widget 接口，与 ExportDialog 中的 NodeWidget 保持一致
interface WidgetProps {
  widget: any;
  disabled?: boolean;
  className?: string;
  onChange?: (value: any) => void;
}

/**
 * 根据 widget.node_type 判断对应的模型类型
 * @param nodeType widget的node_type
 * @param availableModelTypes 可用的模型类型数组
 * @returns 对应的模型类型数组
 */
const getModelTypesFromNodeType = (nodeType: string, availableModelTypes: string[]): string[] => {
  const nodeTypeLower = nodeType?.toLowerCase();

  // 循环遍历可用的模型类型，查找匹配项
  const matchedTypes: string[] = [];

  for (const modelType of availableModelTypes) {
    const modelTypeLower = modelType?.toLowerCase();

    // 检查node_type是否包含模型类型关键词
    if (nodeTypeLower?.includes(modelTypeLower)) {
      matchedTypes.push(modelType);
    }
  }

  // 如果没有找到匹配项，返回Other
  return matchedTypes.length > 0 ? matchedTypes : ['Other'];
};
const parseFieldValue = (val: any) => {
  let result = val;
  try {
    result = JSON.parse(result);
    if (typeof result === 'string' && result.startsWith('"') && result.endsWith('"')) {
      result = JSON.parse(result);
    }
  } catch {}
  return result;
};

/**
 * WidgetRenderer 组件
 * 根据 widget 类型渲染对应的组件
 */
const ComboWidget = ({ widget, disabled, className, onChange }: any) => {
  const [modelTypes, setModelTypes] = React.useState<string[]>(['Other']);
  // 获取可用的模型类型列表
  React.useEffect(() => {
    clientFetch('/special/community/model_types').then((res: any) => {
      const types = res.data.map((e: any) => e.value);
      // 根据 widget.node_type 获取对应的模型类型
      const matchedTypes = getModelTypesFromNodeType(widget.node_type, types);
      setModelTypes(matchedTypes);
    });
  }, [widget.node_type]);

  // 解析双重转义的 value
  const cleanValue = parseFieldValue(widget.value);
  const cleanOptions = parseFieldValue(widget.options);

  const regex = /^(\w+).*Loader.*/i;
  if (widget.node_type?.match(regex)) {
    return (
      <SelectModelWidget
        value={cleanValue}
        options={cleanOptions}
        disabled={disabled}
        className={className}
        modelType={modelTypes} // 模型类型
        onChange={onChange}
      />
    );
  }
  return (
    <Select
      value={cleanValue}
      options={cleanOptions}
      disabled={disabled}
      className={className}
      onChange={onChange}
    />
  );
};
const loadNodeList = ['LoadImage', 'LoadImageMask', 'LoadAudio', 'LoadVideo', 'Load3D', '图像'];
// console.log();

const ImageWidget = ({ widget, disabled, onChange }: any) => {
  const nodeType = widget.node_type || widget.displayName;
  if (loadNodeList.includes(nodeType)) {
    const imageValue = parseFieldValue(widget.value);

    return (
      <VUploadImage
        modelValue={imageValue}
        uploadType={'both'}
        previewPrc={imageValue}
        onChange={onChange}
        fileTypeSite={'inputs'}
        disabled={disabled}
      />
    );
  }
  return null;
};
export function WidgetRenderer({ widget, disabled = true, className = '', onChange }: WidgetProps) {
  // 统一处理所有类型的 value
  const cleanValue = parseFieldValue(widget.value);
  const cleanOptions = parseFieldValue(widget.options);

  switch (widget.type.toLowerCase()) {
    case 'number':
    case 'slider':
      return (
        <NumberWidget
          value={cleanValue}
          options={cleanOptions}
          disabled={disabled}
          className={className}
          onChange={onChange}
        />
      );
    case 'text':
    case 'string':
      return (
        <TextWidget
          value={cleanValue}
          options={cleanOptions}
          disabled={disabled}
          className={className}
          onChange={onChange}
        />
      );
    case 'customtext':
      return (
        <CustomTextWidget
          value={cleanValue}
          options={cleanOptions}
          disabled={disabled}
          className={className}
          onChange={onChange}
        />
      );
    case 'toggle':
    case 'boolean':
      return (
        <ToggleWidget
          value={cleanValue}
          options={cleanOptions}
          disabled={disabled}
          className={className}
          onChange={onChange}
        />
      );
    case 'combo':
      return (
        <ComboWidget
          widget={{ ...widget, value: cleanValue }}
          disabled={disabled}
          className={className}
          onChange={onChange}
        />
      );
    case 'hidden':
      console.log('hidden的值', widget.value, 'node_type:', widget);

      return <ImageWidget widget={widget} disabled={disabled} onChange={onChange} />;

    default:
      return (
        <div
          className={`bg-gray-850 border border-gray-700 rounded px-3 py-1.5 text-gray-300 text-sm h-8 flex items-center ${className}`}
        >
          {cleanValue}
        </div>
      );
  }
}

export default WidgetRenderer;
