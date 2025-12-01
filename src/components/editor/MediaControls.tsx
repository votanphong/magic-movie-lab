import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setPlaying, setCurrentTime } from '@/store/editorSlice';
import { useRef, useEffect, useState } from 'react';

export function MediaControls() {
  const dispatch = useAppDispatch();
  const { isPlaying, currentTime, importedVideos, selectedVideoId } = useAppSelector((state) => state.editor);
  const selectedVideo = importedVideos.find(v => v.id === selectedVideoId);
  const [duration, setDuration] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (selectedVideo && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = canvas.offsetWidth;
      canvas.height = 40;

      ctx.fillStyle = '#3b82f6';
      for (let i = 0; i < canvas.width; i += 4) {
        const height = Math.random() * 30 + 5;
        ctx.fillRect(i, (40 - height) / 2, 2, height);
      }
    }
  }, [selectedVideo]);

  const handlePlayPause = () => {
    dispatch(setPlaying(!isPlaying));
  };

  const handleSeek = (value: number[]) => {
    dispatch(setCurrentTime(value[0]));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-24 flex flex-col border-t border-border bg-background p-3 gap-2">
      <div className="relative h-10">
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-30" />
        <div className="absolute inset-0 flex items-center px-2">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={0.1}
            onValueChange={handleSeek}
            className="w-full"
          />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handlePlayPause}>
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <SkipForward className="h-4 w-4" />
          </Button>
          <span className="text-xs text-muted-foreground ml-2">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Volume2 className="h-4 w-4" />
          </Button>
          <Slider defaultValue={[80]} max={100} step={1} className="w-24" />
        </div>
      </div>
    </div>
  );
}
