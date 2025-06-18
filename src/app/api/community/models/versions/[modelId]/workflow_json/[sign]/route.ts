import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
// import axios from 'axios';

/**
 * GET 请求处理函数 - 获取模型版本的工作流JSON内容
 * 
 * @param request - 请求对象
 * @param context - 上下文对象，包含路由参数
 * @returns 响应对象，包含工作流JSON内容
 */
export async function GET(
  request: NextRequest,
  context: any
) {
  const params = await context.params;
  const modelVersionId = parseInt(params.modelId);
  apiClient.setApiKey(request.headers.get('Authorization') as string)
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
  const data = await apiClient.getDownloadUrl(sign, modelVersionId);
  
  
  return NextResponse.json(data);
  // try {
  //   // 获取下载URL
  //   const result = await apiClient.getDownloadUrl(sign, modelVersionId);
    
  //   if (!result.success || !result.data || !result.data.data || !result.data.data.url) {
  //     return NextResponse.json({
  //       code: 500,
  //       message: "获取下载链接失败"
  //     }, { status: 500 });
  //   }
    
  //   const url = result.data.data.url;
    
  //   // 请求该URL，获取文件内容
  //   const jsonResponse = await axios.get(url);
  //   if (jsonResponse.status !== 200) {
  //     return NextResponse.json({
  //       code: 500,
  //       message: "获取工作流JSON失败"
  //     }, { status: 500 });
  //   }
  //   console.log(jsonResponse.data);
  //   // 返回JSON内容
  //   return NextResponse.json({
  //     code: 200,
  //     data: jsonResponse.data
  //   });
  // } catch (error) {
  //   console.error('Error fetching workflow JSON:', error);
  //   return NextResponse.json({
  //     code: 500,
  //     message: "获取工作流JSON失败"
  //   }, { status: 500 });
  // }
}
