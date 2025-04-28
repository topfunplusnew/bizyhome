import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';

/**
 * GET 请求处理函数 - 获取模型版本的工作流JSON下载URL
 * 
 * @param request - 请求对象
 * @param context - 上下文对象，包含路由参数
 * @returns 响应对象，包含可下载JSON的URL
 */
export async function GET(
  request: NextRequest,
  context: any
) {
  const params = await context.params;
  const modelVersionId = parseInt(params.modelId);
  
  // 检查model_version_id是否合法
  if (!modelVersionId || modelVersionId <= 0) {
    return NextResponse.json({
      code: 400,
      message: "无效的模型版本ID"
    }, { status: 400 });
  }

  const sign = params.sign;
  if (!sign) {
    return NextResponse.json({
      code: 400,
      message: "无效的签名"
    }, { status: 400 });
  }

  // 获取下载URL
  const { data: urlData, error } = await apiClient.getDownloadUrl(sign, modelVersionId);
  // console.log(urlData, error);
  if (error || !urlData || !urlData.data || !urlData.data.url) {
    return NextResponse.json({
      code: 500,
      message: "获取下载URL失败",
      error
    }, { status: 500 });
  }

  // 直接返回下载URL，而不是获取并解析内容
  return NextResponse.json({ 
    code: 0, 
    data: {
      url: urlData.data.url
    }
  });
}
