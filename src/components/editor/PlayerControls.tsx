import { Play, Pause, Volume2, VolumeX, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { formatTime } from '@/utils/timeUtils';
import { useAppDispatch } from '@/store/hooks';
import { setPlaying, setCurrentTime, setWorkingPlaying, setWorkingCurrentTime } from '@/store/editorSlice';

export function PlayerControls({ videoType = 'source' }: { videoType?: 'source' | 'working' }) {
  const dispatch = useAppDispatch();
  const { currentVideo, workingVideo, isPlaying, currentTime, isWorkingPlaying, workingCurrentTime } = useSelector((state: RootState) => state.editor);
  const video = videoType === 'source' ? currentVideo : workingVideo;
  const playing = videoType === 'source' ? isPlaying : isWorkingPlaying;
  const time = videoType === 'source' ? currentTime : workingCurrentTime;

  const handlePlayPause = () => {
    if (video) {
      if (videoType === 'source') {
        dispatch(setPlaying(!isPlaying));
      } else {
        dispatch(setWorkingPlaying(!isWorkingPlaying));
      }
    }
  };

  const handleSeek = (value: number[]) => {
    if (video) {
      if (videoType === 'source') {
        dispatch(setCurrentTime(value[0]));
      } else {
        dispatch(setWorkingCurrentTime(value[0]));
      }
    }
  };

  if (!video && videoType === 'source') return null;

  return (
    <div className="border-t border-border bg-background p-2 space-y-1">
      <Slider
        value={[time]}
        max={video?.duration || 100}
        step={0.1}
        onValueChange={handleSeek}
        className="cursor-pointer"
        disabled={!video}
      />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6"
            onClick={handlePlayPause}
            disabled={!video}
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          </Button>
          <span className="text-xs text-muted-foreground">
            {formatTime(time)} / {formatTime(video?.duration || 0)}
          </span>
        </div>
        <Button variant="ghost" size="icon" className="h-6 w-6" disabled={!video}>
          <Volume2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
