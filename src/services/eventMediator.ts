import { eventBus } from './eventBus';
import { store } from '@/store/store';

interface EventHandler {
  canHandle(event: string): boolean;
  handle(event: string, data: any): Promise<void> | void;
}

class EventMediator {
  private handlers: EventHandler[] = [];

  registerHandler(handler: EventHandler): void {
    this.handlers.push(handler);
  }

  async processEvent(event: string, data: any): Promise<void> {
    const applicableHandlers = this.handlers.filter(h => h.canHandle(event));
    
    await Promise.all(
      applicableHandlers.map(handler => handler.handle(event, data))
    );
  }

  init(): void {
    // Intercept all events and route through mediator
    const originalEmit = eventBus.emit.bind(eventBus);
    eventBus.emit = (event: string, data?: any) => {
      this.processEvent(event, data);
      originalEmit(event, data);
    };
  }
}

// Separate handlers for different concerns
class UIStateHandler implements EventHandler {
  canHandle(event: string): boolean {
    return event.startsWith('ui:');
  }

  async handle(event: string, data: any): Promise<void> {
    switch (event) {
      case 'ui:load-transcript':
        const { setVideoTranscript } = await import('@/store/editorSlice');
        store.dispatch(setVideoTranscript(data));
        break;
      // ... other UI state updates
    }
  }
}

class BusinessLogicHandler implements EventHandler {
  canHandle(event: string): boolean {
    return ['project:', 'video:', 'audio:'].some(prefix => event.startsWith(prefix));
  }

  async handle(event: string, data: any): Promise<void> {
    // Handle business logic events
  }
}

export const eventMediator = new EventMediator();
export { UIStateHandler, BusinessLogicHandler };