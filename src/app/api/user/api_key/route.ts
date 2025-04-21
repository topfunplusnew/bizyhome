import { NextRequest, NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';
import { createResponse, createErrorResponse, withAuth } from '@/lib/routeHandler';
import { ErrorNoSmg } from '@/lib/errorHandler';

// 获取API密钥列表
export const GET = withAuth(async (req: NextRequest) => {
  try {
    const url = new URL(req.url);
    const current = parseInt(url.searchParams.get('current') || '1');
    const pageSize = parseInt(url.searchParams.get('page_size') || '10');

    const response = await apiClient.getApiKeys(current, pageSize);
    console.log('--------------------------------');
    
    console.log(response,'获取API密钥列表');
    
    if (response.success) {
      return createResponse(response.data);
    } else {
      // 判断错误类型并提取code
      const errorCode = response.error instanceof ErrorNoSmg 
        ? response.error.code 
        : 'GET_API_KEYS_ERROR';
      
      return createErrorResponse(
        '获取API密钥列表失败',
        errorCode,
        response.error,
        500
      );
    }
  } catch (error) {
    console.error('获取API密钥列表错误:', error);
    return createErrorResponse(
      error instanceof Error ? error.message : '获取API密钥列表失败',
      'GET_API_KEYS_ERROR',
      null,
      500
    );
  }
});

// 创建新的API密钥
export const POST = withAuth(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const description = body.description || '';

    const response = await apiClient.createApiKey(description);
    
    if (response.success) {
      return createResponse(response.data);
    } else {
      // 判断错误类型并提取code
      const errorCode = response.error instanceof ErrorNoSmg 
        ? response.error.code 
        : 'CREATE_API_KEY_ERROR';
      
      return createErrorResponse(
        '创建API密钥失败',
        errorCode,
        response.error,
        500
      );
    }
  } catch (error) {
    console.error('创建API密钥错误:', error);
    return createErrorResponse(
      error instanceof Error ? error.message : '创建API密钥失败',
      'CREATE_API_KEY_ERROR',
      null,
      500
    );
  }
}); 