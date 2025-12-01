import { describe, it, expect, beforeEach, vi } from 'vitest';
import { eventBus } from '../services/eventBus';

describe('EventBus', () => {
  beforeEach(() => {
    eventBus['listeners'].clear();
  });

  it('should register and emit events', () => {
    const handler = vi.fn();
    eventBus.on('test:event', handler);
    eventBus.emit('test:event', { data: 'test' });
    
    expect(handler).toHaveBeenCalledWith({ data: 'test' });
  });

  it('should unregister events', () => {
    const handler = vi.fn();
    eventBus.on('test:event', handler);
    eventBus.off('test:event', handler);
    eventBus.emit('test:event', { data: 'test' });
    
    expect(handler).not.toHaveBeenCalled();
  });

  it('should handle multiple listeners', () => {
    const handler1 = vi.fn();
    const handler2 = vi.fn();
    eventBus.on('test:event', handler1);
    eventBus.on('test:event', handler2);
    eventBus.emit('test:event', { data: 'test' });
    
    expect(handler1).toHaveBeenCalled();
    expect(handler2).toHaveBeenCalled();
  });
});
