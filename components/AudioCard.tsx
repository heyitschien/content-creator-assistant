'use client';

import type { NormalizedAudio } from '@/lib/types';
import { useState } from 'react';

interface AudioCardProps {
  audio: NormalizedAudio;
}

export default function AudioCard({ audio }: AudioCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const stripHtml = (html: string) => {
    if (!html) return '';
    // Create a temporary div element to parse HTML
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    // Get text content and clean up extra whitespace
    return tmp.textContent || tmp.innerText || '';
  };

  const handlePlay = () => {
    if (audioElement) {
      audioElement.pause();
      setAudioElement(null);
      setIsPlaying(false);
    } else {
      const audioPlayer = new Audio(audio.previewUrl);
      audioPlayer.play();
      audioPlayer.onended = () => {
        setIsPlaying(false);
        setAudioElement(null);
      };
      setAudioElement(audioPlayer);
      setIsPlaying(true);
    }
  };

  const handleDownload = async () => {
    if (!audio.downloadUrl || isDownloading) return;

    setIsDownloading(true);
    try {
      // Use proxy API route to force download (avoids CORS and preview page)
      const proxyUrl = `/api/download-audio?url=${encodeURIComponent(audio.downloadUrl)}`;
      
      const response = await fetch(proxyUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch audio file');
      }

      // Create a blob from the response
      const blob = await response.blob();
      
      // Create a temporary URL for the blob
      const blobUrl = URL.createObjectURL(blob);
      
      // Create a temporary anchor element and trigger download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${audio.name.replace(/[^a-z0-9]/gi, '_')}.mp3`;
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback: open in new tab if download fails
      window.open(audio.downloadUrl, '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-start gap-4">
        <button
          onClick={handlePlay}
          className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
            </svg>
          )}
        </button>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg mb-1 truncate">{audio.name}</h3>
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">{stripHtml(audio.description)}</p>
          <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
            <span>{formatDuration(audio.duration)}</span>
            <span>by {audio.username}</span>
          </div>
          <div className="flex flex-wrap gap-1 mb-2">
            {audio.tags.slice(0, 5).map((tag, idx) => (
              <span key={idx} className="px-2 py-1 bg-gray-200 text-gray-800 text-xs rounded font-medium">
                {tag}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-3">
            <button
              onClick={handleDownload}
              disabled={isDownloading || !audio.downloadUrl}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-900 text-white rounded text-sm transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isDownloading ? 'Downloading...' : 'Download'}
            </button>
            <a
              href={audio.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:underline"
            >
              View on Freesound →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

