type EventCallback<T = any> = (data: T) => void | Promise<void>;

interface EventDefinition<T = any> {
  validate?: (data: T) => boolean;
  schema?: any; // Could use Zod or similar
}

class ImprovedEventBus {
  private listeners: Map<string, EventCallback[]> = new Map();
  private eventDefinitions: Map<string, EventDefinition> = new Map();

  // Register event with validation
  registerEvent<T>(event: string, definition: EventDefinition<T>): void {
    this.eventDefinitions.set(event, definition);
  }

  async emit<T = any>(event: string, data?: T): Promise<void> {
    const definition = this.eventDefinitions.get(event);
    
    // Validate event data
    if (definition?.validate && !definition.validate(data)) {
      throw new Error(`Invalid data for event ${event}`);
    }

    const callbacks = this.listeners.get(event) || [];
    const errors: Error[] = [];

    // Execute callbacks and collect errors
    await Promise.allSettled(
      callbacks.map(async (callback) => {
        try {
          await callback(data);
        } catch (error) {
          errors.push(error as Error);
        }
      })
    );

    // Emit error event if any handlers failed
    if (errors.length > 0) {
      this.emit('event:error', { event, errors });
    }
  }

  on<T = any>(event: string, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
    
    return () => this.off(event, callback);
  }

  off<T = any>(event: string, callback: EventCallback<T>): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  // Get event metrics for debugging
  getMetrics(): Record<string, number> {
    const metrics: Record<string, number> = {};
    this.listeners.forEach((callbacks, event) => {
      metrics[event] = callbacks.length;
    });
    return metrics;
  }
}

// Event type definitions with validation
export const eventDefinitions = {
  'project:loaded': {
    validate: (data: any) => data && typeof data.projectId === 'string'
  },
  'ui:load-video': {
    validate: (data: any) => data && typeof data.url === 'string'
  }
};