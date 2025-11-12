import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { searchService, VideoSearchResponse } from '../../services/searchService';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Search, Clock, RefreshCw, AlertCircle } from 'lucide-react';
import { formatTime } from '../../utils/timeUtils';

interface SearchPanelProps {
  onSeekTo: (timestamp: number) => void;
}

export function SearchPanel({ onSeekTo }: SearchPanelProps) {
  const { currentProject } = useSelector((state: RootState) => state.project);
  const [query, setQuery] = useState('');
  const [searchResponse, setSearchResponse] = useState<VideoSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [reindexing, setReindexing] = useState(false);

  const handleSearch = async () => {
    if (!query.trim() || !currentProject) return;
    
    setLoading(true);
    try {
      const response = await searchService.searchVideo({
        query: query.trim(),
        maxResults: 20
      });
      setSearchResponse(response);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReindex = async () => {
    if (!currentProject) return;
    
    setReindexing(true);
    try {
      await searchService.reindexVideo({
        videoFileName: 'video.mp4' // This should come from project data
      });
      // Re-run search after a delay
      setTimeout(() => {
        handleSearch();
        setReindexing(false);
      }, 5000);
    } catch (error) {
      console.error('Re-indexing failed:', error);
      setReindexing(false);
    }
  };

  const handleResultClick = (result: VideoSearchResponse['results'][0]) => {
    onSeekTo(result.timestamp);
  };

  return (
    <div className="w-80 bg-background border-l border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold mb-3">Search Video</h2>
        <div className="flex gap-2">
          <Input
            placeholder="Describe what you're looking for..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={loading || !query.trim()}>
            <Search className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {loading && (
          <div className="text-center py-8 text-muted-foreground">
            Searching...
          </div>
        )}

        {searchResponse && (
          <div className="space-y-4">
            {!searchResponse.hasGoodResults && searchResponse.message && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-start">
                  <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="text-yellow-800 mb-2">{searchResponse.message}</p>
                    {searchResponse.suggestions && (
                      <div className="text-yellow-700">
                        <p className="font-medium mb-1">Try searching for:</p>
                        <p className="text-xs">{searchResponse.suggestions}</p>
                      </div>
                    )}
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="mt-2" 
                      onClick={handleReindex}
                      disabled={reindexing}
                    >
                      <RefreshCw className={`w-3 h-3 mr-1 ${reindexing ? 'animate-spin' : ''}`} />
                      {reindexing ? 'Re-indexing...' : 'Enhanced Re-index'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
            
            {searchResponse.results.length > 0 && (
              <div className="space-y-3">
                {searchResponse.results.map((result, index) => (
                  <div
                    key={index}
                    className="cursor-pointer hover:bg-muted rounded-lg p-3 transition-colors"
                    onClick={() => handleResultClick(result)}
                  >
                    <div className="aspect-video bg-muted rounded overflow-hidden mb-2">
                      <img
                        src={result.frameUrl}
                        alt={`Frame at ${formatTime(result.timestamp)}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTime(result.timestamp)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {Math.round(result.similarity * 100)}% match
                      </div>
                    </div>
                    {result.context && (
                      <div 
                        className="text-xs text-muted-foreground line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: result.context }}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!loading && searchResponse && searchResponse.results.length === 0 && query && (
          <div className="text-center py-8 text-muted-foreground">
            No results found for "{query}"
          </div>
        )}

        {!query && (
          <div className="text-center py-8 text-muted-foreground">
            Enter a search query to find specific scenes in your video
          </div>
        )}
      </div>
    </div>
  );
}