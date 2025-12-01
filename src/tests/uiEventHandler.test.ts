import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eventBus } from '../services/eventBus';

vi.mock('../store/store', () => ({
  store: {
    getState: vi.fn(() => ({
      project: { currentProject: { id: 'test-project', autoExtractTranscript: false } },
      editor: { importedVideos: [], selectedVideoId: null }
    })),
    dispatch: vi.fn()
  }
}));

vi.mock('../services/ffmpegService', () => ({
  ffmpegService: {
    resizeVideoForPlayer: vi.fn(() => Promise.resolve(new Blob(['test'], { type: 'video/mp4' }))),
    extractAudioAsWav: vi.fn(() => Promise.resolve(new Blob(['audio'], { type: 'audio/wav' })))
  }
}));

vi.mock('../services/videoFileCache', () => ({
  videoFileCache: {
    storeFile: vi.fn(() => Promise.resolve()),
    getFile: vi.fn(() => Promise.resolve(new File(['test'], 'test.mp4'))),
    deleteFile: vi.fn()
  }
}));

describe('UIEventHandler', () => {
  beforeEach(() => {
    eventBus['listeners'].clear();
  });

  it('should handle video import event', async () => {
    const handler = vi.fn();
    eventBus.on('video:import', handler);
    
    const file = new File(['test'], 'test.mp4', { type: 'video/mp4' });
    eventBus.emit('video:import', { file });
    
    expect(handler).toHaveBeenCalledWith({ file });
  });

  it('should handle video select event', () => {
    const handler = vi.fn();
    eventBus.on('video:select', handler);
    
    eventBus.emit('video:select', { videoId: 'test-id' });
    
    expect(handler).toHaveBeenCalledWith({ videoId: 'test-id' });
  });

  it('should handle video delete event', () => {
    const handler = vi.fn();
    eventBus.on('video:delete', handler);
    
    eventBus.emit('video:delete', { videoId: 'test-id' });
    
    expect(handler).toHaveBeenCalledWith({ videoId: 'test-id' });
  });
});
