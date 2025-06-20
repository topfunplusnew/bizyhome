import { NextResponse } from 'next/server'

import { apiClient } from '@/lib/apiClient'


export async function POST(req: Request) {
  
  const Authorization = req.headers.get('Authorization')
  apiClient.setApiKey(Authorization as string)

  const body = await req.json()

  const data = await apiClient.commitBizyModel(body)

  return NextResponse.json({ success: true, data })
}

// 获取模型列表
export async function GET(req: Request) {
  const Authorization = req.headers.get('Authorization')
  apiClient.setApiKey(Authorization as string)

  const data = await apiClient.getBizyModels()

  return NextResponse.json({ success: true, data })
}
