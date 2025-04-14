import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * 获取用户信息的API路由
 * 从后端API获取用户详细信息
 */
export async function GET(request: NextRequest) {
  try {
    console.log("用户信息API：开始处理请求...");
    
    // 获取会话令牌
    const sessionToken = request.cookies.get('session')?.value;
    const authToken = request.cookies.get('auth_token')?.value;
    const bearerToken = request.cookies.get('bearer_token')?.value;
    
    // 尝试从Authorization头获取令牌
    const authHeader = request.headers.get('Authorization');
    let headerToken = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      headerToken = authHeader.substring(7);
    }
    
    // 使用找到的第一个有效令牌
    const token = sessionToken || authToken || bearerToken || headerToken;
    
    if (!token) {
      return NextResponse.json({
        success: false,
        message: "会话无效或已过期，请重新登录"
      }, { status: 401 });
    }
    
    try {
      // 尝试解码令牌中的用户数据
      const userData = JSON.parse(Buffer.from(token, 'base64').toString());
      
      // 返回用户信息
      return NextResponse.json({
        success: true,
        message: "获取用户信息成功",
        data: userData
      });
    } catch (parseError) {
      console.error("用户信息API：无法解析令牌数据", parseError);
      return NextResponse.json({
        success: false,
        message: "会话数据无效，请重新登录"
      }, { status: 401 });
    }
  } catch (error) {
    console.error("用户信息API：处理错误", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return NextResponse.json({
      success: false,
      message: `处理用户信息请求时出错: ${errorMessage}`
    }, { status: 500 });
  }
}

/**
 * 创建错误响应
 */
function createErrorResponse(message: string, status: number, clearCookies: boolean = false) {
  const response = NextResponse.json(
    { success: false, message },
    { status }
  );
  
  // 如果需要，清除所有认证相关Cookie
  if (clearCookies) {
    const cookieOptions = {
      httpOnly: true,
      path: '/',
      maxAge: 0,
      sameSite: 'lax' as const
    };
    
    ['session', 'auth_token', 'bearer_token', 'token'].forEach(name => {
      response.cookies.set(name, '', cookieOptions);
    });
    
    console.log('已清除所有会话Cookie');
  }
  
  return response;
} 