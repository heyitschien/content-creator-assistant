'use client';

import { useState } from 'react';
import SearchBar from '@/components/SearchBar';
import LoadingState from '@/components/LoadingState';
import ErrorMessage from '@/components/ErrorMessage';
import ImageCard from '@/components/ImageCard';
import Navigation from '@/components/Navigation';
import type { ImageSearchResults } from '@/lib/types';

export default function ImagesPage() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ImageSearchResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch(`/api/search-images?q=${encodeURIComponent(searchQuery)}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Search failed: ${response.statusText}`);
      }

      const data = await response.json();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const allImages = results ? [...results.images.pexels, ...results.images.pixabay] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 text-gray-900">Stock Images</h1>
          <p className="text-gray-600 text-lg">
            Search free stock images from Pexels and Pixabay
          </p>
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          onSearch={handleSearch}
          loading={loading}
        />

        {loading && <LoadingState />}
        {error && <ErrorMessage message={error} />}
        
        {results && !loading && (
          <div className="mt-8">
            {results.cached && (
              <div className="mb-4 text-sm text-gray-500 text-center">
                Showing cached results
              </div>
            )}

            {allImages.length > 0 ? (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-gray-900">Images ({allImages.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {allImages.map((image) => (
                    <ImageCard key={image.id} image={image} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No results found for &quot;{results.query}&quot;</p>
                <p className="text-gray-400 text-sm mt-2">Try a different search term</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

