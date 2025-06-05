// 模型类型选项
export const fetchModelTypes = async () => {
  // 这里可以替换为实际的API调用
  // const response = await fetch('/api/model-types');
  // return await response.json();
  
  // 模拟API响应
  return [
    { value: "text", label: "文本模型" },
    { value: "image", label: "图像模型" },
    { value: "audio", label: "音频模型" },
    { value: "video", label: "视频模型" },
    { value: "3d", label: "3D模型" },
    { value: "multimodal", label: "多模态模型" }
  ];
};

// 基础模型选项
export const fetchBaseModels = async () => {
  // 这里可以替换为实际的API调用
  // const response = await fetch('/api/base-models');
  // return await response.json();
  
  // 模拟API响应
  return [
    { value: "llama2", label: "Llama 2" },
    { value: "llama3", label: "Llama 3" },
    { value: "mistral", label: "Mistral" },
    { value: "qwen", label: "通义千问" },
    { value: "glm", label: "智谱GLM" },
    { value: "baichuan", label: "百川" },
    { value: "other", label: "其他" }
  ];
};

// 获取支持的语言选项
export const fetchLanguages = async () => {
  // 这里可以替换为实际的API调用
  // const response = await fetch('/api/languages');
  // return await response.json();
  
  // 模拟API响应
  return [
    { value: "zh", label: "中文" },
    { value: "en", label: "英文" },
    { value: "ja", label: "日文" },
    { value: "ko", label: "韩文" },
    { value: "fr", label: "法文" },
    { value: "de", label: "德文" },
    { value: "es", label: "西班牙文" },
    { value: "ru", label: "俄文" },
    { value: "pt", label: "葡萄牙文" },
    { value: "it", label: "意大利文" },
    { value: "ar", label: "阿拉伯文" }
  ];
};

// 获取模型标签选项
export const fetchModelTags = async () => {
  // 这里可以替换为实际的API调用
  // const response = await fetch('/api/model-tags');
  // return await response.json();
  
  // 模拟API响应
  return [
    { value: "nlp", label: "自然语言处理" },
    { value: "vision", label: "计算机视觉" },
    { value: "audio", label: "语音识别" },
    { value: "multimodal", label: "多模态" },
    { value: "generation", label: "生成式AI" },
    { value: "rag", label: "检索增强生成" },
    { value: "agent", label: "智能代理" },
    { value: "opensource", label: "开源模型" },
    { value: "fine-tuned", label: "微调模型" },
    { value: "instruction", label: "指令模型" },
    { value: "chat", label: "对话模型" }
  ];
}; 