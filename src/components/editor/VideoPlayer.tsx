import { useRef, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { SubtitleOverlay } from './SubtitleOverlay';
import { Button } from '@/components/ui/button';
import { Subtitles } from 'lucide-react';
import { setCurrentTime } from '@/store/editorSlice';
import { eventBus, PlaybackEvent } from '@/services/eventBus';

export function VideoPlayer() {
  const dispatch = useDispatch();
  const { currentVideo, isPlaying, currentTime } = useSelector((state: RootState) => state.editor);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showSubtitles, setShowSubtitles] = useState(true);

  useEffect(() => {
    console.log('VideoPlayer: currentVideo changed:', currentVideo);
    if (currentVideo?.videoUrl && videoRef.current) {
      console.log('VideoPlayer: Setting video src:', currentVideo.videoUrl);
      
      const video = videoRef.current;
      video.src = currentVideo.videoUrl;
      
      const handleLoadedData = () => {
        console.log('VideoPlayer: Video loaded successfully');
      };
      
      const handleError = (e: Event) => {
        console.error('VideoPlayer: Video load error:', e);
        console.error('VideoPlayer: Video error details:', video.error);
      };
      
      const handleTimeUpdate = () => {
        if (video) {
          dispatch(setCurrentTime(video.currentTime));
        }
      };
      
      video.addEventListener('loadeddata', handleLoadedData);
      video.addEventListener('error', handleError);
      video.addEventListener('timeupdate', handleTimeUpdate);
      
      return () => {
        video.removeEventListener('loadeddata', handleLoadedData);
        video.removeEventListener('error', handleError);
        video.removeEventListener('timeupdate', handleTimeUpdate);
      };
    }
  }, [currentVideo?.videoUrl, dispatch]);

  useEffect(() => {
    const handlePlayback = (data: PlaybackEvent) => {
      if (videoRef.current && data.action === 'seek' && data.time !== undefined) {
        videoRef.current.currentTime = data.time;
        videoRef.current.play().catch(() => {});
      }
    };

    eventBus.on('playback:action', handlePlayback);
    return () => eventBus.off('playback:action', handlePlayback);
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  if (!currentVideo) {
    console.log('VideoPlayer: No currentVideo, showing placeholder');
    return (
      <div className="w-full h-full bg-muted/20 flex items-center justify-center">
        <p className="text-muted-foreground">No video loaded</p>
      </div>
    );
  }
  
  console.log('VideoPlayer: Rendering video element');

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        preload="metadata"
        controls={false}
      />
      
      {currentVideo?.transcript && (
        <SubtitleOverlay 
          currentTime={currentTime} 
          isVisible={showSubtitles} 
        />
      )}
    </div>
  );
}