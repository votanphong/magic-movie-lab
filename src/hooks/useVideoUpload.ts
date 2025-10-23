import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { ffmpegService } from '@/services/ffmpegService';
import { setCurrentVideo, setProcessingVideo } from '@/store/editorSlice';

export const useVideoUpload = () => {
  const dispatch = useDispatch();

  const processVideo = useCallback(async (file: File) => {
    console.log('useVideoUpload: processVideo called with file:', file);
    try {
      dispatch(setProcessingVideo(true));
      console.log('useVideoUpload: Initializing FFmpeg...');
      
      await ffmpegService.initialize();
      console.log('useVideoUpload: FFmpeg initialized, extracting frames and duration...');
      
      const [frames, duration] = await Promise.all([
        ffmpegService.extractFrames(file, 12),
        ffmpegService.getVideoDuration(file)
      ]);

      console.log('useVideoUpload: Frames and duration extracted. Frames:', frames.length, 'Duration:', duration);
      console.log('useVideoUpload: Dispatching setCurrentVideo...');
      
      const videoUrl = URL.createObjectURL(file);
      dispatch(setCurrentVideo({
        videoUrl,
        fileName: file.name,
        frames,
        duration
      }));
      console.log('useVideoUpload: Video processed successfully');
    } catch (error) {
      console.error('Error processing video:', error);
    } finally {
      dispatch(setProcessingVideo(false));
    }
  }, [dispatch]);

  return { processVideo };
};