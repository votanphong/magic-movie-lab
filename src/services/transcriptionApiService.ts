export interface ApiWordTiming {
  word: string;
  start: number;
  end: number;
}

export interface ApiPauseInfo {
  duration: number;
  type: string;
}

export interface ApiSpeechMetrics {
  speechRate: number;
  pauseDuration: number;
  silenceDuration: number;
}

export interface ApiTranscriptSegment {
  text: string;
  startTime: number;
  endTime: number;
  confidence: number;
  words?: ApiWordTiming[];
  pauseBefore?: ApiPauseInfo;
  metrics?: ApiSpeechMetrics;
}

export interface ApiTranscriptionResult {
  segments: ApiTranscriptSegment[];
  fullText: string;
  language: string;
}

import { api } from '../lib/api';
import { requireCurrentProjectId } from '../lib/projectContext';

class TranscriptionApiService {
  async transcribeAudio(fileName: string, language: string = 'en-US', overwrite: boolean = false): Promise<void> {
    const projectId = requireCurrentProjectId();
    const response = await api.post(`/project/${projectId}/extract-transcript`, {
      fileName,
      language,
      overwrite
    });
    
    // Emit event that transcript is ready to be loaded
    const { eventBus } = await import('./eventBus');
    eventBus.emit('transcript:completed', { fileName, projectId });
  }
}

export const transcriptionApiService = new TranscriptionApiService();