import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { videoStatusWorker } from '../videoStatusWorker';

// Mock store
const mockDispatch = vi.fn();
vi.mock('../../store/store', () => ({
  store: {
    dispatch: mockDispatch
  }
}));

// Mock fetch
global.fetch = vi.fn();

describe('VideoStatusWorker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    videoStatusWorker.stopAll();
    vi.useRealTimers();
  });

  it('should start checking and dispatch to Redux', () => {
    videoStatusWorker.startChecking('project1', 'video1', 'test.mp4');
    
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'videoProcessing/startProcessing',
      payload: { videoId: 'video1', fileName: 'test.mp4' }
    });
    
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'videoProcessing/setWorkerActive',
      payload: true
    });
  });

  it('should dispatch status updates', async () => {
    const mockResponse = {
      ok: true,
      headers: { get: () => 'application/json' },
      json: () => Promise.resolve({
        videoId: 'video1',
        fileName: 'test.mp4',
        hasTranscript: true,
        hasTextEmbedding: false
      })
    };

    vi.mocked(fetch).mockResolvedValue(mockResponse as any);

    videoStatusWorker.startChecking('project1', 'video1', 'test.mp4');
    await vi.advanceTimersByTimeAsync(3000);

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'videoProcessing/updateVideoStatus',
      payload: expect.objectContaining({
        videoId: 'video1',
        transcriptStatus: 'completed',
        embeddingStatus: 'processing'
      })
    });
  });

  it('should complete processing when both are done', async () => {
    const mockResponse = {
      ok: true,
      headers: { get: () => 'application/json' },
      json: () => Promise.resolve({
        videoId: 'video1',
        fileName: 'test.mp4',
        hasTranscript: true,
        hasTextEmbedding: true
      })
    };

    vi.mocked(fetch).mockResolvedValue(mockResponse as any);

    videoStatusWorker.startChecking('project1', 'video1', 'test.mp4');
    await vi.advanceTimersByTimeAsync(3000);

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'videoProcessing/completeProcessing',
      payload: 'video1'
    });
  });

  it('should set worker inactive when stopping all', () => {
    videoStatusWorker.startChecking('project1', 'video1', 'test.mp4');
    videoStatusWorker.stopAll();

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'videoProcessing/setWorkerActive',
      payload: false
    });
  });
});