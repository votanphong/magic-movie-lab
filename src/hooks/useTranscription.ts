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
    // Find first video file
    const videoMediaFile = mediaFiles.find(file => file.type === 'video');
    if (!videoMediaFile && !currentVideo) return;

    try {
      dispatch(setTranscribing(true));
      
      let videoFile: File;
      let cacheKey: string;
      
      if (currentVideo) {
        // Use current video if available
        const response = await fetch(currentVideo.videoUrl);
        const videoBlob = await response.blob();
        videoFile = new File([videoBlob], currentVideo.fileName, { type: videoBlob.type });
        cacheKey = `${currentVideo.fileName}_${videoBlob.size}_${transcriptionLanguage}`;
      } else {
        // Use first video from media files
        const storedFiles = await getAllMediaFiles();
        const storedFile = storedFiles.find(f => f.id === videoMediaFile!.id);
        if (!storedFile) return;
        videoFile = new File([storedFile.blob], storedFile.name, { type: storedFile.blob.type });
        cacheKey = `${storedFile.name}_${storedFile.blob.size}_${transcriptionLanguage}`;
      }
      
      // Check local storage first
      const storedTranscript = transcriptStorage.load(cacheKey);
      if (storedTranscript) {
        const shouldRegenerate = confirm('Transcript already exists. Generate new one?');
        if (!shouldRegenerate) {
          dispatch(setVideoTranscript(storedTranscript));
          return;
        }
      }
      
      // Step 1: Extract audio (30% of total time)
      dispatch(setTranscriptionProgress({ percentage: 10, estimatedTime: 45, currentStep: 'Extracting audio...' }));
      const { ffmpegService } = await import('@/services/ffmpegService');
      await ffmpegService.initialize();
      
      dispatch(setTranscriptionProgress({ percentage: 25, estimatedTime: 35, currentStep: 'Processing audio...' }));
      const audioBlob = await ffmpegService.extractAudioAsWav(videoFile);
      
      // Step 2: Send to API (70% of total time)
      dispatch(setTranscriptionProgress({ percentage: 40, estimatedTime: 25, currentStep: 'Sending to transcription service...' }));
      const { transcriptionApiService } = await import('@/services/transcriptionApiService');
      
      dispatch(setTranscriptionProgress({ percentage: 60, estimatedTime: 15, currentStep: 'Transcribing audio...' }));
      const result = await transcriptionApiService.transcribeAudio(audioBlob, transcriptionLanguage);
      
      dispatch(setTranscriptionProgress({ percentage: 90, estimatedTime: 3, currentStep: 'Finalizing...' }));

      // Store the result
      transcriptStorage.save(cacheKey, result);
      
      // Update transcript panel
      dispatch(setVideoTranscript(result));
    } catch (error) {
      console.error('Transcription failed:', error);
    } finally {
      dispatch(setTranscribing(false));
    }
  }, [currentVideo, mediaFiles, transcriptionLanguage, dispatch]);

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