import { render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import VideoEditor from '../VideoEditor';
import editorReducer from '@/store/editorSlice';
import mediaReducer from '@/store/mediaSlice';
import projectReducer from '@/store/projectSlice';
import * as mediaDB from '@/lib/mediaDB';

jest.mock('@/services/eventBus', () => ({
  eventBus: { emit: jest.fn(), on: jest.fn(), off: jest.fn() },
}));

jest.mock('@/services/projectEventHandler', () => ({
  projectEventHandler: { init: jest.fn() },
}));

jest.mock('@/services/uiEventHandler', () => ({
  uiEventHandler: { init: jest.fn() },
}));

jest.mock('@/services/logger', () => ({
  logger: { init: jest.fn() },
}));

jest.mock('@/services/projectStorage', () => ({
  projectStorage: { load: jest.fn(), save: jest.fn(), clear: jest.fn() },
}));

jest.mock('@/lib/mediaDB');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const createMockStore = (currentProject = { id: 'test-project-id', name: 'Test Project' }) => {
  return configureStore({
    reducer: { editor: editorReducer, media: mediaReducer, project: projectReducer },
    preloadedState: {
      editor: { activeTab: 'media', importedVideos: [], currentVideo: null },
      media: { files: [], loading: false, uploadProgress: {} },
      project: { currentProject, projects: [], loading: false },
    },
  });
};

describe('VideoEditor Local Storage Cleanup', () => {
  const mockDeleteProjectMedia = jest.mocked(mediaDB.deleteProjectMedia);
  
  beforeEach(() => {
    jest.clearAllMocks();
    mockDeleteProjectMedia.mockResolvedValue();
  });

  it('should clean up local storage when component unmounts', async () => {
    const { unmount } = render(
      <Provider store={createMockStore()}>
        <BrowserRouter><VideoEditor /></BrowserRouter>
      </Provider>
    );
    
    unmount();
    
    await waitFor(() => {
      expect(mockDeleteProjectMedia).toHaveBeenCalledWith('test-project-id');
    });
  });

  it('should not clean up if no current project', async () => {
    const { unmount } = render(
      <Provider store={createMockStore(null)}>
        <BrowserRouter><VideoEditor /></BrowserRouter>
      </Provider>
    );
    
    expect(mockNavigate).toHaveBeenCalledWith('/');
    unmount();
    expect(mockDeleteProjectMedia).not.toHaveBeenCalled();
  });

  it('should handle cleanup errors gracefully', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    mockDeleteProjectMedia.mockRejectedValue(new Error('Cleanup failed'));
    
    const { unmount } = render(
      <Provider store={createMockStore()}>
        <BrowserRouter><VideoEditor /></BrowserRouter>
      </Provider>
    );
    
    unmount();
    
    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Failed to cleanup local storage:', expect.any(Error));
    });
    
    consoleSpy.mockRestore();
  });
});