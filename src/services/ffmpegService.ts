import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

class FFmpegService {
  private ffmpeg: FFmpeg | null = null;
  private isLoaded = false;

  async initialize(): Promise<void> {
    if (this.isLoaded) return;

    try {
      this.ffmpeg = new FFmpeg();
      
      const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
      
      await this.ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
      });

      this.isLoaded = true;
      console.log('FFmpeg loaded successfully');
    } catch (error) {
      console.error('FFmpeg initialization error:', error);
      throw new Error(`Failed to load FFmpeg: ${error}`);
    }
  }

  async extractFrames(videoFile: File, frameCount: number = 8, onProgress?: (progress: number) => void): Promise<string[]> {
    if (!this.ffmpeg || !this.isLoaded) {
      throw new Error('FFmpeg not initialized');
    }

    const inputName = 'input.mp4';
    await this.ffmpeg.writeFile(inputName, await fetchFile(videoFile));

    const frames: string[] = [];
    
    for (let i = 0; i < frameCount; i++) {
      const outputName = `frame_${i}.jpg`;
      const timeSeconds = (i / (frameCount - 1)) * 30; // Distribute over 30 seconds max
      
      await this.ffmpeg.exec([
        '-i', inputName,
        '-ss', timeSeconds.toString(),
        '-vframes', '1',
        '-vf', 'scale=60:34',
        outputName
      ]);

      const data = await this.ffmpeg.readFile(outputName);
      const blob = new Blob([data], { type: 'image/jpeg' });
      frames.push(URL.createObjectURL(blob));
      
      if (onProgress) {
        onProgress(((i + 1) / frameCount) * 100);
      }
    }

    return frames;
  }

  async getVideoDuration(videoFile: File): Promise<number> {
    if (!this.ffmpeg || !this.isLoaded) {
      throw new Error('FFmpeg not initialized');
    }

    const inputName = 'input.mp4';
    await this.ffmpeg.writeFile(inputName, await fetchFile(videoFile));

    await this.ffmpeg.exec(['-i', inputName, '-f', 'null', '-']);
    
    return 60;
  }

  async extractAudioAsWav(videoFile: File): Promise<Blob> {
    if (!this.ffmpeg || !this.isLoaded) {
      throw new Error('FFmpeg not initialized');
    }

    const inputName = 'input.mp4';
    const outputName = 'audio.wav';
    
    await this.ffmpeg.writeFile(inputName, await fetchFile(videoFile));
    
    await this.ffmpeg.exec([
      '-i', inputName,
      '-vn', // No video
      '-acodec', 'pcm_s16le', // PCM 16-bit little-endian
      '-ar', '16000', // Sample rate 16kHz (good for speech recognition)
      '-ac', '1', // Mono channel
      outputName
    ]);

    const data = await this.ffmpeg.readFile(outputName);
    const uint8Array = data instanceof Uint8Array ? data : new Uint8Array();
    return new Blob([new Uint8Array(uint8Array)], { type: 'audio/wav' });
  }

  async extractFrameAtTime(videoFile: File, timeInSeconds: number): Promise<string> {
    if (!this.ffmpeg || !this.isLoaded) {
      throw new Error('FFmpeg not initialized');
    }

    const inputName = 'input.mp4';
    const outputName = 'frame.jpg';
    
    await this.ffmpeg.writeFile(inputName, await fetchFile(videoFile));
    
    await this.ffmpeg.exec([
      '-i', inputName,
      '-ss', timeInSeconds.toString(),
      '-vframes', '1',
      '-q:v', '2',
      outputName
    ]);

    const data = await this.ffmpeg.readFile(outputName);
    const uint8Array = data instanceof Uint8Array ? data : new Uint8Array();
    const blob = new Blob([new Uint8Array(uint8Array)], { type: 'image/jpeg' });
    return URL.createObjectURL(blob);
  }
}

export const ffmpegService = new FFmpegService();
export type { FFmpegService };