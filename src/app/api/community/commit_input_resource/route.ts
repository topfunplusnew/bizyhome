import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'
export async function POST(request: Request) {
  const body = await request.json()
  apiClient.setApiKey(request.headers.get('Authorization') as string)
  const data = await apiClient.commitInputResource(body)
  return NextResponse.json({ success: true, data })
}