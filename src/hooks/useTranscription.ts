import { useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import { azureSpeechService } from '@/services/azureSpeechService';
import { setTranscribing, setTranscriptionProgress, setVideoTranscript } from '@/store/editorSlice';
import { getAllMediaFiles } from '@/lib/mediaDB';
import { transcriptStorage } from '@/lib/transcriptStorage';

export const useTranscription = () => {
  const dispatch = useDispatch();
  const { currentVideo, transcriptionLanguage, isTranscribing } = useSelector(
    (state: RootState) => state.editor
  );
  const mediaFiles = useSelector((state: RootState) => state.media.files);

  const initializeAzureSpeech = useCallback((subscriptionKey: string, region: string) => {
    azureSpeechService.initialize(subscriptionKey, region);
  }, []);

  const transcribeVideo = useCallback(async () => {
    if (!currentVideo) return;

    const { eventBus } = await import('@/services/eventBus');
    eventBus.emit('transcript:action', {
      action: 'extract',
      fileName: currentVideo.fileName,
      language: transcriptionLanguage
    });
  }, [currentVideo, transcriptionLanguage]);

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