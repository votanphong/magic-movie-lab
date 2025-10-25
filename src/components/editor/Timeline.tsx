import { Play, Pause, SkipBack, Volume2, Maximize2, Plus, Music, Type, AlertCircle, ZoomIn, ZoomOut, Maximize, Sparkles, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { useVideoUpload } from '@/hooks/useVideoUpload';
import { FrameStrip } from './FrameStrip';
import { useRef } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { togglePlayPause, setCurrentTime } from '@/store/editorSlice';

interface TimelineProps {
  hasMedia: boolean;
}

export function Timeline({ hasMedia }: TimelineProps) {
  const dispatch = useAppDispatch();
  const { currentVideo, isProcessingVideo, isPlaying, currentTime } = useSelector((state: RootState) => state.editor);
  const { processVideo } = useVideoUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const getPlayheadPosition = () => {
    if (!currentVideo || currentVideo.duration === 0) return 0;
    return (currentTime / currentVideo.duration) * 100;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      processVideo(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handlePlayPause = () => {
    if (currentVideo) {
      dispatch(togglePlayPause());
      // Control the actual video element
      const videoElement = document.querySelector('video');
      if (videoElement) {
        if (isPlaying) {
          videoElement.pause();
        } else {
          videoElement.play();
        }
      }
    }
  };

  return (
    <div className="h-64 border-t border-border bg-background flex flex-col">
      {/* Playback controls */}
      <div className="flex items-center justify-center gap-4 py-3 border-b border-border">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <SkipBack className="h-4 w-4" />
        </Button>
        <Button 
          variant="default" 
          size="icon" 
          className="h-10 w-10 rounded-full bg-primary hover:bg-primary/90"
          onClick={handlePlayPause}
          disabled={!currentVideo}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 fill-white" />
          ) : (
            <Play className="h-5 w-5 fill-white" />
          )}
        </Button>
        <span className="text-sm font-medium min-w-[80px] text-center">
          {currentVideo ? `${Math.floor(currentVideo.duration / 60)}:${(currentVideo.duration % 60).toString().padStart(2, '0')} / ${Math.floor(currentVideo.duration / 60)}:${(currentVideo.duration % 60).toString().padStart(2, '0')}` : (hasMedia ? "13:04 / 13:04" : "0:00 / 0:00")}
        </span>
      </div>

      {/* Timeline tracks */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-full p-4">
          {/* Timeline ruler */}
          <div className="relative h-6 mb-2 bg-muted/50 rounded">
            <div className="absolute inset-0 flex items-center justify-between px-2 text-xs text-muted-foreground">
              {[0, 2, 4, 6, 8, 10, 12].map((time) => (
                <span key={time}>{time}:00</span>
              ))}
            </div>
            {currentVideo && (
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                style={{ left: `${getPlayheadPosition()}%` }}
              >
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full" />
              </div>
            )}
          </div>

          {/* Video track */}
          {(hasMedia || currentVideo) && (
            <div className="mb-2 bg-background border border-border rounded-lg overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-1 bg-muted/50">
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <Sparkles className="h-3 w-3" />
                </Button>
                <span className="text-xs font-medium">Video</span>
                {isProcessingVideo && (
                  <span className="text-xs text-muted-foreground">Processing...</span>
                )}
              </div>
              <div className="p-2">
                <div className="relative h-20 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-2 border-primary rounded overflow-hidden">
                  {currentVideo?.frames && currentVideo.frames.length > 0 ? (
                    <FrameStrip frames={currentVideo.frames} duration={currentVideo.duration} />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">
                        {isProcessingVideo ? 'Extracting frames...' : 'No frames available'}
                      </span>
                    </div>
                  )}
                  {currentVideo && (
                    <>
                      <div className="absolute top-1 left-1 bg-black/70 text-white text-xs px-2 py-0.5 rounded">
                        {`${Math.floor(currentVideo.duration / 60)}m ${Math.floor(currentVideo.duration % 60)}s`}
                      </div>
                      <div 
                        className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                        style={{ left: `${getPlayheadPosition()}%` }}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Upload video button */}
          {!currentVideo && !hasMedia && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button 
                variant="ghost" 
                className="w-full justify-start h-10 mb-2 text-muted-foreground hover:bg-muted/50"
                onClick={handleUploadClick}
                disabled={isProcessingVideo}
              >
                <Upload className="h-4 w-4 mr-2" />
                <span className="text-sm">{isProcessingVideo ? 'Processing video...' : '+ Add video'}</span>
              </Button>
            </>
          )}

          {/* Add text track */}
          <Button 
            variant="ghost" 
            className="w-full justify-start h-10 mb-2 text-muted-foreground hover:bg-muted/50"
          >
            <Type className="h-4 w-4 mr-2" />
            <span className="text-sm">+ Add text</span>
          </Button>

          {/* Audio track */}
          <div className="mb-2 bg-background border border-border rounded-lg overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-1 bg-muted/50">
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <Music className="h-3 w-3" />
              </Button>
              <span className="text-xs font-medium">Audio</span>
            </div>
            <div className="p-2">
              <div className="relative h-12 bg-muted/30 border border-border rounded">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs text-muted-foreground">Audio waveform</span>
                </div>
                {currentVideo && (
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
                    style={{ left: `${getPlayheadPosition()}%` }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-border">
        <Alert className="flex-1 mr-4 py-1 px-3 bg-transparent border-0">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs ml-2">
            Your media isn't backed up
          </AlertDescription>
        </Alert>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Maximize className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Global playhead indicator */}
        {currentVideo && (
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 cursor-col-resize z-50"
            style={{ left: `calc(1rem + ${getPlayheadPosition()}% * (100% - 2rem) / 100%)` }}
            onMouseDown={(e) => {
              const rect = e.currentTarget.parentElement!.getBoundingClientRect();
              const handleMouseMove = (e: MouseEvent) => {
                const x = e.clientX - rect.left - 16; // Account for padding
                const percentage = Math.max(0, Math.min(100, (x / (rect.width - 32)) * 100));
                const newTime = (percentage / 100) * currentVideo.duration;
                dispatch(setCurrentTime(newTime));
                const video = document.querySelector('video');
                if (video) video.currentTime = newTime;
              };
              const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
              };
              document.addEventListener('mousemove', handleMouseMove);
              document.addEventListener('mouseup', handleMouseUp);
            }}
          >
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
          </div>
        )}
      </div>
    </div>
  );
}
