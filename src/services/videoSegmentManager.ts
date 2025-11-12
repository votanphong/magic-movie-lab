interface VideoSegment {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
  originalIndex: number;
}

class VideoSegmentManager {
  private segments: VideoSegment[] = [];
  private videoElement: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;

  initialize(videoElement: HTMLVideoElement) {
    this.videoElement = videoElement;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
  }

  setSegments(transcriptSegments: any[]) {
    this.segments = (transcriptSegments || []).flatMap((segment, segmentIndex) => {
      const sentences = segment.text.split(/(?<=\.\s)/).filter(s => s.trim());
      const segmentDuration = segment.endTime - segment.startTime;
      
      return sentences.map((sentence, sentenceIndex) => ({
        id: `${segmentIndex}-${sentenceIndex}`,
        startTime: (segment?.startTime || 0) + (sentenceIndex / sentences.length) * segmentDuration,
        endTime: (segment?.startTime || 0) + ((sentenceIndex + 1) / sentences.length) * segmentDuration,
        text: sentence.trim(),
        originalIndex: segmentIndex * 100 + sentenceIndex
      }));
    });
  }

  reorderSegments(newOrder: string[]): VideoSegment[] {
    const reorderedSegments = newOrder.map(id => 
      this.segments.find(s => s.id === id)
    ).filter(Boolean) as VideoSegment[];

    // Recalculate timing for reordered segments
    let currentTime = 0;
    return reorderedSegments.map(segment => {
      const duration = segment.endTime - segment.startTime;
      const newSegment = {
        ...segment,
        startTime: currentTime,
        endTime: currentTime + duration
      };
      currentTime += duration;
      return newSegment;
    });
  }

  async createPreviewVideo(reorderedSegments: VideoSegment[]): Promise<Blob> {
    if (!this.videoElement || !this.canvas || !this.ctx) {
      throw new Error('Video segment manager not initialized');
    }

    const chunks: Blob[] = [];
    
    for (const segment of reorderedSegments) {
      const blob = await this.extractSegment(segment.startTime, segment.endTime);
      chunks.push(blob);
    }

    return new Blob(chunks, { type: 'video/mp4' });
  }

  private async extractSegment(startTime: number, endTime: number): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.videoElement || !this.canvas || !this.ctx) return;

      this.videoElement.currentTime = startTime;
      this.videoElement.onseeked = () => {
        if (!this.canvas || !this.ctx || !this.videoElement) return;
        
        this.canvas.width = this.videoElement.videoWidth;
        this.canvas.height = this.videoElement.videoHeight;
        this.ctx.drawImage(this.videoElement, 0, 0);
        
        this.canvas.toBlob((blob) => {
          resolve(blob || new Blob());
        }, 'video/mp4');
      };
    });
  }
}

export const videoSegmentManager = new VideoSegmentManager();