'use client';

import type { SearchResults } from '@/lib/types';
import VideoCard from './VideoCard';
import AudioCard from './AudioCard';

interface ResultsGridProps {
  results: SearchResults;
}

export default function ResultsGrid({ results }: ResultsGridProps) {
  const allVideos = [...results.videos.pexels, ...results.videos.pixabay];
  const hasResults = allVideos.length > 0 || results.audio.length > 0;

  if (!hasResults) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No results found for &quot;{results.query}&quot;</p>
        <p className="text-gray-400 text-sm mt-2">Try a different search term</p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      {results.cached && (
        <div className="mb-4 text-sm text-gray-500 text-center">
          Showing cached results
        </div>
      )}

      {/* Videos Section */}
      {allVideos.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-4 text-gray-900">Videos ({allVideos.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </div>
      )}

      {/* Audio Section */}
      {results.audio.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4 text-gray-900">Sound Effects ({results.audio.length})</h2>
          <div className="grid grid-cols-1 gap-4">
            {results.audio.map((audio) => (
              <AudioCard key={audio.id} audio={audio} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

