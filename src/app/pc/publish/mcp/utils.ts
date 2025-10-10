import { McpFormData } from './types';

export const validateConfigName = (value: string): boolean => {
  const pattern = /^[a-zA-Z0-9_-]+$/;
  return pattern.test(value);
};

export const validateToolName = (value: string): boolean => {
  const pattern = /^[a-z_]+$/;
  return pattern.test(value);
};

export const validateForm = (formData: McpFormData): string[] => {
  const errors: string[] = [];

  if (!formData.name.trim()) {
    errors.push('MCP名称不能为空');
  } else if (formData.name.length > 50) {
    errors.push('MCP名称不能超过50个字符');
  }

  if (!formData.config_name.trim()) {
    errors.push('MCP Server名称不能为空');
  } else if (!validateConfigName(formData.config_name)) {
    errors.push('MCP Server名称只能包含字母、数字、下划线和连字符');
  }

  if (!formData.description.trim()) {
    errors.push('概要不能为空');
  } else if (formData.description.length > 5000) {
    errors.push('概要不能超过5000个字符');
  }

  if (!formData.intro.trim()) {
    errors.push('简要描述不能为空');
  } else if (formData.intro.length > 100) {
    errors.push('简要描述不能超过100个字符');
  }

  if (!formData.tool.name.trim()) {
    errors.push('方法名称不能为空');
  } else if (!validateToolName(formData.tool.name)) {
    errors.push('方法名称只能包含小写字母和下划线');
  } else if (formData.tool.name.length > 100) {
    errors.push('方法名称不能超过100个字符');
  }

  if (!formData.tool.intro.trim()) {
    errors.push('方法描述不能为空');
  } else if (formData.tool.intro.length > 300) {
    errors.push('方法描述不能超过300个字符');
  }

  // 验证properties
  formData.tool.properties.forEach(prop => {
    if (!prop.variable_desc.trim()) {
      errors.push(`参数"${prop.field_label}"的描述不能为空`);
    }
  });

  return errors;
};

export const getVariableType = (fieldType: string): string => {
  switch (fieldType) {
    case 'number':
      return 'number';
    case 'checkbox':
      return 'boolean';
    default:
      return 'string';
  }
};

export const generateComboDescription = (fieldLabel: string, fieldOptions: string): string => {
  try {
    const options = JSON.parse(fieldOptions);
    if (options.values && Array.isArray(options.values)) {
      const valuesList = options.values.join('、');
      return `${fieldLabel}参数，必须从以下选项中取值：${valuesList}`;
    }
  } catch (error) {
    console.error('解析field_options失败:', error);
  }
  return '';
};

// 处理icon图片URL，统一添加或修改图片处理参数
export const processIconUrl = (url: string): string => {
  if (!url || url === 'bizyair') {
    return url;
  }
  // 目标参数
  const targetParams =
    'image_process=format,webp&x-oss-process=image/resize,w_40,m_lfit/format,webp';
  // 检查URL是否已经包含参数
  if (url.includes('image_process=') || url.includes('x-oss-process=')) {
    // 如果已有参数，需要替换width值
    const [baseUrl, paramsStr] = url.split('?');
    if (paramsStr) {
      const newParamsStr = paramsStr.replace(/w_\d+/g, 'w_40');
      return `${baseUrl}?${newParamsStr}`;
    }
    return url;
  } else {
    // 如果没有参数，直接拼接
    return `${url}?${targetParams}`;
  }
};
