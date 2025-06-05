import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sha256 = searchParams.get('sha256')
  const type = searchParams.get('type')
  apiClient.setApiKey(request.headers.get('Authorization') as string)
  const { data } = await apiClient.sign(sha256 as string, type as string)
  return NextResponse.json({ success: true, data: data })
}