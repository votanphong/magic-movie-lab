import { useRef, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { SubtitleOverlay } from './SubtitleOverlay';
import { Button } from '@/components/ui/button';
import { Subtitles } from 'lucide-react';

export function VideoPlayer() {
  const { currentVideo, isPlaying } = useSelector((state: RootState) => state.editor);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    console.log('VideoPlayer: currentVideo changed:', currentVideo);
    if (currentVideo && videoRef.current) {
      console.log('VideoPlayer: Creating object URL for video file');
      const videoUrl = URL.createObjectURL(currentVideo.file);
      console.log('VideoPlayer: Setting video src:', videoUrl);
      videoRef.current.src = videoUrl;
      
      const handleTimeUpdate = () => {
        if (videoRef.current) {
          setCurrentTime(videoRef.current.currentTime);
        }
      };
      
      videoRef.current.addEventListener('timeupdate', handleTimeUpdate);
      
      return () => {
        console.log('VideoPlayer: Revoking object URL');
        URL.revokeObjectURL(videoUrl);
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
            setCurrentTime(videoRef.current.currentTime);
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