import { NextRequest, NextResponse } from 'next/server';
import { ErrorNoSmg } from '@/lib/errorHandler';

export async function GET(request: NextRequest) {
  try {
    // 获取查询参数
    const searchParams = request.nextUrl.searchParams;
    const month = searchParams.get('month');
    const apiKey = searchParams.get('api_key');

    // 验证月份参数
    if (!month || !month.match(/^\d{4}-\d{2}$/)) {
      return NextResponse.json({
        success: false,
        error: {
          code: 1001,
          message: 'INVALID_MONTH_PARAM',
          any: '月份参数无效，应为 YYYY-MM 格式'
        }
      }, { status: 400 });
    }

    // 解析年月
    const [year, monthNum] = month.split('-').map(Number);
    
    // 构建模拟数据 - 实际项目中会从数据库或其他服务获取
    const mockData = generateMockMonthData(year, monthNum);

    // 返回成功响应
    return NextResponse.json({
      success: true,
      data: mockData.data,
      total: mockData.total
    });
  } catch (error) {
    console.error('获取月度账单失败:', error);
    // 返回错误响应
    return NextResponse.json({
      success: false,
      error: {
        code: 500,
        message: 'INTERNAL_SERVER_ERROR',
        any: '服务器内部错误'
      }
    }, { status: 500 });
  }
}

// 生成模拟数据的辅助函数
function generateMockMonthData(year: number, month: number) {
  // 获取该月的天数
  const daysInMonth = new Date(year, month, 0).getDate();
  
  // 生成每天的数据
  const data = Array.from({ length: daysInMonth }, (_, i) => ({
    time: `${i + 1}日`,
    charge_amount: Math.floor(Math.random() * 20) + 5,  // 5-25之间的随机数
    gift_amount: Math.floor(Math.random() * 15) + 2     // 2-17之间的随机数
  }));
  
  return {
    data,
    total: data.length
  };
} 