import { describe, it, expect, beforeEach, vi } from 'vitest';
import { store } from '@/store/store';
import { uploadMediaFiles } from '@/store/mediaSlice';

describe('Video Import - No Size Limit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should treat small video (50MB) as large file and use Azure upload', async () => {
    const smallFile = new File(['x'.repeat(50 * 1024 * 1024)], 'small.mp4', { type: 'video/mp4' });
    const fileList = createFileList([smallFile]);
    
    const uploadLargeVideoFileSpy = vi.fn();
    vi.mock('@/store/mediaSlice', async () => {
      const actual = await vi.importActual('@/store/mediaSlice');
      return {
        ...actual,
        uploadLargeVideoFile: uploadLargeVideoFileSpy
      };
    });

    await store.dispatch(uploadMediaFiles(fileList) as any);
    
    expect(uploadLargeVideoFileSpy).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'small.mp4' }),
      expect.any(String),
      expect.any(String)
    );
  });

  it('should treat medium video (200MB) as large file and use Azure upload', async () => {
    const mediumFile = new File(['x'.repeat(200 * 1024 * 1024)], 'medium.mp4', { type: 'video/mp4' });
    const fileList = createFileList([mediumFile]);
    
    const uploadLargeVideoFileSpy = vi.fn();
    
    await store.dispatch(uploadMediaFiles(fileList) as any);
    
    // Should not attempt local resize
    expect(uploadLargeVideoFileSpy).toHaveBeenCalled();
  });

  it('should treat large video (500MB) as large file and use Azure upload', async () => {
    const largeFile = new File(['x'.repeat(500 * 1024 * 1024)], 'large.mp4', { type: 'video/mp4' });
    const fileList = createFileList([largeFile]);
    
    const uploadLargeVideoFileSpy = vi.fn();
    
    await store.dispatch(uploadMediaFiles(fileList) as any);
    
    expect(uploadLargeVideoFileSpy).toHaveBeenCalled();
  });

  it('should not perform local 480p resize for any video size', async () => {
    const file = new File(['x'.repeat(100 * 1024 * 1024)], 'test.mp4', { type: 'video/mp4' });
    const fileList = createFileList([file]);
    
    const ffmpegResizeSpy = vi.fn();
    vi.mock('@/services/ffmpegService', () => ({
      ffmpegService: {
        resizeVideoForPlayer: ffmpegResizeSpy
      }
    }));
    
    await store.dispatch(uploadMediaFiles(fileList) as any);
    
    expect(ffmpegResizeSpy).not.toHaveBeenCalled();
  });
});

function createFileList(files: File[]): FileList {
  const dataTransfer = new DataTransfer();
  files.forEach(file => dataTransfer.items.add(file));
  return dataTransfer.files;
}
