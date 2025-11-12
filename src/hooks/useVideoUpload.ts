import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { ffmpegService } from '@/services/ffmpegService';
import { setCurrentVideo, setProcessingVideo } from '@/store/editorSlice';

export const useVideoUpload = () => {
  const dispatch = useDispatch();

  const processVideo = useCallback(async (file: File) => {
    try {
      dispatch(setProcessingVideo(true));
      
      const duration = await ffmpegService.getVideoDuration(file);
      const videoUrl = URL.createObjectURL(file);
      
      dispatch(setCurrentVideo({
        videoUrl,
        fileName: file.name,
        frames: [],
        duration
      }));
      
      console.log('Emitting video:added-to-canvas event');
      const { eventBus } = await import('@/services/eventBus');
      eventBus.emit('video:added-to-canvas', { file });
      console.log('Event emitted');
      
    } catch (error) {
      console.error('Error processing video:', error);
    } finally {
      dispatch(setProcessingVideo(false));
    }
  }, [dispatch]);

  return { processVideo };
};