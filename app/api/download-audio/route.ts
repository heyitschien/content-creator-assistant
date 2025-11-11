import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json(
      { error: 'URL parameter is required' },
      { status: 400 }
    );
  }

  try {
    // Fetch the audio file from Freesound CDN
    const response = await fetch(url, {
      headers: {
        'Referer': 'https://freesound.org/',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.statusText}`);
    }

    // Get filename from URL
    const urlPath = new URL(url).pathname;
    const filename = urlPath.split('/').pop() || 'audio.mp3';

    // Stream the response directly instead of waiting for entire blob
    // This makes downloads start immediately
    return new NextResponse(response.body, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-cache',
        // Forward content-length if available
        ...(response.headers.get('content-length') && {
          'Content-Length': response.headers.get('content-length')!,
        }),
      },
    });
  } catch (error) {
    console.error('Download proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    );
  }
}

