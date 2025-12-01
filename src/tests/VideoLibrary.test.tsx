import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { VideoLibrary } from '@/components/editor/VideoLibrary';
import editorReducer from '@/store/editorSlice';
import projectReducer from '@/store/projectSlice';

// Mock eventBus
vi.mock('@/services/eventBus', () => ({
  eventBus: {
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn()
  }
}));

// Mock videoStatusWorker
vi.mock('@/services/videoStatusWorker', () => ({
  videoStatusWorker: {
    stopAll: vi.fn()
  }
}));

// Mock projectService
vi.mock('@/services/projectService', () => ({
  projectService: {
    extractTranscript: vi.fn().mockResolvedValue(undefined),
    generateEmbeddings: vi.fn().mockResolvedValue(undefined)
  }
}));

describe('VideoLibrary Component', () => {
  let store: any;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        editor: editorReducer,
        project: projectReducer
      },
      preloadedState: {
        editor: {
          importedVideos: [
            {
              id: 'video-1',
              name: 'test1.mp4',
              url: 'blob:url-1',
              transcriptStatus: 'idle',
              embeddingStatus: 'idle'
            },
            {
              id: 'video-2',
              name: 'test2.mp4',
              url: 'blob:url-2',
              transcriptStatus: 'processing',
              embeddingStatus: 'idle'
            },
            {
              id: 'video-3',
              name: 'test3.mp4',
              url: 'blob:url-3',
              transcriptStatus: 'completed',
              embeddingStatus: 'completed'
            },
            {
              id: 'video-4',
              name: 'test4.mp4',
              url: 'blob:url-4',
              transcriptStatus: 'error',
              embeddingStatus: 'idle'
            }
          ],
          selectedVideoId: 'video-1',
          uploadingVideos: []
        },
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
  });

  it('should render T and A icons for all imported videos', () => {
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    // Check that T icons are rendered
    const tIcons = screen.getAllByText('T');
    expect(tIcons).toHaveLength(4);

    // Check that A icons are rendered
    const aIcons = screen.getAllByText('A');
    expect(aIcons).toHaveLength(4);
  });

  it('should show correct colors for T icon based on status', () => {
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    const tIcons = screen.getAllByText('T');
    
    // Idle status - should be red (clickable)
    expect(tIcons[0]).toHaveClass('bg-red-500');
    
    // Processing status - should be yellow with animation
    expect(tIcons[1]).toHaveClass('bg-yellow-500', 'animate-pulse');
    
    // Completed status - should be green
    expect(tIcons[2]).toHaveClass('bg-green-500');
    
    // Error status - should be red (clickable)
    expect(tIcons[3]).toHaveClass('bg-red-500');
  });

  it('should show correct colors for A icon based on status', () => {
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    const aIcons = screen.getAllByText('A');
    
    // Idle status (transcript not completed) - should be gray
    expect(aIcons[0]).toHaveClass('bg-gray-400');
    
    // Idle status (transcript processing) - should be gray
    expect(aIcons[1]).toHaveClass('bg-gray-400');
    
    // Completed status - should be green
    expect(aIcons[2]).toHaveClass('bg-green-500');
    
    // Idle status (transcript error) - should be gray
    expect(aIcons[3]).toHaveClass('bg-gray-400');
  });

  it('should show A icon as clickable when transcript is completed', () => {
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    const aIcons = screen.getAllByText('A');
    
    // Only the third video has completed transcript, so its A icon should be clickable
    // We need to check the parent div's classes
    const completedAIcon = aIcons[2];
    expect(completedAIcon.parentElement).toHaveClass('cursor-pointer');
  });

  it('should handle T icon click for idle status', async () => {
    const { projectService } = await import('@/services/projectService');
    
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    const tIcons = screen.getAllByText('T');
    
    // Click on idle T icon (first video)
    fireEvent.click(tIcons[0]);
    
    // Should show confirmation dialog
    expect(screen.getByText('Extract Transcript?')).toBeInTheDocument();
  });

  it('should handle A icon click for completed transcript', async () => {
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    const aIcons = screen.getAllByText('A');
    
    // Click on A icon for video with completed transcript (third video)
    fireEvent.click(aIcons[2]);
    
    // Should show confirmation dialog
    expect(screen.getByText('Generate Embeddings?')).toBeInTheDocument();
  });

  it('should not show confirmation dialog for processing status', () => {
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    const tIcons = screen.getAllByText('T');
    
    // Click on processing T icon (second video)
    fireEvent.click(tIcons[1]);
    
    // Should not show confirmation dialog
    expect(screen.queryByText('Extract Transcript?')).not.toBeInTheDocument();
  });

  it('should show correct tooltips for different statuses', () => {
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    const tIcons = screen.getAllByText('T');
    
    // Check tooltips
    expect(tIcons[0]).toHaveAttribute('title', 'Click to extract transcript');
    expect(tIcons[1]).toHaveAttribute('title', 'Transcript is processing...');
    expect(tIcons[2]).toHaveAttribute('title', 'Transcript is ready');
    expect(tIcons[3]).toHaveAttribute('title', 'Click to retry transcript extraction');
  });

  it('should render video names correctly', () => {
    render(
      <Provider store={store}>
        <VideoLibrary />
      </Provider>
    );

    expect(screen.getByText('test1.mp4')).toBeInTheDocument();
    expect(screen.getByText('test2.mp4')).toBeInTheDocument();
    expect(screen.getByText('test3.mp4')).toBeInTheDocument();
    expect(screen.getByText('test4.mp4')).toBeInTheDocument();
  });
});