import { useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';

export function VideoPlayer() {
  const { currentVideo } = useSelector((state: RootState) => state.editor);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (currentVideo && videoRef.current) {
      const videoUrl = URL.createObjectURL(currentVideo.file);
      videoRef.current.src = videoUrl;
      
      return () => {
        URL.revokeObjectURL(videoUrl);
      };
    }
  }, [currentVideo]);

  if (!currentVideo) {
    return (
      <div className="w-full h-full bg-muted/20 flex items-center justify-center">
        <p className="text-muted-foreground">No video loaded</p>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      className="w-full h-full object-contain"
      controls
      preload="metadata"
    />
  );
}