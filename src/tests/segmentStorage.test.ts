import { describe, it, expect, beforeEach } from 'vitest';
import { segmentStorage } from '../services/segmentStorage';

describe('SegmentStorage', () => {
  beforeEach(() => {
    segmentStorage['segments'].clear();
    segmentStorage['pendingExtractions'].clear();
  });

  it('should store and retrieve segment', async () => {
    const blob = new Blob(['test'], { type: 'video/mp4' });
    
    await segmentStorage.storeSegment('seg-1', blob);
    const retrieved = await segmentStorage.getSegment('seg-1');
    
    expect(retrieved).toBeDefined();
  });

  it('should delete segment', async () => {
    const blob = new Blob(['test'], { type: 'video/mp4' });
    
    await segmentStorage.storeSegment('seg-1', blob);
    await segmentStorage.deleteSegment('seg-1');
    const retrieved = await segmentStorage.getSegment('seg-1');
    
    expect(retrieved).toBeNull();
  });

  it('should track pending extractions', async () => {
    const promise = Promise.resolve();
    
    segmentStorage.trackExtraction('seg-1', promise);
    
    await segmentStorage.waitForPendingExtractions();
    expect(segmentStorage['pendingExtractions'].size).toBe(0);
  });

  it('should get all segments', async () => {
    const blob1 = new Blob(['test1'], { type: 'video/mp4' });
    const blob2 = new Blob(['test2'], { type: 'video/mp4' });
    
    await segmentStorage.storeSegment('seg-1', blob1);
    await segmentStorage.storeSegment('seg-2', blob2);
    
    const segments = await segmentStorage.getAllSegments(['seg-1', 'seg-2']);
    
    expect(segments).toHaveLength(2);
  });
});
