'use client';

import Image from 'next/image';
import type { NormalizedVideo } from '@/lib/types';
import { useState } from 'react';

interface VideoCardProps {
  video: NormalizedVideo;
}

export default function VideoCard({ video }: VideoCardProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDownload = async (e: React.MouseEvent) => {
    // For Pexels, direct download works fine
    if (video.provider === 'pexels') {
      return; // Let the default anchor behavior work
    }

    // For Pixabay, we need to force download
    if (video.provider === 'pixabay') {
      e.preventDefault();
      if (!video.downloadUrl || isDownloading) return;

      setIsDownloading(true);
      try {
        // Fetch the video file
        const response = await fetch(video.downloadUrl);
        if (!response.ok) {
          throw new Error('Failed to fetch video file');
        }

        // Create a blob from the response
        const blob = await response.blob();
        
        // Create a temporary URL for the blob
        const blobUrl = URL.createObjectURL(blob);
        
        // Create a temporary anchor element and trigger download
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `pixabay_video_${video.id}.mp4`;
        document.body.appendChild(link);
        link.click();
        
        // Clean up
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      } catch (error) {
        console.error('Download failed:', error);
        // Fallback: open in new tab if download fails
        window.open(video.downloadUrl, '_blank');
      } finally {
        setIsDownloading(false);
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <a href={video.url} target="_blank" rel="noopener noreferrer" className="block">
        <div className="relative aspect-video bg-gray-200">
          <Image
            src={video.thumbnail}
            alt={`${video.provider} video`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
          <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
            {formatDuration(video.duration)}
          </div>
          <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded uppercase">
            {video.provider}
          </div>
        </div>
        <div className="p-4">
          <div className="text-sm text-gray-600 mb-1">
            {video.width} × {video.height}
          </div>
          <div className="text-xs text-gray-500">
            License: {video.license}
          </div>
        </div>
      </a>
      <div className="px-4 pb-4">
        <a
          href={video.downloadUrl}
          onClick={handleDownload}
          target={video.provider === 'pexels' ? '_blank' : undefined}
          rel="noopener noreferrer"
          className={`block w-full text-center py-2 bg-gray-800 hover:bg-gray-900 text-white rounded text-sm transition-colors font-medium ${isDownloading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isDownloading ? 'Downloading...' : 'Download'}
        </a>
      </div>
    </div>
  );
}

