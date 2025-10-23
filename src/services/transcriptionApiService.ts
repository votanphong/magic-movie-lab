export interface ApiTranscriptSegment {
  text: string;
  startTime: number;
  endTime: number;
  confidence: number;
}

export interface ApiTranscriptionResult {
  segments: ApiTranscriptSegment[];
  fullText: string;
  language: string;
}

class TranscriptionApiService {
  private baseUrl = 'http://localhost:5025/api';

  async transcribeAudio(audioBlob: Blob, language: string = 'en-US'): Promise<ApiTranscriptionResult> {
    const formData = new FormData();
    formData.append('audioFile', audioBlob, 'audio.wav');
    formData.append('language', language);

    const response = await fetch(`${this.baseUrl}/transcription`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Transcription failed: ${response.statusText}`);
    }

    return await response.json();
  }
}

export const transcriptionApiService = new TranscriptionApiService();