import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { videoStatusWorker } from '@/services/videoStatusWorker';
import { eventBus } from '@/services/eventBus';

// Mock projectService
const mockProjectService = {
  getProjectResources: vi.fn()
};

vi.mock('@/services/projectService', () => ({
  projectService: mockProjectService
}));

// Mock eventBus
vi.mock('@/services/eventBus', () => ({
  eventBus: {
    emit: vi.fn()
  }
}));

describe('VideoStatusWorker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    videoStatusWorker.stopAll();
  });

  it('should start checking video status', async () => {
    mockProjectService.getProjectResources.mockResolvedValue({
      uploadedVideos: [{
        fileName: 'test.mp4',
        transcriptUrl: null,
        hasEmbeddings: false
      }]
    });

    videoStatusWorker.startChecking('project-1', 'video-1', 'test.mp4');

    // Fast-forward time to trigger the interval
    await vi.advanceTimersByTimeAsync(3000);

    expect(mockProjectService.getProjectResources).toHaveBeenCalledWith('project-1', true);
    expect(eventBus.emit).toHaveBeenCalledWith('video:status-updated', {
      videoId: 'video-1',
      fileName: 'test.mp4',
      transcriptStatus: 'processing',
      embeddingStatus: 'idle'
    });
  });

  it('should detect completed transcript status', async () => {
    mockProjectService.getProjectResources.mockResolvedValue({
      uploadedVideos: [{
        fileName: 'test.mp4',
        transcriptUrl: 'https://example.com/transcript.json',
        hasEmbeddings: false
      }]
    });

    videoStatusWorker.startChecking('project-1', 'video-1', 'test.mp4');

    await vi.advanceTimersByTimeAsync(3000);

    expect(eventBus.emit).toHaveBeenCalledWith('video:status-updated', {
      videoId: 'video-1',
      fileName: 'test.mp4',
      transcriptStatus: 'completed',
      embeddingStatus: 'idle'
    });
  });

  it('should detect completed embeddings status', async () => {
    mockProjectService.getProjectResources.mockResolvedValue({
      uploadedVideos: [{
        fileName: 'test.mp4',
        transcriptUrl: 'https://example.com/transcript.json',
        hasEmbeddings: true
      }]
    });

    videoStatusWorker.startChecking('project-1', 'video-1', 'test.mp4');

    await vi.advanceTimersByTimeAsync(3000);

    expect(eventBus.emit).toHaveBeenCalledWith('video:status-updated', {
      videoId: 'video-1',
      fileName: 'test.mp4',
      transcriptStatus: 'completed',
      embeddingStatus: 'completed'
    });
  });

  it('should stop checking when both transcript and embeddings are completed', async () => {
    mockProjectService.getProjectResources.mockResolvedValue({
      uploadedVideos: [{
        fileName: 'test.mp4',
        transcriptUrl: 'https://example.com/transcript.json',
        hasEmbeddings: true
      }]
    });

    videoStatusWorker.startChecking('project-1', 'video-1', 'test.mp4');

    // First check
    await vi.advanceTimersByTimeAsync(3000);
    expect(mockProjectService.getProjectResources).toHaveBeenCalledTimes(1);

    // Should not check again after completion
    await vi.advanceTimersByTimeAsync(3000);
    expect(mockProjectService.getProjectResources).toHaveBeenCalledTimes(1);
  });

  it('should handle API errors gracefully', async () => {
    mockProjectService.getProjectResources.mockRejectedValue(new Error('API Error'));

    videoStatusWorker.startChecking('project-1', 'video-1', 'test.mp4');

    await vi.advanceTimersByTimeAsync(3000);

    expect(eventBus.emit).toHaveBeenCalledWith('video:status-updated', {
      videoId: 'video-1',
      fileName: 'test.mp4',
      transcriptStatus: 'error',
      embeddingStatus: 'error'
    });
  });

  it('should stop checking on error status', async () => {
    mockProjectService.getProjectResources.mockRejectedValue(new Error('API Error'));

    videoStatusWorker.startChecking('project-1', 'video-1', 'test.mp4');

    // First check (error)
    await vi.advanceTimersByTimeAsync(3000);
    expect(mockProjectService.getProjectResources).toHaveBeenCalledTimes(1);

    // Should not check again after error
    await vi.advanceTimersByTimeAsync(3000);
    expect(mockProjectService.getProjectResources).toHaveBeenCalledTimes(1);
  });

  it('should handle multiple videos independently', async () => {
    mockProjectService.getProjectResources
      .mockResolvedValueOnce({
        uploadedVideos: [{
          fileName: 'test1.mp4',
          transcriptUrl: null,
          hasEmbeddings: false
        }]
      })
      .mockResolvedValueOnce({
        uploadedVideos: [{
          fileName: 'test2.mp4',
          transcriptUrl: 'https://example.com/transcript.json',
          hasEmbeddings: false
        }]
      });

    videoStatusWorker.startChecking('project-1', 'video-1', 'test1.mp4');
    videoStatusWorker.startChecking('project-1', 'video-2', 'test2.mp4');

    await vi.advanceTimersByTimeAsync(3000);

    expect(eventBus.emit).toHaveBeenCalledWith('video:status-updated', {
      videoId: 'video-1',
      fileName: 'test1.mp4',
      transcriptStatus: 'processing',
      embeddingStatus: 'idle'
    });

    expect(eventBus.emit).toHaveBeenCalledWith('video:status-updated', {
      videoId: 'video-2',
      fileName: 'test2.mp4',
      transcriptStatus: 'completed',
      embeddingStatus: 'idle'
    });
  });

  it('should stop specific video checking', async () => {
    mockProjectService.getProjectResources.mockResolvedValue({
      uploadedVideos: [{
        fileName: 'test.mp4',
        transcriptUrl: null,
        hasEmbeddings: false
      }]
    });

    videoStatusWorker.startChecking('project-1', 'video-1', 'test.mp4');
    
    // First check
    await vi.advanceTimersByTimeAsync(3000);
    expect(mockProjectService.getProjectResources).toHaveBeenCalledTimes(1);

    // Stop checking
    videoStatusWorker.stopChecking('project-1', 'video-1');

    // Should not check again
    await vi.advanceTimersByTimeAsync(3000);
    expect(mockProjectService.getProjectResources).toHaveBeenCalledTimes(1);
  });

  it('should stop all video checking', async () => {
    mockProjectService.getProjectResources.mockResolvedValue({
      uploadedVideos: [{
        fileName: 'test.mp4',
        transcriptUrl: null,
        hasEmbeddings: false
      }]
    });

    videoStatusWorker.startChecking('project-1', 'video-1', 'test1.mp4');
    videoStatusWorker.startChecking('project-1', 'video-2', 'test2.mp4');
    
    // First check
    await vi.advanceTimersByTimeAsync(3000);
    expect(mockProjectService.getProjectResources).toHaveBeenCalledTimes(2);

    // Stop all checking
    videoStatusWorker.stopAll();

    // Should not check again
    await vi.advanceTimersByTimeAsync(3000);
    expect(mockProjectService.getProjectResources).toHaveBeenCalledTimes(2);
  });
});