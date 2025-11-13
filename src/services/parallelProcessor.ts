import { eventBus } from './eventBus';
import { taskManager } from './taskManager';

interface Task {
  id: string;
  type: 'audio' | 'frames' | 'upload';
  priority: number;
  execute: () => Promise<any>;
}

class ParallelProcessor {
  private activeTasks = new Map<string, { type: string; startTime: number }>();
  private maxConcurrency = Math.min(navigator.hardwareConcurrency || 4, 2);
  private taskQueue: Array<{ id: string; execute: () => Promise<any>; priority: number }> = [];
  private isProcessingQueue = false;

  async processAudioExtraction(videoBlob: ArrayBuffer, fileName: string): Promise<ArrayBuffer> {
    const taskId = `audio-${Date.now()}`;
    console.log('[Event]ProcessAudio: Starting audio extraction for', fileName);
    this.trackTask(taskId, 'audio');
    
    eventBus.emit('worker:task-started', { taskId, type: 'audio' });
    taskManager.createTask(taskId, 'Extracting audio');
    
    try {
      const { memoryMonitor } = await import('./memoryMonitor');
      await memoryMonitor.throttleIfNeeded();
      
      const result = await this.extractAudio(videoBlob, fileName);
      taskManager.completeTask(taskId);
      console.log('[Event]ProcessAudio: Audio extraction completed successfully');
      eventBus.emit('worker:task-completed', { taskId, type: 'audio', result });
      return result;
    } catch (error) {
      taskManager.failTask(taskId);
      console.error('[Event]ProcessAudio: Audio extraction failed:', error);
      eventBus.emit('worker:task-failed', { taskId, type: 'audio', error });
      throw error;
    } finally {
      this.untrackTask(taskId);
    }
  }

  async processFrameExtraction(videoBlob: ArrayBuffer, frameCount: number = 12, startOffset: number = 0): Promise<string[]> {
    const taskId = `frames-${Date.now()}`;
    const safeFrameCount = Math.min(frameCount, 12);
    console.log('[Event]ProcessFrames: Starting frame extraction, count:', safeFrameCount, 'offset:', startOffset);
    this.trackTask(taskId, 'frames');
    
    eventBus.emit('worker:task-started', { taskId, type: 'frames' });
    taskManager.createTask(taskId, 'Extracting frames');
    
    try {
      const { memoryMonitor } = await import('./memoryMonitor');
      await memoryMonitor.throttleIfNeeded();
      
      const result = await this.extractFrames(videoBlob, safeFrameCount);
      taskManager.completeTask(taskId);
      console.log('[Event]ProcessFrames: Frame extraction completed, extracted:', result.length);
      eventBus.emit('worker:task-completed', { taskId, type: 'frames', result });
      return result;
    } catch (error) {
      taskManager.failTask(taskId);
      console.error('[Event]ProcessFrames: Frame extraction failed:', error);
      eventBus.emit('worker:task-failed', { taskId, type: 'frames', error });
      throw error;
    } finally {
      this.untrackTask(taskId);
    }
  }

  async processUpload(sasUrl: string, data: ArrayBuffer, contentType: string): Promise<void> {
    const taskId = `upload-${Date.now()}`;
    
    eventBus.emit('worker:task-started', { taskId, type: 'upload' });
    taskManager.createTask(taskId, 'Uploading file');
    
    try {
      await this.uploadFile(sasUrl, data, contentType);
      taskManager.completeTask(taskId);
      eventBus.emit('worker:task-completed', { taskId, type: 'upload' });
    } catch (error) {
      taskManager.failTask(taskId);
      eventBus.emit('worker:task-failed', { taskId, type: 'upload', error });
      throw error;
    }
  }

  async processParallel(tasks: Array<() => Promise<any>>): Promise<any[]> {
    // Process tasks sequentially to avoid memory issues
    const results = [];
    
    for (let i = 0; i < tasks.length; i++) {
      try {
        await this.waitForSlot();
        const result = await tasks[i]();
        results.push(result);
        await new Promise(resolve => setTimeout(resolve, 100)); // Brief pause between tasks
      } catch (error) {
        console.error(`Task ${i} failed:`, error);
        results.push(null);
      }
    }
    
    return results;
  }

  private async waitForSlot(): Promise<void> {
    while (this.activeTasks.size >= this.maxConcurrency) {
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }

  private trackTask(id: string, type: string): void {
    this.activeTasks.set(id, { type, startTime: Date.now() });
  }

  private untrackTask(id: string): void {
    this.activeTasks.delete(id);
  }

  private async extractAudio(videoBlob: ArrayBuffer, fileName: string): Promise<ArrayBuffer> {
    const { FFmpeg } = await import('@ffmpeg/ffmpeg');
    const ffmpeg = new FFmpeg();
    await ffmpeg.load();
    
    try {
      const inputName = `input_${Date.now()}.mp4`;
      const outputName = `output_${Date.now()}.wav`;
      
      await ffmpeg.writeFile(inputName, new Uint8Array(videoBlob));
      
      await ffmpeg.exec([
        '-i', inputName,
        '-vn',
        '-acodec', 'pcm_s16le',
        '-ar', '16000',
        '-ac', '1',
        outputName
      ]);
      
      const data = await ffmpeg.readFile(outputName);
      
      await ffmpeg.deleteFile(inputName);
      await ffmpeg.deleteFile(outputName);
      
      return (data as Uint8Array).buffer;
    } finally {
      ffmpeg.terminate();
    }
  }

  private async extractFrames(videoBlob: ArrayBuffer, frameCount: number = 12, startOffset: number = 0): Promise<string[]> {
    const safeFrameCount = Math.min(frameCount, 12);
    
    try {
      const { ffmpegService } = await import('./ffmpegService');
      const videoFile = new File([videoBlob], `temp_${Date.now()}.mp4`, { type: 'video/mp4' });
      
      const frameUrls = await ffmpegService.extractFrames(videoFile, safeFrameCount, (progress) => {
        taskManager.updateTask(taskId, { progress });
      }, startOffset);
      
      const { memoryMonitor } = await import('./memoryMonitor');
      memoryMonitor.forceGarbageCollection();
      
      return frameUrls;
    } catch (error) {
      throw new Error('Frame extraction failed due to memory constraints');
    }
  }

  private async uploadFile(sasUrl: string, data: ArrayBuffer, contentType: string): Promise<void> {
    const response = await fetch(sasUrl, {
      method: 'PUT',
      body: data,
      headers: {
        'x-ms-blob-type': 'BlockBlob',
        'Content-Type': contentType
      }
    });
    
    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }
  }

  getActiveTaskCount(): number {
    return this.activeTasks.size;
  }

  getTaskStats(): { active: number; types: Record<string, number>; oldestTask: number } {
    const types: Record<string, number> = {};
    let oldestTask = Date.now();
    
    this.activeTasks.forEach(({ type, startTime }) => {
      types[type] = (types[type] || 0) + 1;
      oldestTask = Math.min(oldestTask, startTime);
    });
    
    return {
      active: this.activeTasks.size,
      types,
      oldestTask: Date.now() - oldestTask
    };
  }
}

export const parallelProcessor = new ParallelProcessor();