import { store } from '../store/store';
import { startProcessing, updateVideoStatus, completeProcessing, setWorkerActive } from '../store/videoProcessingSlice';
import type { VideoProcessingStatus } from '../store/videoProcessingSlice';
import { api } from '../lib/api';

interface VideoDetailsResponse {
  videoId: string;
  fileName: string;
  video480pUrl?: string;
  hasTranscript: boolean;
  transcriptUrl?: string;
  hasVocal: boolean;
  vocalUrl?: string;
  hasTextEmbedding: boolean;
}

class VideoStatusWorker {
  private checkInterval = 3000;
  private activeChecks = new Map<string, NodeJS.Timeout>();

  startChecking(projectId: string, videoId: string, fileName: string) {
    const key = `${projectId}-${videoId}`;
    if (this.activeChecks.has(key)) return;

    // Initialize processing status in Redux
    store.dispatch(startProcessing({ videoId, fileName }));
    store.dispatch(setWorkerActive(true));

    const intervalId = setInterval(async () => {
      try {
        const status = await this.checkStatus(projectId, videoId, fileName);
        store.dispatch(updateVideoStatus(status));

        // Update status in videoProcessing slice only, don't touch editor slice
        // This prevents re-renders and video re-fetching

        // Stop checking if both are completed
        if (status.transcriptStatus === 'completed' && status.embeddingStatus === 'completed') {
          store.dispatch(completeProcessing(videoId));
          this.stopChecking(projectId, videoId);
        }
      } catch (error) {
        console.error('Status check failed:', error);
      }
    }, this.checkInterval);

    this.activeChecks.set(key, intervalId);
  }

  stopChecking(projectId: string, videoId: string) {
    const key = `${projectId}-${videoId}`;
    const intervalId = this.activeChecks.get(key);
    if (intervalId) {
      clearInterval(intervalId);
      this.activeChecks.delete(key);
    }
    
    // Update worker status if no active checks
    if (this.activeChecks.size === 0) {
      store.dispatch(setWorkerActive(false));
    }
  }

  stopAll() {
    this.activeChecks.forEach(id => clearInterval(id));
    this.activeChecks.clear();
    store.dispatch(setWorkerActive(false));
  }

  private async checkStatus(projectId: string, videoId: string, fileName: string): Promise<VideoProcessingStatus> {
    try {
      const response = await api.get(`/project/${projectId}/video/${videoId}`);
      const videoDetails: VideoDetailsResponse = response.data;
      
      // Determine transcript status
      const transcriptStatus = videoDetails.hasTranscript && videoDetails.transcriptUrl ? 'completed' : 'processing';
      
      // Determine embedding status
      const embeddingStatus = videoDetails.hasTextEmbedding ? 'completed' : 'processing';

      return {
        videoId,
        fileName: videoDetails.fileName,
        transcriptStatus,
        embeddingStatus,
        lastChecked: Date.now()
      };
    } catch (error: any) {
      // Handle 404 as processing state
      if (error.response?.status === 404) {
        return {
          videoId,
          fileName,
          transcriptStatus: 'processing' as const,
          embeddingStatus: 'processing' as const,
          lastChecked: Date.now()
        };
      }
      
      console.error('Failed to check video status:', error);
      return {
        videoId,
        fileName,
        transcriptStatus: 'processing' as const,
        embeddingStatus: 'processing' as const,
        lastChecked: Date.now()
      };
    }
  }
}

export const videoStatusWorker = new VideoStatusWorker();
