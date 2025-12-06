type EventCallback<T = any> = (data: T) => void | Promise<void>;

class EventBus {
  private listeners: Map<string, EventCallback[]> = new Map();

  emit<T = any>(event: string, data?: T): void {
    const callbacks = this.listeners.get(event) || [];
    callbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Event handler error for ${event}:`, error);
      }
    });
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

  clear(): void {
    this.listeners.clear();
  }
}

export const eventBus = new EventBus();

// Event types
export interface ProjectLoadedEvent {
  projectId: string;
}

export interface ResourcesLoadedEvent {
  videoUrl?: string;
  audioUrl?: string;
  transcriptUrl?: string;
}

export interface AudioExtractedEvent {
  fileName: string;
  audioBlob: Blob;
}

export interface TranscriptGeneratedEvent {
  fileName: string;
  transcript: any;
}

export interface FramesExtractedEvent {
  fileName: string;
  frames: string[];
}

export interface ProgressEvent {
  task: string;
  progress: number;
  status: string;
}

// UI Event types
export interface ButtonClickEvent {
  action: string;
  data?: any;
}

export interface FileUploadEvent {
  files: FileList;
  target: 'media' | 'canvas';
}

export interface MediaActionEvent {
  action: 'duplicate' | 'delete' | 'add-to-player';
  mediaId: string;
}

export interface TranscriptActionEvent {
  action: 'extract' | 'export' | 'reorder';
  fileName?: string;
  language?: string;
  data?: any;
}

export interface PlaybackEvent {
  action: 'play' | 'pause' | 'seek' | 'rewind' | 'forward';
  time?: number;
}

export interface TabChangeEvent {
  tab: string;
}

export interface PanelToggleEvent {
  panel: string;
  open: boolean;
}

export interface AISearchEvent {
  query: string;
  projectId: string;
}

export interface AISearchResultsEvent {
  results: Array<{
    text: string;
    startTime: number;
    endTime: number;
    highlightedText: string;
  }>;
  error?: string;
}

export interface DraftPreviewProgressEvent {
  progress: number;
  status: string;
  stage: 'loading' | 'extracting' | 'concatenating' | 'completed' | 'error';
}

export interface DraftPreviewCompletedEvent {
  previewUrl: string;
  projectId: string;
}