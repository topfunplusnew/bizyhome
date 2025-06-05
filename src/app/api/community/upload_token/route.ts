import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient'
export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const filename = searchParams.get('file_name')
    const fileType = searchParams.get('file_type')
    const res = await apiClient.getUploadToken(filename as string, fileType as string)
    return NextResponse.json({ success: true, data: res.data })
}