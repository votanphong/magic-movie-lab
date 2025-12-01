import { useEffect } from 'react';
import { eventBus } from '@/services/eventBus';

export const useEventBus = <T = any>(event: string, handler: (data: T) => void) => {
  useEffect(() => {
    eventBus.on(event, handler);
    return () => eventBus.off(event, handler);
  }, [event, handler]);
};
