import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import geoip from 'geoip-lite';

export async function GET() {
  try {
    const headersList = await headers();
    const forwardedFor = headersList.get('x-forwarded-for') || '';
    const ip = forwardedFor.split(',')[0].trim() || '8.8.8.8';

    const geo = geoip.lookup(ip);
    
    if (!geo) {
      throw new Error('Location information not available');
    }

    const isChina = geo.country === 'CN';
    
    return NextResponse.json({
      success: true,
      data: {
        isChina,
        country: geo.country,
        countryCode: geo.country,
        region: geo.region,
        city: geo.city,
        timezone: geo.timezone
      }
    });
  } catch (error: any) {
    console.error('Geo detection error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to detect location'
    }, { status: 500 });
  }
} 