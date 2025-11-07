import { NextRequest, NextResponse } from 'next/server';

const COMFY_API_URL = 'https://comfy.bizyair.cn/upload/mask';
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

export async function POST(request: NextRequest) {
  try {
    // 检查 Content-Length（在读取前拦截超大请求）
    const contentLength = request.headers.get('content-length');
    if (contentLength) {
      const size = parseInt(contentLength, 10);
      if (size > MAX_FILE_SIZE) {
        console.warn(`⚠️ 拒绝超大遮罩上传请求: ${(size / 1024 / 1024).toFixed(2)}MB`);
        return NextResponse.json(
          {
            success: false,
            error: '文件过大',
            message: `请求大小 ${(size / 1024 / 1024).toFixed(2)}MB 超过 15MB 限制`,
            receivedSize: size,
            maxSize: MAX_FILE_SIZE,
          },
          {
            status: 413,
            headers: {
              Connection: 'close',
            },
          }
        );
      }
    }

    // 获取 cookie header 并处理认证
    const cookieHeader = request.headers.get('cookie');
    let finalCookieHeader = cookieHeader || '';

    // 如果没有 bizy_token 但有 auth_token，从 auth_token 提取并添加 bizy_token
    if (
      cookieHeader &&
      !cookieHeader.includes('bizy_token') &&
      cookieHeader.includes('auth_token')
    ) {
      const authTokenMatch = cookieHeader.match(/auth_token=([^;]+)/);
      if (authTokenMatch) {
        finalCookieHeader = `${cookieHeader}; bizy_token=${authTokenMatch[1]}`;
      }
    }

    // 获取 FormData
    const formData = await request.formData();

    // 转发请求到 ComfyUI 后端
    const headers: HeadersInit = {
      'User-Agent': 'Mozilla/5.0 BizyHome MaskEditor',
      'comfy-user': '', // ComfyUI 需要这个 header
    };

    // 转发处理后的 cookie（包含 bizy_token）
    if (finalCookieHeader) {
      headers['cookie'] = finalCookieHeader;
    }

    const response = await fetch(COMFY_API_URL, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ComfyUI upload-mask error:', response.status, errorText);
      return NextResponse.json(
        {
          success: false,
          error: `上传遮罩失败: ${response.status}`,
          details: errorText,
        },
        { status: response.status }
      );
    }

    const result = await response.json();

    // 返回格式: { name, subfolder, type }
    // 拼接最终 URL: ${subfolder}/${name}
    const imageUrl = result.subfolder ? `${result.subfolder}/${result.name}` : result.name;

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        url: imageUrl,
      },
    });
  } catch (error: any) {
    console.error('Upload mask error:', error);
    return NextResponse.json(
      {
        success: false,
        error: '上传遮罩失败',
        message: error?.message || '未知错误',
      },
      { status: 500 }
    );
  }
}
