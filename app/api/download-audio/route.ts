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

    // Get the file as a blob
    const blob = await response.blob();
    
    // Get filename from URL or use default
    const urlPath = new URL(url).pathname;
    const filename = urlPath.split('/').pop() || 'audio.mp3';

    // Return the file with proper headers for download
    return new NextResponse(blob, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': blob.size.toString(),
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

