import { NextResponse } from 'next/server'
import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const url = new URL(request.url)

  console.log('--------------------------------')
  console.log(`${process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/x/v1', '')}${request.nextUrl.pathname.replace('/api', '')}${url.search}`)
  console.log('--------------------------------')
  try {
    // 获取原始响应
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL?.replace('/x/v1', '')}${request.nextUrl.pathname.replace('/api', '')}${url.search}`, {
      headers: {
        'Cookie': decodeURIComponent(request.headers.get('cookie') || '') || '',
      }
    })
    
    // 检查内容类型
    const contentType = res.headers.get('content-type') || ''
    
    let responseData
    
    // 获取set-cookie头
    const setCookieHeader = decodeURIComponent(res.headers.get('set-cookie') || '') || ''
    
    // 获取当前请求的所有cookie
    const cookieHeader = decodeURIComponent(request.headers.get('cookie') || '') || ''
    
    // 如果是JSON格式，解析JSON
    if (contentType.includes('application/json')) {
      responseData = await res.json()
    } else {
      // 否则作为文本处理
      const text = await res.text()
      responseData = { 
        htmlContent: text.substring(0, 500) + '...' // 只返回HTML的前500个字符作为示例
      }
    }
    
    // 返回包含cookie信息的响应
    return NextResponse.json({ 
      data: responseData,
      status: res.status,
      statusText: res.statusText,
      cookies: {
        current: cookieHeader,
        setCookie: setCookieHeader
      }
    })
  } catch (error) {
    console.error('处理回调错误:', error)
    return NextResponse.json({ 
      error: '处理回调时出错', 
      message: (error as Error).message 
    }, { status: 500 })
  }
}

