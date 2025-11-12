import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

export interface TranscriptSegment {
  text: string;
  startTime: number;
  endTime: number;
  confidence: number;
}

export interface TranscriptionResult {
  segments: TranscriptSegment[];
  fullText: string;
  language: string;
}

export interface SupportedLanguage {
  code: string;
  name: string;
  displayName: string;
}

class AzureSpeechService {
  private speechConfig: sdk.SpeechConfig | null = null;

  initialize(subscriptionKey: string, region: string): void {
    this.speechConfig = sdk.SpeechConfig.fromSubscription(subscriptionKey, region);
  }

  getSupportedLanguages(): SupportedLanguage[] {
    return [
      { code: 'en-US', name: 'English (US)', displayName: 'English (United States)' },
      { code: 'en-GB', name: 'English (UK)', displayName: 'English (United Kingdom)' },
      { code: 'es-ES', name: 'Spanish', displayName: 'Spanish (Spain)' },
      { code: 'fr-FR', name: 'French', displayName: 'French (France)' },
      { code: 'de-DE', name: 'German', displayName: 'German (Germany)' },
      { code: 'it-IT', name: 'Italian', displayName: 'Italian (Italy)' },
      { code: 'pt-BR', name: 'Portuguese', displayName: 'Portuguese (Brazil)' },
      { code: 'ja-JP', name: 'Japanese', displayName: 'Japanese (Japan)' },
      { code: 'ko-KR', name: 'Korean', displayName: 'Korean (South Korea)' },
      { code: 'zh-CN', name: 'Chinese', displayName: 'Chinese (Simplified)' },
      { code: 'ar-SA', name: 'Arabic', displayName: 'Arabic (Saudi Arabia)' },
      { code: 'hi-IN', name: 'Hindi', displayName: 'Hindi (India)' },
      { code: 'ru-RU', name: 'Russian', displayName: 'Russian (Russia)' },
      { code: 'vi-VN', name: 'Vietnamese', displayName: 'Vietnamese (Vietnam)' },
    ];
  }

  async transcribeAudioFromVideo(
    audioBlob: Blob, 
    language: string = 'en-US'
  ): Promise<TranscriptionResult> {
    if (!this.speechConfig) {
      throw new Error('Azure Speech service not initialized');
    }

    return new Promise((resolve, reject) => {
      try {
        this.speechConfig!.speechRecognitionLanguage = language;
        this.speechConfig!.outputFormat = sdk.OutputFormat.Detailed;

        const audioConfig = sdk.AudioConfig.fromWavFileInput(audioBlob as any);
        const recognizer = new sdk.SpeechRecognizer(this.speechConfig!, audioConfig);

        const segments: TranscriptSegment[] = [];
        let fullText = '';

        recognizer.recognized = (s, e) => {
          if (e.result.reason === sdk.ResultReason.RecognizedSpeech) {
            const result = e.result as any;
            const segment: TranscriptSegment = {
              text: result.text,
              startTime: result.offset / 10000000, // Convert from ticks to seconds
              endTime: (result.offset + result.duration) / 10000000,
              confidence: result.json?.NBest?.[0]?.Confidence || 1.0
            };
            segments.push(segment);
            fullText += result.text + ' ';
          }
        };

        recognizer.sessionStopped = () => {
          recognizer.close();
          resolve({
            segments,
            fullText: fullText.trim(),
            language
          });
        };

        recognizer.canceled = (s, e) => {
          recognizer.close();
          reject(new Error(`Speech recognition canceled: ${e.errorDetails}`));
        };

        recognizer.startContinuousRecognitionAsync();
      } catch (error) {
        reject(error);
      }
    });
  }

  async extractAudioFromVideo(videoFile: File): Promise<Blob> {
    const { ffmpegService } = await import('./ffmpegService');
    await ffmpegService.initialize();
    return await ffmpegService.extractAudioAsWav(videoFile);
  }
}

export const azureSpeechService = new AzureSpeechService();