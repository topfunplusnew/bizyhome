import { apiClient } from '@/lib/apiClient'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {

  const Authorization = request.headers.get('Authorization')
  apiClient.setApiKey(Authorization as string)
  const dictData = await apiClient.getDataDict()
  return NextResponse.json({ data: dictData.data })
}