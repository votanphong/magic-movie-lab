import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

class FFmpegService {
  private instances = new Map<string, FFmpeg>();
  private loadedInstances = new Set<string>();

  async getOrCreateInstance(videoId: string): Promise<FFmpeg> {
    if (this.instances.has(videoId) && this.loadedInstances.has(videoId)) {
      return this.instances.get(videoId)!;
    }

    const ffmpeg = new FFmpeg();
    const cdnUrls = [
      'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm',
      'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm'
    ];

    for (const baseURL of cdnUrls) {
      try {
        await ffmpeg.load({
          coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        });

        this.instances.set(videoId, ffmpeg);
        this.loadedInstances.add(videoId);
        // FFmpeg instance created successfully
        return ffmpeg;
      } catch (error) {
        // Failed to load from this CDN, try next
        if (baseURL === cdnUrls[cdnUrls.length - 1]) {
          throw new Error(`Failed to load FFmpeg from all CDNs: ${error}`);
        }
      }
    }
    throw new Error('Failed to create FFmpeg instance');
  }

  async cleanupInstance(videoId: string): Promise<void> {
    const ffmpeg = this.instances.get(videoId);
    if (ffmpeg) {
      try {
        ffmpeg.terminate();
      } catch (e) {
        // Termination failed silently
      }
      this.instances.delete(videoId);
      this.loadedInstances.delete(videoId);
    }
  }

  async extractFrames(videoFile: File, frameCount: number = 8, onProgress?: (progress: number) => void): Promise<string[]> {
    const videoId = videoFile.name;
    const ffmpeg = await this.getOrCreateInstance(videoId);

    const inputName = 'input.mp4';
    await ffmpeg.writeFile(inputName, await fetchFile(videoFile));

    const frames: string[] = [];
    
    try {
      for (let i = 0; i < frameCount; i++) {
        const outputName = `frame_${i}.jpg`;
        const timeSeconds = (i / (frameCount - 1)) * 30;
        
        await ffmpeg.exec([
          '-i', inputName,
          '-ss', timeSeconds.toString(),
          '-vframes', '1',
          '-q:v', '1',
          outputName
        ]);

        const data = await ffmpeg.readFile(outputName);
        const blob = new Blob([data as BlobPart], { type: 'image/jpeg' });
        frames.push(URL.createObjectURL(blob));
        
        if (onProgress) {
          onProgress(((i + 1) / frameCount) * 100);
        }
      }
    } finally {
      await this.cleanupInstance(videoId);
    }

    return frames;
  }

  async getVideoDuration(videoFile: File): Promise<number> {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(video.src);
        resolve(video.duration);
      };
      video.src = URL.createObjectURL(videoFile);
    });
  }

  async extractAudioAsWav(videoFile: File): Promise<Blob> {
    const videoId = videoFile.name;
    const ffmpeg = await this.getOrCreateInstance(videoId);

    const inputName = 'input_audio.mp4';
    const outputName = 'audio.wav';
    
    try {
      await ffmpeg.writeFile(inputName, await fetchFile(videoFile));
      
      await ffmpeg.exec([
        '-i', inputName,
        '-vn',
        '-acodec', 'pcm_s16le',
        '-ar', '16000',
        '-ac', '1',
        outputName
      ]);

      const data = await ffmpeg.readFile(outputName);
      return new Blob([data as BlobPart], { type: 'audio/wav' });
    } finally {
      try {
        await ffmpeg.deleteFile(inputName);
        await ffmpeg.deleteFile(outputName);
      } catch (e) {
        // Cleanup failed silently
      }
    }
  }



  async extractHighResFrames(videoFile: File, frameCount: number = 10, onProgress?: (progress: number) => void): Promise<Blob[]> {
    const videoId = videoFile.name;
    const ffmpeg = await this.getOrCreateInstance(videoId);

    const inputName = 'input_frames.mp4';
    const frames: Blob[] = [];
    
    try {
      await ffmpeg.writeFile(inputName, await fetchFile(videoFile));

      for (let i = 0; i < frameCount; i++) {
        const outputName = `frame_${i.toString().padStart(4, '0')}.jpg`;
        const timeSeconds = (i / (frameCount - 1)) * 30;
        
        await ffmpeg.exec([
          '-i', inputName,
          '-ss', timeSeconds.toString(),
          '-vframes', '1',
          '-q:v', '2',
          '-vf', 'scale=640:360',
          outputName
        ]);

        const data = await ffmpeg.readFile(outputName);
        frames.push(new Blob([data as BlobPart], { type: 'image/jpeg' }));
        
        try {
          await ffmpeg.deleteFile(outputName);
        } catch (e) {
          // Frame cleanup failed silently
        }
        
        if (onProgress) {
          onProgress(((i + 1) / frameCount) * 100);
        }
      }

      return frames;
    } finally {
      try {
        await ffmpeg.deleteFile(inputName);
        await this.cleanupInstance(videoId);
      } catch (e) {
        // Cleanup failed silently
      }
    }
  }

  async initialize(): Promise<void> {
    // No-op for backward compatibility
  }
}

export const ffmpegService = new FFmpegService();
export type { FFmpegService };