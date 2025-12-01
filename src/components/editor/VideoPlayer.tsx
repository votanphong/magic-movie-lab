import { useEffect, useRef } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { setCurrentTime, setPlaying } from '@/store/editorSlice';

export function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const dispatch = useAppDispatch();
  const { importedVideos, selectedVideoId, isPlaying, currentTime } = useAppSelector((state) => state.editor);
  
  const selectedVideo = importedVideos.find(v => v.id === selectedVideoId);

  useEffect(() => {
    if (videoRef.current && selectedVideo) {
      if (videoRef.current.src !== selectedVideo.url) {
        videoRef.current.src = selectedVideo.url;
      }
    }
  }, [selectedVideo]);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      dispatch(setCurrentTime(video.currentTime));
    };

    const handleEnded = () => {
      dispatch(setPlaying(false));
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [dispatch]);

  if (!selectedVideo) {
    return (
      <div className="h-full flex items-center justify-center bg-black">
        <p className="text-muted-foreground">No video selected</p>
      </div>
    );
  }

  return (
    <div className="h-full flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        controls={false}
      />
    </div>
  );
}
