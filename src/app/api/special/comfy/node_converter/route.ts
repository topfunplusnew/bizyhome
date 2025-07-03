import { NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(request: Request) {
    try {
        const workflowData = await request.json();

        const iframeSrc = request.headers.get('X-Iframe-Src') || '';
        const baseUrl = iframeSrc ? new URL(iframeSrc).origin : 'https://comfy.bizyair.cn';
        const comfyUrl = `${baseUrl}/bizyair/node_converter`;
        const response = await axios.post(comfyUrl, workflowData, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        return NextResponse.json({
            code: 20000,
            data: response.data
        });
    } catch (error: any) {
        return NextResponse.json({
            code: 500,
            message: "转换失败: " + (error.response?.data?.message || error.message),
            error: true
        }, { status: 500 });
    }
} 