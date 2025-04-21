import { NextResponse } from 'next/server';
// import { headers } from 'next/headers';
// import geoip from 'geoip-lite';

// export async function GET() {
//   try {
//     const headersList = await headers();
//     const forwardedFor = headersList.get('x-forwarded-for') || '';
//     const ip = forwardedFor.split(',')[0].trim() || '8.8.8.8';

//     const geo = geoip.lookup(ip);
    
//     if (!geo) {
//       // throw new Error('Location information not available');
//       return NextResponse.json({
//         success: false,
//         error: 'Location information not available'
//       }, { status: 500 });
//     }

//     const isChina = geo.country === 'CN';
    
//     return NextResponse.json({
//       success: true,
//       data: {
//         isChina,
//         country: geo.country,
//         countryCode: geo.country,
//         region: geo.region,
//         city: geo.city,
//         timezone: geo.timezone
//       }
//     });
//   } catch (error: any) {
//     return NextResponse.json({
//       success: false,
//       error: 'Failed to detect location'
//     }, { status: 500 });
//   }
// } 

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      isChina: false,
      country: 'US',
      countryCode: 'US',
      region: 'CA',
      city: 'San Francisco',
      timezone: 'America/Los_Angeles'
    }
  });
}