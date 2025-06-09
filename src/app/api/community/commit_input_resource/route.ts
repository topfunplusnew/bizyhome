import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'

export async function POST(request: Request) {
  const body = await request.json()
  apiClient.setApiKey(request.headers.get('Authorization') as string)
  const data = await apiClient.commitInputResource(body)
  
  return new NextResponse(JSON.stringify({ success: true, data }), {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Content-Type': 'application/json'
    }
  })
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    }
  })
}