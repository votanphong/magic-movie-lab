import { describe, it, expect, beforeEach } from 'vitest';
import { videoFileCache } from '../services/videoFileCache';

describe('VideoFileCache', () => {
  beforeEach(() => {
    videoFileCache['cache'].clear();
  });

  it('should store and retrieve file', async () => {
    const file = new File(['test'], 'test.mp4', { type: 'video/mp4' });
    
    await videoFileCache.storeFile('1', file);
    const retrieved = await videoFileCache.getFile('1');
    
    expect(retrieved).toBeDefined();
    expect(retrieved?.name).toBe('test.mp4');
  });

  it('should delete file', async () => {
    const file = new File(['test'], 'test.mp4', { type: 'video/mp4' });
    
    await videoFileCache.storeFile('1', file);
    videoFileCache.deleteFile('1');
    const retrieved = await videoFileCache.getFile('1');
    
    expect(retrieved).toBeNull();
  });

  it('should return null for non-existent file', async () => {
    const retrieved = await videoFileCache.getFile('non-existent');
    
    expect(retrieved).toBeNull();
  });
});
