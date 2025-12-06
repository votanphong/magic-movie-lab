import { ffmpegService } from './ffmpegService';
import { projectService } from './projectService';

export interface ProcessingStatus {
  stage: 'initializing' | 'extracting_audio' | 'uploading_audio' | 'extracting_frames' | 'uploading_frames' | 'loading_transcript' | 'backend_processing' | 'completed' | 'error';
  progress: number;
  message: string;
  error?: string;
}

export class VideoProcessingTransaction {
  private onStatusUpdate: (status: ProcessingStatus) => void;
  private fileName: string;
  private videoBlob: Blob;

  constructor(fileName: string, videoBlob: Blob, onStatusUpdate: (status: ProcessingStatus) => void) {
    this.fileName = fileName;
    this.videoBlob = videoBlob;
    this.onStatusUpdate = onStatusUpdate;
  }

  async execute(): Promise<void> {
    try {
      this.updateStatus('initializing', 0, 'Initializing FFmpeg...');
      await this.initialize();
      
      this.updateStatus('extracting_frames', 30, 'Extracting frames...');
      const frames = await this.extractFrames();
      
      this.updateStatus('loading_transcript', 70, 'Loading transcript...');
      await this.loadTranscript();
      
      this.updateStatus('completed', 100, 'Video ready for editing');
      
      // Background processing
      this.processInBackground(frames);
    } catch (error) {
      this.updateStatus('error', 0, 'Processing failed', error instanceof Error ? error.message : 'Unknown error');
      throw error;
    }
  }

  private async processInBackground(frames: Blob[]): Promise<void> {
    try {
      console.log('Starting background processing...');
      
      console.log('Extracting high-res audio...');
      const audioBlob = await this.extractAudio();
      console.log('Audio extracted, size:', audioBlob.size);
      
      console.log('Uploading audio...');
      await this.processAudio(audioBlob);
      console.log('Audio uploaded');
      
      console.log('Uploading frames...');
      await this.processFrames(frames);
      console.log('Frames uploaded');
      
      console.log('Extracting transcript...');
      await this.extractTranscript();
      console.log('Transcript extracted');
      
      console.log('Background processing completed');
    } catch (error) {
      console.error('Background processing failed:', error);
    }
  }

  private async initialize(): Promise<void> {
    await ffmpegService.initialize();
  }

  private async extractFrames(): Promise<Blob[]> {
    return await ffmpegService.extractHighResFrames(this.videoBlob as File, 10);
  }

  private async extractAudio(): Promise<Blob> {
    return await ffmpegService.extractAudioAsWav(this.videoBlob as File);
  }

  private async processFrames(frames: Blob[]): Promise<void> {
    for (let i = 0; i < frames.length; i++) {
      const sasResponse = await projectService.uploadFrames(this.fileName, i);
      await fetch(sasResponse.sasUrl, {
        method: 'PUT',
        body: frames[i],
        headers: { 'x-ms-blob-type': 'BlockBlob' }
      });
    }
  }

  private async processAudio(audioBlob: Blob): Promise<void> {
    const sasResponse = await projectService.uploadAudio(this.fileName);
    await fetch(sasResponse.sasUrl, {
      method: 'PUT',
      body: audioBlob,
      headers: { 'x-ms-blob-type': 'BlockBlob' }
    });
  }

  private async loadTranscript(): Promise<void> {
    const resources = await projectService.getProjectResources();
    if (resources.transcriptUrl) {
      const response = await fetch(resources.transcriptUrl);
      const transcript = await response.json();
      
      const { store } = await import('@/store/store');
      const { setVideoTranscript } = await import('@/store/editorSlice');
      
      const segments = (transcript.Segments || transcript.segments || []).map((seg: any) => ({
        text: seg.Text || seg.text || '',
        startTime: seg.StartTime || seg.startTime || 0,
        endTime: seg.EndTime || seg.endTime || 0,
        confidence: seg.Confidence || seg.confidence || 0
      }));
      
      console.log('Loaded transcript segments:', segments.length);
      
      store.dispatch(setVideoTranscript({
        segments,
        fullText: transcript.FullText || transcript.fullText || '',
        language: transcript.Language || transcript.language || 'en'
      }));
    }
  }

  private async extractTranscript(): Promise<void> {
    await projectService.extractTranscript(this.fileName);
    await this.loadTranscript();
  }



  private updateStatus(stage: ProcessingStatus['stage'], progress: number, message: string, error?: string): void {
    this.onStatusUpdate({ stage, progress, message, error });
  }
}

export const videoProcessingService = {
  createTransaction(fileName: string, videoBlob: Blob, onStatusUpdate: (status: ProcessingStatus) => void): VideoProcessingTransaction {
    return new VideoProcessingTransaction(fileName, videoBlob, onStatusUpdate);
  },

  async generateDraftPreview(projectId: string, videoUrl: string, timeline: any): Promise<void> {
    const { eventBus } = await import('./eventBus');
    
    try {
      eventBus.emit('draft-preview-progress', {
        progress: 0,
        status: 'Loading video timeline...',
        stage: 'loading'
      });

      // Extract segments in background
      eventBus.emit('draft-preview-progress', {
        progress: 10,
        status: 'Extracting video segments...',
        stage: 'extracting'
      });

      const segments: Blob[] = [];
      for (let i = 0; i < timeline.segments.length; i++) {
        const segment = timeline.segments[i];
        const blob = await ffmpegService.extractSegment(
          videoUrl,
          segment.sourceTimeRange.start,
          segment.sourceTimeRange.end
        );
        segments.push(blob);
        
        const progress = 10 + (i / timeline.segments.length) * 60;
        eventBus.emit('draft-preview-progress', {
          progress,
          status: `Extracting segment ${i + 1}/${timeline.segments.length}...`,
          stage: 'extracting'
        });
      }

      // Concatenate segments
      eventBus.emit('draft-preview-progress', {
        progress: 70,
        status: 'Combining segments...',
        stage: 'concatenating'
      });

      const finalVideo = await ffmpegService.concatenateSegments(segments, false);
      const previewUrl = URL.createObjectURL(finalVideo);

      eventBus.emit('draft-preview-progress', {
        progress: 100,
        status: 'Preview ready!',
        stage: 'completed'
      });

      eventBus.emit('draft-preview-completed', {
        previewUrl,
        projectId
      });
    } catch (error) {
      console.error('Error generating draft preview:', error);
      eventBus.emit('draft-preview-progress', {
        progress: 0,
        status: 'Error generating preview',
        stage: 'error'
      });
    }
  }
};