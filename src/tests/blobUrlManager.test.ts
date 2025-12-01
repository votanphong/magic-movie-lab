import { describe, it, expect, vi } from 'vitest';
import { createManagedBlobUrl, createBlobUrlFromFile, revokeBlobUrl } from '../utils/blobUrlManager';

describe('Blob URL Manager', () => {
  it('should create managed blob URL', () => {
    const blob = new Blob(['test'], { type: 'video/mp4' });
    const managed = createManagedBlobUrl(blob);
    
    expect(managed.url).toContain('blob:');
    expect(typeof managed.revoke).toBe('function');
  });

  it('should call onRevoke callback', () => {
    const blob = new Blob(['test'], { type: 'video/mp4' });
    const onRevoke = vi.fn();
    const managed = createManagedBlobUrl(blob, onRevoke);
    
    managed.revoke();
    
    expect(onRevoke).toHaveBeenCalled();
  });

  it('should create blob URL from file', () => {
    const file = new File(['test'], 'test.mp4', { type: 'video/mp4' });
    const url = createBlobUrlFromFile(file);
    
    expect(url).toContain('blob:');
  });

  it('should revoke blob URL', () => {
    const blob = new Blob(['test'], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);
    
    expect(() => revokeBlobUrl(url)).not.toThrow();
  });
});
