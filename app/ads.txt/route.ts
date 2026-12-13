import { NextResponse } from 'next/server';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET() {
  const rawClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '';
  const publisherId = rawClientId.replace(/^ca-/, '').trim();

  // Google's standardized AdSense certification authority ID
  const content = publisherId
    ? `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`
    : `# Configure NEXT_PUBLIC_ADSENSE_CLIENT_ID (e.g., ca-pub-1234567890123456) to activate ads.txt\n`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
    },
  });
}
