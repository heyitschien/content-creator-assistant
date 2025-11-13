'use client';

import Image from 'next/image';
import type { NormalizedImage } from '@/lib/types';
import { useState } from 'react';

interface ImageCardProps {
  image: NormalizedImage;
}

export default function ImageCard({ image }: ImageCardProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!image.downloadUrl || isDownloading) return;

    setIsDownloading(true);
    try {
      // Fetch the image file
      const response = await fetch(image.downloadUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch image file');
      }

      // Create a blob from the response
      const blob = await response.blob();
      
      // Determine file extension from content type or URL
      const contentType = response.headers.get('content-type') || '';
      let extension = 'jpg';
      if (contentType.includes('png')) {
        extension = 'png';
      } else if (contentType.includes('webp')) {
        extension = 'webp';
      } else if (image.downloadUrl.includes('.png')) {
        extension = 'png';
      } else if (image.downloadUrl.includes('.webp')) {
        extension = 'webp';
      }
      
      // Create a temporary URL for the blob
      const blobUrl = URL.createObjectURL(blob);
      
      // Create a temporary anchor element and trigger download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${image.provider}_image_${image.id}.${extension}`;
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback: open in new tab if download fails
      window.open(image.downloadUrl, '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <a href={image.url} target="_blank" rel="noopener noreferrer" className="block">
        <div className="relative bg-gray-200" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
          <Image
            src={image.thumbnail}
            alt={`${image.provider} image`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
          <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded uppercase">
            {image.provider}
          </div>
        </div>
        <div className="p-4">
          <div className="text-sm text-gray-600 mb-1">
            {image.width} × {image.height}
          </div>
          {image.photographer && (
            <div className="text-xs text-gray-500 mb-1">
              Photo by{' '}
              {image.photographerUrl ? (
                <a
                  href={image.photographerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {image.photographer}
                </a>
              ) : (
                image.photographer
              )}
            </div>
          )}
          <div className="text-xs text-gray-500">
            License: {image.license}
          </div>
        </div>
      </a>
      <div className="px-4 pb-4">
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className={`block w-full text-center py-2 bg-gray-800 hover:bg-gray-900 text-white rounded text-sm transition-colors font-medium ${isDownloading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isDownloading ? 'Downloading...' : 'Download'}
        </button>
      </div>
    </div>
  );
}

