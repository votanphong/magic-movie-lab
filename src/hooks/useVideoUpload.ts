import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { ffmpegService } from '@/services/ffmpegService';
import { setCurrentVideo, setProcessingVideo } from '@/store/editorSlice';

export const useVideoUpload = () => {
  const dispatch = useDispatch();

  const processVideo = useCallback(async (file: File) => {
    try {
      dispatch(setProcessingVideo(true));
      
      await ffmpegService.initialize();
      
      const [frames, duration] = await Promise.all([
        ffmpegService.extractFrames(file, 12),
        ffmpegService.getVideoDuration(file)
      ]);

      dispatch(setCurrentVideo({
        file,
        frames,
        duration
      }));
    } catch (error) {
      console.error('Error processing video:', error);
    } finally {
      dispatch(setProcessingVideo(false));
    }
  }, [dispatch]);

  return { processVideo };
};