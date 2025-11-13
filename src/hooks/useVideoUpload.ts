import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { setCurrentVideo, setProcessingVideo } from '@/store/editorSlice';

const extractFramesFromVideo = (videoUrl: string, duration: number, count: number): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.src = videoUrl;
    video.preload = 'auto';
    const frames: string[] = [];
    let currentFrame = 0;
    
    video.onloadedmetadata = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 36;
      const ctx = canvas.getContext('2d');
      
      const captureFrame = () => {
        if (currentFrame >= count || !ctx) {
          resolve(frames);
          return;
        }
        
        const time = (currentFrame / (count - 1)) * duration;
        video.currentTime = time;
      };
      
      video.onseeked = () => {
        ctx!.drawImage(video, 0, 0, canvas.width, canvas.height);
        frames.push(canvas.toDataURL('image/jpeg', 0.7));
        currentFrame++;
        captureFrame();
      };
      
      video.onerror = () => reject(new Error('Video loading failed'));
      captureFrame();
    };
  });
};


export const useVideoUpload = () => {
  const dispatch = useDispatch();

  const processVideo = useCallback(async (file: File) => {
    try {
      dispatch(setProcessingVideo(true));
      
      const duration = await new Promise<number>((resolve) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => resolve(video.duration);
        video.src = URL.createObjectURL(file);
      });
      const videoUrl = URL.createObjectURL(file);
      
      dispatch(setProcessingVideo(false));
      
      dispatch(setCurrentVideo({
        videoUrl,
        fileName: file.name,
        frames: [],
        duration
      }));
      
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('video:added-to-canvas', { file });
      
      const frameCount = Math.ceil(duration / 5);
      extractFramesFromVideo(videoUrl, duration, frameCount).then(frames => {
        dispatch(setCurrentVideo({
          videoUrl,
          fileName: file.name,
          frames,
          duration
        }));
      }).catch(err => console.error('Frame extraction failed:', err));
      
    } catch (error) {
      console.error('Error processing video:', error);
    } finally {
      dispatch(setProcessingVideo(false));
    }
  }, [dispatch]);

  return { processVideo };
};