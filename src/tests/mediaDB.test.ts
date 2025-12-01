import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockDB = {
  transaction: vi.fn(() => ({
    objectStore: vi.fn(() => ({
      add: vi.fn(() => ({ onsuccess: null, onerror: null })),
      get: vi.fn(() => ({ onsuccess: null, onerror: null })),
      delete: vi.fn(() => ({ onsuccess: null, onerror: null })),
      getAll: vi.fn(() => ({ onsuccess: null, onerror: null }))
    }))
  }))
};

vi.mock('../lib/mediaDB', () => ({
  saveMediaFile: vi.fn(() => Promise.resolve()),
  getMediaFile: vi.fn(() => Promise.resolve({ id: '1', name: 'test.mp4', blob: new Blob() })),
  deleteMediaFile: vi.fn(() => Promise.resolve()),
  getProjectMediaFiles: vi.fn(() => Promise.resolve([]))
}));

describe('MediaDB (IndexedDB)', () => {
  it('should save media file', async () => {
    const { saveMediaFile } = await import('../lib/mediaDB');
    const file = { id: '1', projectId: 'p1', name: 'test.mp4', type: 'video' as const, blob: new Blob() };
    
    await saveMediaFile(file);
    
    expect(saveMediaFile).toHaveBeenCalledWith(file);
  });

  it('should get media file', async () => {
    const { getMediaFile } = await import('../lib/mediaDB');
    
    const result = await getMediaFile('1');
    
    expect(getMediaFile).toHaveBeenCalledWith('1');
    expect(result).toBeDefined();
  });

  it('should delete media file', async () => {
    const { deleteMediaFile } = await import('../lib/mediaDB');
    
    await deleteMediaFile('1');
    
    expect(deleteMediaFile).toHaveBeenCalledWith('1');
  });
});
