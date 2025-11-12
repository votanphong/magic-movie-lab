import { logStorage } from './logStorage';
import { eventBus } from './eventBus';

class Logger {
  private isInitialized = false;

  async init(): Promise<void> {
    if (this.isInitialized) return;
    
    await logStorage.init();
    this.setupEventLogging();
    this.setupErrorCapture();
    this.isInitialized = true;
  }

  info(message: string, context?: string, data?: any): void {
    console.log(`[INFO] ${message}`, data);
    logStorage.log('info', message, context, data);
  }

  warn(message: string, context?: string, data?: any): void {
    console.warn(`[WARN] ${message}`, data);
    logStorage.log('warn', message, context, data);
  }

  error(message: string, context?: string, data?: any): void {
    console.error(`[ERROR] ${message}`, data);
    logStorage.log('error', message, context, data);
  }

  debug(message: string, context?: string, data?: any): void {
    console.debug(`[DEBUG] ${message}`, data);
    logStorage.log('debug', message, context, data);
  }

  private setupEventLogging(): void {
    // Log all events for debugging
    const originalEmit = eventBus.emit.bind(eventBus);
    eventBus.emit = (event: string, data?: any) => {
      this.debug(`Event emitted: ${event}`, 'EventBus', { event, data });
      return originalEmit(event, data);
    };
  }

  private setupErrorCapture(): void {
    // Capture unhandled errors
    window.addEventListener('error', (event) => {
      this.error('Unhandled error', 'GlobalErrorHandler', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error?.stack
      });
    });

    // Capture unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.error('Unhandled promise rejection', 'GlobalErrorHandler', {
        reason: event.reason,
        stack: event.reason?.stack
      });
    });
  }

  async exportLogs(): Promise<Blob> {
    return logStorage.exportLogs();
  }

  async uploadLogs(): Promise<void> {
    try {
      await logStorage.uploadLogs('/api/logs/upload');
      this.info('Logs uploaded successfully', 'Logger');
    } catch (error) {
      this.error('Failed to upload logs', 'Logger', error);
    }
  }
}

export const logger = new Logger();