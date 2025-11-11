'use client';

import Image from 'next/image';
import type { NormalizedVideo } from '@/lib/types';

interface VideoCardProps {
  video: NormalizedVideo;
}

export default function VideoCard({ video }: VideoCardProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center py-2 bg-gray-800 hover:bg-gray-900 text-white rounded text-sm transition-colors font-medium"
        >
          Download
        </a>
      </div>
    </div>
  );
}

