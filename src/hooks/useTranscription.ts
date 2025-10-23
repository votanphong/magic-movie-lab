import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { azureSpeechService } from '@/services/azureSpeechService';
import { setTranscribing, setVideoTranscript } from '@/store/editorSlice';

export const useTranscription = () => {
  const dispatch = useDispatch();
  const { currentVideo, transcriptionLanguage, isTranscribing } = useSelector(
    (state: RootState) => state.editor
  );

  const initializeAzureSpeech = useCallback((subscriptionKey: string, region: string) => {
    azureSpeechService.initialize(subscriptionKey, region);
  }, []);

  const transcribeVideo = useCallback(async () => {
    if (!currentVideo) return;

    try {
      dispatch(setTranscribing(true));
      
      // Fetch the blob from the video URL
      const response = await fetch(currentVideo.videoUrl);
      const videoBlob = await response.blob();
      const videoFile = new File([videoBlob], currentVideo.fileName, { type: videoBlob.type });
      
      const { ffmpegService } = await import('@/services/ffmpegService');
      await ffmpegService.initialize();
      const audioBlob = await ffmpegService.extractAudioAsWav(videoFile);
      
      const { transcriptionApiService } = await import('@/services/transcriptionApiService');
      const result = await transcriptionApiService.transcribeAudio(audioBlob, transcriptionLanguage);

      dispatch(setVideoTranscript(result));
    } catch (error) {
      console.error('Transcription failed:', error);
    } finally {
      dispatch(setTranscribing(false));
    }
  }, [currentVideo, transcriptionLanguage, dispatch]);

  const getSupportedLanguages = useCallback(() => {
    return azureSpeechService.getSupportedLanguages();
  }, []);

  return {
    transcribeVideo,
    initializeAzureSpeech,
    getSupportedLanguages,
    isTranscribing,
    currentTranscript: currentVideo?.transcript
  };
};