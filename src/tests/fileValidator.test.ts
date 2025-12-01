import { describe, it, expect } from 'vitest';
import { validateVideoFile, isLargeFile, isVideoFile } from '../utils/fileValidator';

describe('File Validator', () => {
  it('should identify large files', () => {
    const largeFile = new File(['x'.repeat(400 * 1024 * 1024)], 'large.mp4', { type: 'video/mp4' });
    expect(isLargeFile(largeFile)).toBe(true);
  });

  it('should identify small files', () => {
    const smallFile = new File(['test'], 'small.mp4', { type: 'video/mp4' });
    expect(isLargeFile(smallFile)).toBe(false);
  });

  it('should identify video files', () => {
    const videoFile = new File(['test'], 'video.mp4', { type: 'video/mp4' });
    expect(isVideoFile(videoFile)).toBe(true);
  });

  it('should reject non-video files', () => {
    const imageFile = new File(['test'], 'image.jpg', { type: 'image/jpeg' });
    expect(isVideoFile(imageFile)).toBe(false);
  });

  it('should validate video file completely', () => {
    const file = new File(['test'], 'test.mp4', { type: 'video/mp4' });
    const result = validateVideoFile(file);
    
    expect(result.isVideo).toBe(true);
    expect(result.isValid).toBe(true);
    expect(result.isLarge).toBe(false);
  });
});
