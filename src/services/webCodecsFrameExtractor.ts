class WebCodecsFrameExtractor {
  private frameCache = new Map<string, string>();
  private worker: Worker | null = null;

  async extractFrames(videoFile: File, frameCount: number): Promise<string[]> {
    const cacheKey = `${videoFile.name}_${videoFile.size}`;
    
    // Check cache first
    const cached = this.getCachedFrames(cacheKey, frameCount);
    if (cached) return cached;

    // Extract frames on main thread
    return this.extractQuickFrames(videoFile, frameCount);
  }

  private async extractQuickFrames(videoFile: File, frameCount: number): Promise<string[]> {
    const video = document.createElement('video');
    video.src = URL.createObjectURL(videoFile);
    video.muted = true;
    
    await new Promise((resolve) => {
      video.onloadedmetadata = resolve;
    });

    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 68;
    const ctx = canvas.getContext('2d')!;
    
    const frames: string[] = [];
    const duration = video.duration;
    
    for (let i = 0; i < frameCount; i++) {
      // Distribute frames evenly across video duration
      const time = (i / (frameCount - 1)) * duration;
      video.currentTime = time;
      
      await new Promise((resolve) => {
        video.onseeked = resolve;
      });
      
      ctx.drawImage(video, 0, 0, 120, 68);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      frames.push(dataUrl);
      
      // Cache frame
      const cacheKey = `${videoFile.name}_${videoFile.size}`;
      this.frameCache.set(`${cacheKey}_${i}`, dataUrl);
    }
    
    URL.revokeObjectURL(video.src);
    return frames;
  }

  private startWorkerExtraction(videoFile: File, frameCount: number, cacheKey: string) {
    if (!this.worker) {
      this.worker = new Worker(new URL('../workers/frameWorker.ts', import.meta.url), { type: 'module' });
    }
    
    this.worker.postMessage({
      type: 'extractFrames',
      file: videoFile,
      frameCount,
      cacheKey
    });
  }

  onFramesUpdated(callback: (frames: string[]) => void) {
    if (!this.worker) return;
    
    this.worker.onmessage = (e) => {
      const { type, frames, cacheKey } = e.data;
      if (type === 'highQualityFrames') {
        const frameUrls = frames.map((blob: Blob) => URL.createObjectURL(blob));
        frameUrls.forEach((frameUrl: string, index: number) => {
          this.frameCache.set(`${cacheKey}_${index}`, frameUrl);
        });
        callback(frameUrls);
      }
    };
  }

  getCachedFrames(cacheKey: string, frameCount: number): string[] | null {
    const frames: string[] = [];
    
    for (let i = 0; i < frameCount; i++) {
      const frame = this.frameCache.get(`${cacheKey}_${i}`);
      if (!frame) return null;
      frames.push(frame);
    }
    
    return frames;
  }
}

export const webCodecsFrameExtractor = new WebCodecsFrameExtractor();