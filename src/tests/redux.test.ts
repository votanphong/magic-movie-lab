import { describe, it, expect } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import editorReducer, { setCurrentVideo, addImportedVideo, setVideoTranscript } from '../store/editorSlice';
import projectReducer, { setCurrentProject } from '../store/projectSlice';
import mediaReducer from '../store/mediaSlice';

describe('Redux Store', () => {
  describe('editorSlice', () => {
    const store = configureStore({ reducer: { editor: editorReducer } });

    it('should set current video', () => {
      const video = { videoUrl: 'test.mp4', fileName: 'test', frames: [], duration: 10 };
      store.dispatch(setCurrentVideo(video));
      expect(store.getState().editor.currentVideo).toEqual(video);
    });

    it('should add imported video', () => {
      const video = { id: '1', name: 'test.mp4', url: 'blob:test' };
      store.dispatch(addImportedVideo(video));
      expect(store.getState().editor.importedVideos).toContainEqual(video);
    });

    it('should set video transcript', () => {
      const transcript = { segments: [{ text: 'test', startTime: 0, endTime: 1 }], fullText: 'test', language: 'en' };
      store.dispatch(setVideoTranscript(transcript));
      expect(store.getState().editor.videoTranscript).toEqual(transcript);
    });
  });

  describe('projectSlice', () => {
    const store = configureStore({ reducer: { project: projectReducer } });

    it('should set current project', () => {
      const project = { 
        id: '1', 
        name: 'Test', 
        hasTranscript: false, 
        hasVocal: false, 
        hasVocalTuning: false, 
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'en-US',
        createdAt: '2024-01-01'
      };
      store.dispatch(setCurrentProject(project));
      expect(store.getState().project.currentProject).toEqual(project);
    });
  });
});
