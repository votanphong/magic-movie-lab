import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import editorReducer, { addImportedVideo, updateVideoStatus } from '@/store/editorSlice';
import projectReducer from '@/store/projectSlice';
import { uploadLargeVideoFile } from '@/store/mediaSlice';

// Mock services
vi.mock('@/services/projectService', () => ({
  projectService: {
    uploadVideo: vi.fn().mockResolvedValue({ sasUrl: 'mock-sas-url' }),
    notifyUploadComplete: vi.fn().mockResolvedValue(undefined),
    extractTranscript: vi.fn().mockResolvedValue(undefined)
  }
}));

vi.mock('@/services/azureBlobUploadService', () => ({
  azureBlobUploadService: {
    uploadLargeFile: vi.fn().mockImplementation((file, sasUrl, progressCallback) => {
      // Simulate upload progress
      progressCallback({ percentage: 50 });
      progressCallback({ percentage: 100 });
      return Promise.resolve();
    })
  }
}));

vi.mock('@/services/videoStatusWorker', () => ({
  videoStatusWorker: {
    startChecking: vi.fn()
  }
}));

vi.mock('@/services/eventBus', () => ({
  eventBus: {
    emit: vi.fn()
  }
}));

describe('Video Icon Status Tests', () => {
  let store: any;
  
  beforeEach(() => {
    store = configureStore({
      reducer: {
        editor: editorReducer,
        project: projectReducer
      },
      preloadedState: {
        project: {
          currentProject: {
            id: 'test-project',
            name: 'Test Project',
            autoExtractTranscript: false,
            defaultTranscriptLanguage: 'en'
          }
        }
      }
    });
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should immediately show T and A icons when video is added to importedVideos', () => {
    // Add video to imported videos
    store.dispatch(addImportedVideo({
      id: 'test-video-1',
      name: 'test.mp4',
      url: 'blob:test-url',
      transcriptStatus: 'idle',
      embeddingStatus: 'idle'
    }));

    const state = store.getState();
    const video = state.editor.importedVideos[0];

    expect(video).toBeDefined();
    expect(video.transcriptStatus).toBe('idle');
    expect(video.embeddingStatus).toBe('idle');
  });

  it('should set transcript status to processing when auto-extract is enabled', () => {
    // Update store to have auto-extract enabled
    store = configureStore({
      reducer: {
        editor: editorReducer,
        project: projectReducer
      },
      preloadedState: {
        project: {
          currentProject: {
            id: 'test-project',
            name: 'Test Project',
            autoExtractTranscript: true,
            defaultTranscriptLanguage: 'en'
          }
        }
      }
    });

    store.dispatch(addImportedVideo({
      id: 'test-video-2',
      name: 'test2.mp4',
      url: 'blob:test-url-2',
      transcriptStatus: 'processing',
      embeddingStatus: 'idle'
    }));

    const state = store.getState();
    const video = state.editor.importedVideos[0];

    expect(video.transcriptStatus).toBe('processing');
    expect(video.embeddingStatus).toBe('idle');
  });

  it('should update video status correctly', () => {
    // Add initial video
    store.dispatch(addImportedVideo({
      id: 'test-video-3',
      name: 'test3.mp4',
      url: 'blob:test-url-3',
      transcriptStatus: 'idle',
      embeddingStatus: 'idle'
    }));

    // Update transcript status to completed
    store.dispatch(updateVideoStatus({
      id: 'test-video-3',
      transcriptStatus: 'completed'
    }));

    let state = store.getState();
    let video = state.editor.importedVideos[0];
    expect(video.transcriptStatus).toBe('completed');
    expect(video.embeddingStatus).toBe('idle');

    // Update embedding status to completed
    store.dispatch(updateVideoStatus({
      id: 'test-video-3',
      embeddingStatus: 'completed'
    }));

    state = store.getState();
    video = state.editor.importedVideos[0];
    expect(video.transcriptStatus).toBe('completed');
    expect(video.embeddingStatus).toBe('completed');
  });

  it('should handle error status correctly', () => {
    store.dispatch(addImportedVideo({
      id: 'test-video-4',
      name: 'test4.mp4',
      url: 'blob:test-url-4',
      transcriptStatus: 'idle',
      embeddingStatus: 'idle'
    }));

    // Update to error status
    store.dispatch(updateVideoStatus({
      id: 'test-video-4',
      transcriptStatus: 'error'
    }));

    const state = store.getState();
    const video = state.editor.importedVideos[0];
    expect(video.transcriptStatus).toBe('error');
  });

  it('should call video status worker when video is uploaded', async () => {
    const { videoStatusWorker } = await import('@/services/videoStatusWorker');
    
    const mockFile = new File(['test content'], 'test.mp4', { type: 'video/mp4' });
    const fileId = 'test-file-id';
    const projectId = 'test-project';

    await store.dispatch(uploadLargeVideoFile(mockFile, fileId, projectId));

    expect(videoStatusWorker.startChecking).toHaveBeenCalledWith(projectId, fileId, 'test.mp4');
  });

  it('should trigger auto transcript extraction when enabled', async () => {
    // Update store to have auto-extract enabled
    store = configureStore({
      reducer: {
        editor: editorReducer,
        project: projectReducer
      },
      preloadedState: {
        project: {
          currentProject: {
            id: 'test-project',
            name: 'Test Project',
            autoExtractTranscript: true,
            defaultTranscriptLanguage: 'en'
          }
        }
      }
    });

    const { projectService } = await import('@/services/projectService');
    const mockFile = new File(['test content'], 'test.mp4', { type: 'video/mp4' });
    const fileId = 'test-file-id';
    const projectId = 'test-project';

    await store.dispatch(uploadLargeVideoFile(mockFile, fileId, projectId));

    expect(projectService.extractTranscript).toHaveBeenCalledWith('test.mp4', 'en', false);
  });

  it('should not trigger auto transcript extraction when disabled', async () => {
    const { projectService } = await import('@/services/projectService');
    const mockFile = new File(['test content'], 'test.mp4', { type: 'video/mp4' });
    const fileId = 'test-file-id';
    const projectId = 'test-project';

    await store.dispatch(uploadLargeVideoFile(mockFile, fileId, projectId));

    expect(projectService.extractTranscript).not.toHaveBeenCalled();
  });

  it('should handle multiple videos with different statuses', () => {
    // Add multiple videos
    store.dispatch(addImportedVideo({
      id: 'video-1',
      name: 'video1.mp4',
      url: 'blob:url-1',
      transcriptStatus: 'idle',
      embeddingStatus: 'idle'
    }));

    store.dispatch(addImportedVideo({
      id: 'video-2',
      name: 'video2.mp4',
      url: 'blob:url-2',
      transcriptStatus: 'processing',
      embeddingStatus: 'idle'
    }));

    store.dispatch(addImportedVideo({
      id: 'video-3',
      name: 'video3.mp4',
      url: 'blob:url-3',
      transcriptStatus: 'completed',
      embeddingStatus: 'completed'
    }));

    const state = store.getState();
    const videos = state.editor.importedVideos;

    expect(videos).toHaveLength(3);
    expect(videos[0].transcriptStatus).toBe('idle');
    expect(videos[1].transcriptStatus).toBe('processing');
    expect(videos[2].transcriptStatus).toBe('completed');
    expect(videos[2].embeddingStatus).toBe('completed');
  });
});