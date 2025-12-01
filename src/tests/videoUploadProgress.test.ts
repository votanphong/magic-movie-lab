import { describe, it, expect, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import editorReducer, { addUploadingVideo, updateUploadProgress, removeUploadingVideo } from '../store/editorSlice';

describe('Video Upload Progress (TDD)', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({ reducer: { editor: editorReducer } });
  });

  it('should add video to uploading list with 0% progress', () => {
    const video = { id: '1', name: 'test.mp4', progress: 0 };
    
    store.dispatch(addUploadingVideo(video));
    
    const state = store.getState().editor;
    expect(state.uploadingVideos).toHaveLength(1);
    expect(state.uploadingVideos[0]).toEqual(video);
    expect(state.uploadingVideos[0].progress).toBe(0);
  });

  it('should update upload progress for specific video', () => {
    store.dispatch(addUploadingVideo({ id: '1', name: 'test.mp4', progress: 0 }));
    
    store.dispatch(updateUploadProgress({ id: '1', progress: 50 }));
    
    const state = store.getState().editor;
    expect(state.uploadingVideos[0].progress).toBe(50);
  });

  it('should remove video from uploading list when complete', () => {
    store.dispatch(addUploadingVideo({ id: '1', name: 'test.mp4', progress: 0 }));
    store.dispatch(updateUploadProgress({ id: '1', progress: 100 }));
    
    store.dispatch(removeUploadingVideo('1'));
    
    const state = store.getState().editor;
    expect(state.uploadingVideos).toHaveLength(0);
  });

  it('should handle multiple uploading videos', () => {
    store.dispatch(addUploadingVideo({ id: '1', name: 'video1.mp4', progress: 0 }));
    store.dispatch(addUploadingVideo({ id: '2', name: 'video2.mp4', progress: 0 }));
    
    store.dispatch(updateUploadProgress({ id: '1', progress: 30 }));
    store.dispatch(updateUploadProgress({ id: '2', progress: 60 }));
    
    const state = store.getState().editor;
    expect(state.uploadingVideos).toHaveLength(2);
    expect(state.uploadingVideos[0].progress).toBe(30);
    expect(state.uploadingVideos[1].progress).toBe(60);
  });
});
