import { NextResponse } from 'next/server'
import { apiClient } from '@/lib/apiClient';

export async function PUT(request: Request, context: any) {
    const params = await context.params;
    const task_id = params?.task_id as number;
    apiClient.setApiKey(request.headers.get('Authorization') as string)
    const res = await apiClient.interruptTask({task_id})
    return NextResponse.json(res);
}
