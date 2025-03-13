import { apiClient } from '@/lib/apiClient'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// 错误码定义
const ERRNO = {
  INVALID_QUERY_MODE: 1001
}

export async function POST(request: Request) {
  const cookieStore = await cookies()
  console.log('API Request:', request.headers.get("Cookie"))
  console.log('API Request:', request.headers.get("cookie"))
  console.log('API Request:', cookieStore.get('auth_token'))
  console.log('API Request:', cookieStore.get('auth_token')?.value)
  try {
    // 解析查询参数
    const url = new URL(request.url)
    const mode = url.searchParams.get('mode')
    const current = parseInt(url.searchParams.get('current') || '1', 10)
    const pageSize = parseInt(url.searchParams.get('page_size') || '10', 10)

    // 验证模式参数
    const validModes = ['my', 'my_fork', 'publicity', 'official']
    if (!mode || !validModes.includes(mode)) {
      return NextResponse.json(
        { error: 'Invalid query mode', errno: ERRNO.INVALID_QUERY_MODE },
        { status: 400 }
      )
    }
    // 解析请求体
    const body = await request.json()
    const {
      keyword = '',
      model_types = [],
      base_models = [],
      sort = ''
    } = body

    // 路由处理逻辑
    let result
    switch (mode) {
      case 'my':
      case 'my_fork':
        result = await apiClient.queryModels(mode, current, pageSize, keyword, model_types, base_models, sort)
        break
      case 'publicity':
        result = await apiClient.queryCommunityModels(current, pageSize, keyword, model_types, base_models, sort)
        break
      case 'official':
        result = await apiClient.queryOfficialModels(current, pageSize, keyword, model_types, base_models, sort)
        break
    }

    return NextResponse.json({ data: result?.data })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error', errno: 500 },
      { status: 500 }
    )
  }
}