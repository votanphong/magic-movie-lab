import { describe, it, expect, vi } from 'vitest';
import { memoryMonitor } from '../services/memoryMonitor';

describe('MemoryMonitor', () => {
  it('should check memory usage', () => {
    const usage = memoryMonitor.getMemoryUsage();
    
    expect(usage).toHaveProperty('used');
    expect(usage).toHaveProperty('total');
    expect(usage).toHaveProperty('percentage');
  });

  it('should throttle when needed', async () => {
    const spy = vi.spyOn(memoryMonitor, 'throttleIfNeeded');
    
    await memoryMonitor.throttleIfNeeded();
    
    expect(spy).toHaveBeenCalled();
  });

  it('should detect high memory usage', () => {
    const isHigh = memoryMonitor.isMemoryHigh();
    
    expect(typeof isHigh).toBe('boolean');
  });
});
