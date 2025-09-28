import { NextResponse } from 'next/server';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const t = searchParams.get('t');
  const res = await fetch(`https://storage.bizyair.cn/config/comfyagent_node_config.json?t=${t}`);
  const data = await res.json();
  if (data) {
    return NextResponse.json(
      {
        code: 20000,
        data,
      },
      { headers: corsHeaders }
    );
  } else {
    return NextResponse.json(
      {
        code: 500,
        message: '获取ComfyAgent节点配置失败',
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
