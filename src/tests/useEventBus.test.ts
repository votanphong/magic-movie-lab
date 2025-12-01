import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useEventBus } from '../hooks/useEventBus';
import { eventBus } from '../services/eventBus';

describe('useEventBus Hook', () => {
  it('should register event handler on mount', () => {
    const handler = vi.fn();
    const { unmount } = renderHook(() => useEventBus('test:event', handler));
    
    eventBus.emit('test:event', { data: 'test' });
    
    expect(handler).toHaveBeenCalledWith({ data: 'test' });
    unmount();
  });

  it('should unregister event handler on unmount', () => {
    const handler = vi.fn();
    const { unmount } = renderHook(() => useEventBus('test:event', handler));
    
    unmount();
    eventBus.emit('test:event', { data: 'test' });
    
    expect(handler).not.toHaveBeenCalled();
  });
});
