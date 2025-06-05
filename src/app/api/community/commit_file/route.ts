import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'
export async function POST(request: Request) {
  const body = await request.json()
  apiClient.setApiKey(request.headers.get('Authorization') as string)
  const { data } = await apiClient.commitFile(body.sha256sum, body.objectKey, body.md5Hash, body.type)
  return NextResponse.json({ success: true, data: data })
}