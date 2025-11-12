// Standardized event naming convention: domain:action:target
export const EventTypes = {
  // Project domain
  PROJECT_LOADED: 'project:loaded',
  PROJECT_RESOURCES_LOADED: 'project:resources:loaded',
  
  // Media domain
  MEDIA_UPLOADED: 'media:uploaded',
  MEDIA_ADDED_TO_CANVAS: 'media:added:canvas',
  MEDIA_REMOVED_FROM_CANVAS: 'media:removed:canvas',
  MEDIA_DELETED: 'media:deleted',
  
  // Audio domain
  AUDIO_EXTRACTED: 'audio:extracted',
  AUDIO_UPLOADED: 'audio:uploaded',
  AUDIO_LOADED: 'audio:loaded',
  
  // Video domain
  VIDEO_LOADED: 'video:loaded',
  VIDEO_FRAMES_EXTRACTED: 'video:frames:extracted',
  
  // Transcript domain
  TRANSCRIPT_GENERATED: 'transcript:generated',
  TRANSCRIPT_LOADED: 'transcript:loaded',
  
  // UI domain
  UI_TAB_CHANGED: 'ui:tab:changed',
  UI_PANEL_TOGGLED: 'ui:panel:toggled',
  UI_PLAYBACK_CONTROL: 'ui:playback:control',
  
  // Task domain
  TASK_CREATED: 'task:created',
  TASK_UPDATED: 'task:updated',
  TASK_COMPLETED: 'task:completed',
  TASK_FAILED: 'task:failed',
  
  // Error domain
  ERROR_OCCURRED: 'error:occurred',
  ERROR_RECOVERED: 'error:recovered'
} as const;

export type EventType = typeof EventTypes[keyof typeof EventTypes];

// Event payload interfaces
export interface ProjectLoadedPayload {
  projectId: string;
}

export interface MediaUploadedPayload {
  file: File;
  target: 'media' | 'canvas';
}

export interface AudioExtractedPayload {
  fileName: string;
  audioBlob: Blob;
}

export interface ErrorOccurredPayload {
  error: Error;
  context: string;
  recoverable: boolean;
}