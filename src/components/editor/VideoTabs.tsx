import { X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectImportedVideo, removeImportedVideo } from '@/store/editorSlice';
import { useRef } from 'react';

export function VideoTabs() {
  const dispatch = useAppDispatch();
  const { importedVideos, selectedVideoId } = useAppSelector((state) => state.editor);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectVideo = (id: string) => {
    dispatch(selectImportedVideo(id));
  };

  const handleRemoveVideo = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch(removeImportedVideo(id));
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('video:import', { file });
    }
    e.target.value = '';
  };

  return (
    <div className="flex items-center gap-1 p-2 border-t border-border bg-background">
      <Button 
        variant="ghost" 
        size="icon" 
        className="h-7 w-7"
        onClick={() => fileInputRef.current?.click()}
      >
        <Plus className="h-4 w-4" />
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      {importedVideos.map((video) => (
        <div
          key={video.id}
          onClick={() => handleSelectVideo(video.id)}
          className={`flex items-center gap-2 px-3 py-1 rounded text-sm cursor-pointer ${
            selectedVideoId === video.id ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
          }`}
        >
          <span className="text-xs">{video.name}</span>
          {video.transcriptStatus === 'completed' && (
            <span className="text-xs font-mono">A</span>
          )}
          {video.embeddingStatus === 'completed' && (
            <span className="text-xs font-mono">T</span>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={(e) => handleRemoveVideo(video.id, e)}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ))}
    </div>
  );
}
