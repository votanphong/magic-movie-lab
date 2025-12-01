import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { TranscriptViewer } from '../components/editor/TranscriptViewer';
import editorReducer from '../store/editorSlice';
import projectReducer from '../store/projectSlice';

const createMockStore = (state: any) => configureStore({
  reducer: { editor: editorReducer, project: projectReducer },
  preloadedState: state
});

describe('TranscriptViewer', () => {
  it('should show "Generate Transcript" button when no auto-extract', () => {
    const store = createMockStore({
      editor: { currentVideo: { fileName: 'test.mp4' }, currentTime: 0, workingSegments: [], isGeneratingVideo: false, hasUnsavedChanges: false, isVideoLoading: false },
      project: { currentProject: { autoExtractTranscript: false } }
    });

    render(
      <Provider store={store}>
        <TranscriptViewer />
      </Provider>
    );

    expect(screen.getByText('Generate Transcript')).toBeInTheDocument();
  });

  it('should hide button when auto-extract enabled', () => {
    const store = createMockStore({
      editor: { currentVideo: { fileName: 'test.mp4' }, currentTime: 0, workingSegments: [], isGeneratingVideo: false, hasUnsavedChanges: false, isVideoLoading: false },
      project: { currentProject: { autoExtractTranscript: true } }
    });

    render(
      <Provider store={store}>
        <TranscriptViewer />
      </Provider>
    );

    expect(screen.queryByText('Generate Transcript')).not.toBeInTheDocument();
  });

  it('should display transcript segments', () => {
    const store = createMockStore({
      editor: { 
        currentVideo: { 
          fileName: 'test.mp4',
          transcript: { 
            segments: [{ text: 'Hello world', startTime: 0, endTime: 1 }],
            fullText: 'Hello world',
            language: 'en'
          }
        }, 
        currentTime: 0,
        workingSegments: [],
        isGeneratingVideo: false,
        hasUnsavedChanges: false,
        isVideoLoading: false
      },
      project: { currentProject: null }
    });

    render(
      <Provider store={store}>
        <TranscriptViewer />
      </Provider>
    );

    expect(screen.getByText('Hello world')).toBeInTheDocument();
  });
});
