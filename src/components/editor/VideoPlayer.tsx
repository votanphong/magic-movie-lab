import { useRef, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { SubtitleOverlay } from './SubtitleOverlay';
import { Button } from '@/components/ui/button';
import { Subtitles } from 'lucide-react';
import { setCurrentTime } from '@/store/editorSlice';

export function VideoPlayer() {
  const dispatch = useDispatch();
  const { currentVideo, isPlaying, currentTime } = useSelector((state: RootState) => state.editor);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showSubtitles, setShowSubtitles] = useState(true);

  useEffect(() => {
    console.log('VideoPlayer: currentVideo changed:', currentVideo);
    if (currentVideo && videoRef.current) {
      console.log('VideoPlayer: Setting video src:', currentVideo.videoUrl);
      videoRef.current.src = currentVideo.videoUrl;
      
      const handleTimeUpdate = () => {
        if (videoRef.current) {
          dispatch(setCurrentTime(videoRef.current.currentTime));
        }
      };
      
      videoRef.current.addEventListener('timeupdate', handleTimeUpdate);
      
      return () => {
        videoRef.current?.removeEventListener('timeupdate', handleTimeUpdate);
      };
    }
  }, [currentVideo]);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play();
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
        onTimeUpdate={() => {
          if (videoRef.current) {
            dispatch(setCurrentTime(videoRef.current.currentTime));
          }
        }}
      />
      
      {currentVideo?.transcript && (
        <>
          <SubtitleOverlay 
            currentTime={currentTime} 
            isVisible={showSubtitles} 
          />
          
          <div className="absolute top-4 right-4">
            <Button
              size="sm"
              variant={showSubtitles ? "default" : "outline"}
              onClick={() => setShowSubtitles(!showSubtitles)}
              className="bg-black/50 hover:bg-black/70 text-white border-white/20"
            >
              <Subtitles className="h-4 w-4 mr-1" />
              CC
            </Button>
          </div>
        </>
      )}
    </div>
  );
}