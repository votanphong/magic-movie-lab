import { describe, it, expect, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import editorReducer, { 
  addUploadingVideo, 
  updateUploadProgress, 
  completeUploadingVideo,
  type UploadingVideo 
} from '@/store/editorSlice';

describe('Upload Completion Behavior - TDD', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        editor: editorReducer
      }
    });
  });

  it('should mark video as completed when upload finishes', () => {
    // Arrange
    const video: UploadingVideo = {
      id: 'video-1',
      name: 'test.mp4',
      progress: 0
    };

    // Act
    store.dispatch(addUploadingVideo(video));
    store.dispatch(updateUploadProgress({ id: 'video-1', progress: 100 }));
    store.dispatch(completeUploadingVideo('video-1'));

    // Assert
    const state = store.getState().editor;
    const uploadedVideo = state.uploadingVideos.find(v => v.id === 'video-1');
    
    expect(uploadedVideo).toBeDefined();
    expect(uploadedVideo?.progress).toBe(100);
    expect(uploadedVideo?.completed).toBe(true);
  });

  it('should keep video name visible after upload completes', () => {
    // Arrange
    const video: UploadingVideo = {
      id: 'video-1',
      name: 'my-video.mp4',
      progress: 0
    };

    // Act
    store.dispatch(addUploadingVideo(video));
    store.dispatch(completeUploadingVideo('video-1'));

    // Assert
    const state = store.getState().editor;
    const uploadedVideo = state.uploadingVideos.find(v => v.id === 'video-1');
    
    expect(uploadedVideo?.name).toBe('my-video.mp4');
    expect(uploadedVideo?.completed).toBe(true);
  });

  it('should hide progress indicator but show name when completed', () => {
    // Arrange
    const video: UploadingVideo = {
      id: 'video-1',
      name: 'test.mp4',
      progress: 50
    };

    // Act
    store.dispatch(addUploadingVideo(video));
    store.dispatch(completeUploadingVideo('video-1'));

    // Assert
    const state = store.getState().editor;
    const uploadedVideo = state.uploadingVideos.find(v => v.id === 'video-1');
    
    // Video should be marked as completed (progress indicator hidden in UI)
    expect(uploadedVideo?.completed).toBe(true);
    // But name should still be available
    expect(uploadedVideo?.name).toBe('test.mp4');
  });

  it('should allow multiple completed videos to coexist', () => {
    // Arrange
    const video1: UploadingVideo = { id: 'video-1', name: 'video1.mp4', progress: 0 };
    const video2: UploadingVideo = { id: 'video-2', name: 'video2.mp4', progress: 0 };

    // Act
    store.dispatch(addUploadingVideo(video1));
    store.dispatch(addUploadingVideo(video2));
    store.dispatch(completeUploadingVideo('video-1'));
    store.dispatch(completeUploadingVideo('video-2'));

    // Assert
    const state = store.getState().editor;
    const completedVideos = state.uploadingVideos.filter(v => v.completed);
    
    expect(completedVideos).toHaveLength(2);
    expect(completedVideos[0].name).toBe('video1.mp4');
    expect(completedVideos[1].name).toBe('video2.mp4');
  });

  it('should not show progress percentage when completed', () => {
    // Arrange
    const video: UploadingVideo = {
      id: 'video-1',
      name: 'test.mp4',
      progress: 100
    };

    // Act
    store.dispatch(addUploadingVideo(video));
    store.dispatch(completeUploadingVideo('video-1'));

    // Assert
    const state = store.getState().editor;
    const uploadedVideo = state.uploadingVideos.find(v => v.id === 'video-1');
    
    // Completed flag indicates progress should not be shown
    expect(uploadedVideo?.completed).toBe(true);
  });
});
