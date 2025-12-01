import { describe, it, expect, beforeEach } from 'vitest';
import { compositionService } from '../services/compositionService';

describe('CompositionService', () => {
  beforeEach(() => {
    compositionService['compositions'] = [];
    compositionService['currentVersion'] = 0;
  });

  it('should create composition', () => {
    const segments = [
      { id: 'seg-1', sourceVideoUrl: 'video1.mp4', startTime: 0, endTime: 5, transcriptText: 'Hello' }
    ];
    
    const composition = compositionService.createComposition(segments);
    
    expect(composition.version).toBe(1);
    expect(composition.segments).toHaveLength(1);
  });

  it('should export composition to JSON', () => {
    const segments = [
      { id: 'seg-1', sourceVideoUrl: 'video1.mp4', startTime: 0, endTime: 5, transcriptText: 'Hello' }
    ];
    
    compositionService.createComposition(segments);
    const json = compositionService.exportToJSON();
    
    expect(json).toContain('"version":1');
    expect(json).toContain('Hello');
  });

  it('should undo composition', () => {
    const segments1 = [{ id: 'seg-1', sourceVideoUrl: 'video1.mp4', startTime: 0, endTime: 5, transcriptText: 'Hello' }];
    const segments2 = [{ id: 'seg-2', sourceVideoUrl: 'video2.mp4', startTime: 0, endTime: 3, transcriptText: 'World' }];
    
    compositionService.createComposition(segments1);
    compositionService.createComposition(segments2);
    
    const previous = compositionService.undo();
    
    expect(previous?.version).toBe(1);
  });
});
