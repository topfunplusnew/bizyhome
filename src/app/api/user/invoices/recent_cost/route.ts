import { NextRequest } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { withAuth, createResponse, extractArrayData } from '@/lib/routeHandler';

async function handler(request: NextRequest) {
  // 获取查询参数
  const searchParams = request.nextUrl.searchParams;
  const apiKey = searchParams.get('api_key') || undefined;
  
  console.log('调用apiClient.getRecentCost获取最近消费记录');
  const response = await apiClient.getRecentCost(apiKey);
  console.log('getRecentCost响应:', JSON.stringify(response).substring(0, 100) + '...');
  
  // 提取并处理数组数据
  const responseData = extractArrayData(response);
  
  // 返回成功响应，包含总数据条数，用于前端分页
  return createResponse({
    data: responseData,
    total: responseData.length || 0
  });
}

export const GET = withAuth(handler); 