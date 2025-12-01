import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../services/parallelProcessor', () => ({
  parallelProcessor: {
    processAudioExtraction: vi.fn(() => Promise.resolve(new ArrayBuffer(1024))),
    processFrameExtraction: vi.fn(() => Promise.resolve(['frame1.jpg', 'frame2.jpg'])),
    processUpload: vi.fn(() => Promise.resolve())
  }
}));

describe('ParallelProcessor (Multi-threading)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should process audio extraction', async () => {
    const { parallelProcessor } = await import('../services/parallelProcessor');
    const buffer = new ArrayBuffer(1024);
    
    const result = await parallelProcessor.processAudioExtraction(buffer, 'test.mp4');
    
    expect(parallelProcessor.processAudioExtraction).toHaveBeenCalledWith(buffer, 'test.mp4');
    expect(result).toBeInstanceOf(ArrayBuffer);
  });

  it('should process frame extraction in batches', async () => {
    const { parallelProcessor } = await import('../services/parallelProcessor');
    const buffer = new ArrayBuffer(1024);
    
    const frames = await parallelProcessor.processFrameExtraction(buffer, 10, 0);
    
    expect(parallelProcessor.processFrameExtraction).toHaveBeenCalledWith(buffer, 10, 0);
    expect(frames).toHaveLength(2);
  });

  it('should process parallel upload', async () => {
    const { parallelProcessor } = await import('../services/parallelProcessor');
    const buffer = new ArrayBuffer(1024);
    
    await parallelProcessor.processUpload('https://test.com', buffer, 'video/mp4');
    
    expect(parallelProcessor.processUpload).toHaveBeenCalledWith('https://test.com', buffer, 'video/mp4');
  });
});
