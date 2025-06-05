import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient';

export async function POST(request: Request) {
    const payload = await request.json();
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const res = await apiClient.createComfyTask(payload)
    return NextResponse.json(res);
}
