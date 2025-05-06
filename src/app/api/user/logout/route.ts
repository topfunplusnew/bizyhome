import { NextResponse } from 'next/server';
import { apiClient } from '@/lib/apiClient';

/**
 * 登出接口 - 移除用户认证令牌
 * @route POST /api/user/logout
 * @access 公开
 */
export async function POST() {
  try {
    // 创建响应
    const response = NextResponse.json({
      code: 200,
      message: '登出成功',
      data: null
    });
    
    // 通过设置过期的cookie来清除auth_token
    apiClient.setApiKey(null);
    
    return response;
  } catch (error) {
    console.error('登出失败:', error);
    
    // 返回错误响应
    return NextResponse.json({
      code: 500,
      message: '登出失败，服务器错误',
      data: null
    }, { status: 500 });
  }
}

/**
 * 登出接口 - GET方法支持
 * @route GET /api/user/logout
 * @access 公开
 */
export async function GET() {
  return POST();
}
