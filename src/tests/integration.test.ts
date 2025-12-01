import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eventBus } from '../services/eventBus';
import { configureStore } from '@reduxjs/toolkit';
import editorReducer from '../store/editorSlice';
import projectReducer from '../store/projectSlice';

vi.mock('../services/projectService', () => ({
  projectService: {
    createProject: vi.fn(() => Promise.resolve({ id: '1', name: 'Test', autoExtractTranscript: true })),
    extractTranscript: vi.fn(() => Promise.resolve())
  }
}));

describe('Integration Tests', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({
      reducer: { editor: editorReducer, project: projectReducer }
    });
    eventBus['listeners'].clear();
  });

  it('should handle complete video import flow', async () => {
    const { setCurrentProject } = await import('../store/projectSlice');
    const { addImportedVideo } = await import('../store/editorSlice');
    
    // 1. Set project with auto-extract enabled
    store.dispatch(setCurrentProject({
      id: '1',
      name: 'Test',
      autoExtractTranscript: true,
      defaultTranscriptLanguage: 'en-US',
      hasTranscript: false,
      hasVocal: false,
      hasVocalTuning: false,
      hasVideoIndexer: false,
      createdAt: '2024-01-01'
    }));

    // 2. Import video
    const video = { id: '1', name: 'test.mp4', url: 'blob:test' };
    store.dispatch(addImportedVideo(video));

    // 3. Verify state
    const state = store.getState();
    expect(state.project.currentProject?.autoExtractTranscript).toBe(true);
    expect(state.editor.importedVideos).toContainEqual(video);
  });

  it('should handle event-driven workflow', async () => {
    const videoImportHandler = vi.fn();
    const transcriptHandler = vi.fn();

    eventBus.on('video:import', videoImportHandler);
    eventBus.on('ui:load-transcript', transcriptHandler);

    // Emit video import
    const file = new File(['test'], 'test.mp4', { type: 'video/mp4' });
    eventBus.emit('video:import', { file });

    // Emit transcript loaded
    const transcript = { segments: [], fullText: '', language: 'en' };
    eventBus.emit('ui:load-transcript', transcript);

    expect(videoImportHandler).toHaveBeenCalledWith({ file });
    expect(transcriptHandler).toHaveBeenCalledWith(transcript);
  });

  it('should coordinate Redux and EventBus', async () => {
    const { setCurrentVideo } = await import('../store/editorSlice');
    const loadVideoHandler = vi.fn();

    eventBus.on('ui:load-video', loadVideoHandler);

    // Dispatch Redux action
    const video = { videoUrl: 'test.mp4', fileName: 'test', frames: [], duration: 10 };
    store.dispatch(setCurrentVideo(video));

    // Emit corresponding event
    eventBus.emit('ui:load-video', { url: video.videoUrl });

    expect(store.getState().editor.currentVideo).toEqual(video);
    expect(loadVideoHandler).toHaveBeenCalledWith({ url: video.videoUrl });
  });
});
