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
        const loadConfig: any = {
          coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        };
        
        if (this.isMobileDevice()) {
          loadConfig.workerURL = await toBlobURL(`${baseURL}/ffmpeg-core.worker.js`, 'text/javascript');
        }
        
        await ffmpeg.load(loadConfig);

        this.instances.set(videoId, ffmpeg);
        this.loadedInstances.add(videoId);
        return ffmpeg;
      } catch (error) {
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

  async extractFrames(videoFile: File, frameCount: number = 8, onProgress?: (progress: number) => void, startOffset: number = 0): Promise<string[]> {
    const videoId = videoFile.name;
    const ffmpeg = await this.getOrCreateInstance(videoId);

    const inputName = 'input.mp4';
    await ffmpeg.writeFile(inputName, await fetchFile(videoFile));

    const frames: string[] = [];
    
    try {
      for (let i = 0; i < frameCount; i++) {
        const outputName = `frame_${startOffset + i}.jpg`;
        const timeSeconds = ((startOffset + i) / (frameCount - 1)) * 30;
        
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
    const videoId = `audio-${Date.now()}`;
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
        '-f', 'wav',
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
      await this.cleanupInstance(videoId);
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

  async extractSegment(videoUrl: string, startTime: number, endTime: number): Promise<Blob> {
    const videoId = 'segment-extractor';
    const ffmpeg = await this.getOrCreateInstance(videoId);

    const inputName = `input_${Date.now()}.mp4`;
    const outputName = `segment_${Date.now()}.mp4`;
    const duration = endTime - startTime;
    
    try {
      await ffmpeg.writeFile(inputName, await fetchFile(videoUrl));
      
      await ffmpeg.exec([
        '-ss', startTime.toString(),
        '-i', inputName,
        '-t', duration.toString(),
        '-c:v', 'libx264',
        '-c:a', 'aac',
        '-preset', 'ultrafast',
        '-avoid_negative_ts', 'make_zero',
        outputName
      ]);

      const data = await ffmpeg.readFile(outputName);
      
      try {
        await ffmpeg.deleteFile(inputName);
        await ffmpeg.deleteFile(outputName);
      } catch (e) {
        // Cleanup failed silently
      }
      
      return new Blob([data as BlobPart], { type: 'video/mp4' });
    } catch (error) {
      try {
        await ffmpeg.deleteFile(inputName);
        await ffmpeg.deleteFile(outputName);
      } catch (e) {
        // Cleanup failed silently
      }
      throw error;
    }
  }

  async extractSegmentFromFile(videoFile: File, startTime: number, endTime: number): Promise<Blob> {
    const videoId = 'segment-extractor';
    const ffmpeg = await this.getOrCreateInstance(videoId);

    const inputName = `input_${Date.now()}.mp4`;
    const outputName = `segment_${Date.now()}.mp4`;
    const duration = endTime - startTime;
    
    try {
      await ffmpeg.writeFile(inputName, await fetchFile(videoFile));
      
      await ffmpeg.exec([
        '-ss', startTime.toString(),
        '-i', inputName,
        '-t', duration.toString(),
        '-c:v', 'libx264',
        '-c:a', 'aac',
        '-preset', 'ultrafast',
        '-avoid_negative_ts', 'make_zero',
        outputName
      ]);

      const data = await ffmpeg.readFile(outputName);
      
      try {
        await ffmpeg.deleteFile(inputName);
        await ffmpeg.deleteFile(outputName);
      } catch (e) {
        // Cleanup failed silently
      }
      
      return new Blob([data as BlobPart], { type: 'video/mp4' });
    } catch (error) {
      try {
        await ffmpeg.deleteFile(inputName);
        await ffmpeg.deleteFile(outputName);
      } catch (e) {
        // Cleanup failed silently
      }
      throw error;
    }
  }

  async concatenateSegments(segments: Blob[], smooth: boolean = false): Promise<Blob> {
    const videoId = `concat-${Date.now()}`;
    const ffmpeg = await this.getOrCreateInstance(videoId);
    const outputName = 'output.mp4';
    
    try {
      for (let i = 0; i < segments.length; i++) {
        await ffmpeg.writeFile(`segment${i}.mp4`, await fetchFile(segments[i]));
      }
      
      if (!smooth || segments.length === 1) {
        const concatListPath = 'concat.txt';
        const concatList = segments.map((_, i) => `file 'segment${i}.mp4'`).join('\n');
        await ffmpeg.writeFile(concatListPath, concatList);
        
        await ffmpeg.exec([
          '-f', 'concat',
          '-safe', '0',
          '-i', concatListPath,
          '-c', 'copy',
          outputName
        ]);
      } else {
        const fadeDuration = 0.1;
        const filters: string[] = [];
        
        for (let i = 0; i < segments.length; i++) {
          if (i === 0) {
            filters.push(`[0:v]fade=t=out:st=0:d=${fadeDuration}[v0]`);
          } else {
            filters.push(`[${i}:v]fade=t=in:st=0:d=${fadeDuration},fade=t=out:st=0:d=${fadeDuration}[v${i}]`);
          }
        }
        
        const concatInputs = segments.map((_, i) => `[v${i}][${i}:a]`).join('');
        filters.push(`${concatInputs}concat=n=${segments.length}:v=1:a=1[outv][outa]`);
        
        const inputs = segments.flatMap((_, i) => ['-i', `segment${i}.mp4`]);
        
        await ffmpeg.exec([
          ...inputs,
          '-filter_complex', filters.join(';'),
          '-map', '[outv]',
          '-map', '[outa]',
          '-c:v', 'libx264',
          '-c:a', 'aac',
          '-preset', 'ultrafast',
          outputName
        ]);
      }

      const data = await ffmpeg.readFile(outputName);
      return new Blob([data as BlobPart], { type: 'video/mp4' });
    } finally {
      await this.cleanupInstance(videoId);
    }
  }

  async generateVideoFromComposition(compositionSegments: Array<{ sourceVideoUrl: string; startTime: number; endTime: number }>): Promise<Blob> {
    const videoId = `composition-${Date.now()}`;
    const ffmpeg = await this.getOrCreateInstance(videoId);

    const concatListPath = 'concat.txt';
    const outputName = 'output.mp4';
    
    try {
      for (let i = 0; i < compositionSegments.length; i++) {
        const segment = compositionSegments[i];
        
        if (segment.startTime === undefined || segment.endTime === undefined) {
          console.error(`Segment ${i} has undefined times:`, segment);
          throw new Error(`Segment ${i} missing startTime or endTime`);
        }
        
        const inputName = `source${i}.mp4`;
        const segmentName = `segment${i}.mp4`;
        const duration = segment.endTime - segment.startTime;
        
        await ffmpeg.writeFile(inputName, await fetchFile(segment.sourceVideoUrl));
        
        await ffmpeg.exec([
          '-ss', segment.startTime.toString(),
          '-i', inputName,
          '-t', duration.toString(),
          '-c:v', 'libx264',
          '-c:a', 'aac',
          '-preset', 'ultrafast',
          '-avoid_negative_ts', 'make_zero',
          segmentName
        ]);
        
        await ffmpeg.deleteFile(inputName);
      }
      
      const concatList = compositionSegments.map((_, i) => `file 'segment${i}.mp4'`).join('\n');
      await ffmpeg.writeFile(concatListPath, concatList);
      
      await ffmpeg.exec([
        '-f', 'concat',
        '-safe', '0',
        '-i', concatListPath,
        '-c', 'copy',
        outputName
      ]);

      const data = await ffmpeg.readFile(outputName);
      return new Blob([data as BlobPart], { type: 'video/mp4' });
    } finally {
      await this.cleanupInstance(videoId);
    }
  }

  private isMobileDevice(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
           (navigator.maxTouchPoints && navigator.maxTouchPoints > 2);
  }

  async resizeVideoForPlayer(videoFile: File, targetWidth: number = 854, targetHeight: number = 480): Promise<Blob> {
    try {
      const videoId = `resize-${Date.now()}`;
      const ffmpeg = await this.getOrCreateInstance(videoId);

      const inputName = `input_${Date.now()}.mp4`;
      const outputName = `resized_${Date.now()}.mp4`;
      
      try {
        await ffmpeg.writeFile(inputName, await fetchFile(videoFile));
        
        await ffmpeg.exec([
          '-i', inputName,
          '-vf', `scale=${targetWidth}:${targetHeight}:force_original_aspect_ratio=decrease,pad=${targetWidth}:${targetHeight}:(ow-iw)/2:(oh-ih)/2`,
          '-c:v', 'libx264',
          '-c:a', 'aac',
          '-preset', 'ultrafast',
          '-crf', '23',
          outputName
        ]);

        const data = await ffmpeg.readFile(outputName);
        return new Blob([data as BlobPart], { type: 'video/mp4' });
      } finally {
        try {
          await ffmpeg.deleteFile(inputName);
          await ffmpeg.deleteFile(outputName);
        } catch (e) {
          // Cleanup failed silently
        }
        await this.cleanupInstance(videoId);
      }
    } catch (error) {
      console.warn('FFmpeg resize failed, using original video:', error);
      return videoFile;
    }
  }

  async initialize(): Promise<void> {
    // No-op for backward compatibility
  }
}

export const ffmpegService = new FFmpegService();
export type { FFmpegService };