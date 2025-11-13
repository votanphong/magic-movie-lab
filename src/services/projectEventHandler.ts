import { eventBus, ProjectLoadedEvent, ResourcesLoadedEvent } from './eventBus';
import { taskManager } from './taskManager';
import { memoryMonitor } from './memoryMonitor';
import { parallelProcessor } from './parallelProcessor';

class ProjectEventHandler {
  private currentProjectId: string | null = null;
  private loadedResources = new Set<string>();
  private processedVideos = new Set<string>();
  private initialized = false;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    eventBus.on('project:loaded', this.handleProjectLoaded.bind(this));
    eventBus.on('resources:loaded', this.handleResourcesLoaded.bind(this));
    eventBus.on('video:added-to-media', this.handleVideoAddedToMedia.bind(this));
    eventBus.on('video:added-to-canvas', this.handleVideoAddedToCanvas.bind(this));
    eventBus.on('audio:extracted', this.handleAudioExtracted.bind(this));
    eventBus.on('transcript:generated', this.handleTranscriptGenerated.bind(this));
    eventBus.on('transcript:completed', this.handleTranscriptCompleted.bind(this));
    eventBus.on('frames:extracted', this.handleFramesExtracted.bind(this));
    eventBus.on('file:upload', this.handleFileUpload.bind(this));
    eventBus.on('media:action', this.handleMediaAction.bind(this));
    eventBus.on('transcript:action', this.handleTranscriptAction.bind(this));
    eventBus.on('playback:action', this.handlePlaybackAction.bind(this));
    eventBus.on('tab:change', this.handleTabChange.bind(this));
    eventBus.on('panel:toggle', this.handlePanelToggle.bind(this));
    eventBus.on('video:remove-from-canvas', this.handleRemoveFromCanvas.bind(this));
    eventBus.on('media:delete-permanently', this.handleDeletePermanently.bind(this));
  }

  private async handleProjectLoaded(data: ProjectLoadedEvent): Promise<void> {
    console.log('[Event]ProjectLoaded: Loading project resources for', data.projectId);
    this.currentProjectId = data.projectId;
    
    if (!data.projectId) {
      console.error('[Event]ProjectLoaded: No projectId provided');
      return;
    }
    
    if (this.loadedResources.has(data.projectId)) {
      console.log('[Event]ProjectLoaded: Resources already loaded, skipping');
      return;
    }
    
    taskManager.clear();
    this.loadProjectResourcesAsync(data.projectId);
  }

  private async loadProjectResourcesAsync(projectId: string): Promise<void> {
    console.log('[Event]LoadResources: Starting resource loading for project', projectId);
    taskManager.createTask('load-resources', 'Loading project resources');
    
    try {
      const { projectService } = await import('./projectService');
      const resources = await projectService.getProjectResources(projectId);
      
      if (resources.videoUrl) {
        console.log('[Event]LoadResources: Loading video from cloud');
        eventBus.emit('ui:load-video', { url: resources.videoUrl });
      }
      
      if (resources.audioUrl) {
        console.log('[Event]LoadResources: Loading audio from cloud');
        eventBus.emit('ui:load-audio', { url: resources.audioUrl });
      }
      
      if (resources.transcriptUrl && !this.loadedResources.has(`transcript-${projectId}`)) {
        console.log('[Event]LoadResources: Loading transcript from cloud');
        const response = await fetch(resources.transcriptUrl);
        const transcript = await response.json();
        eventBus.emit('ui:load-transcript', transcript);
        this.loadedResources.add(`transcript-${projectId}`);
      }
      
      taskManager.completeTask('load-resources');
      this.loadedResources.add(projectId);
      console.log('[Event]LoadResources: All resources loaded successfully');
    } catch (error) {
      taskManager.failTask('load-resources');
      console.error('[Event]LoadResources: Failed to load resources:', error);
    }
  }

  private async handleResourcesLoaded(data: ResourcesLoadedEvent): Promise<void> {
    if (data.videoUrl) {
      eventBus.emit('ui:load-video', { url: data.videoUrl });
    }
    
    if (data.audioUrl) {
      eventBus.emit('ui:load-audio', { url: data.audioUrl });
    }
    
    if (data.transcriptUrl && !this.loadedResources.has(`transcript-${this.currentProjectId}`)) {
      taskManager.createTask('load-transcript', 'Loading transcript');
      try {
        const response = await fetch(data.transcriptUrl);
        const transcript = await response.json();
        taskManager.completeTask('load-transcript');
        eventBus.emit('ui:load-transcript', transcript);
        this.loadedResources.add(`transcript-${this.currentProjectId}`);
      } catch (error) {
        taskManager.failTask('load-transcript');
      }
    }
  }

  private async handleVideoAddedToMedia(data: { file: File }): Promise<void> {
    const videoKey = `${data.file.name}-${data.file.size}`;
    console.log('[Event]VideoAddedToMedia: Processing video for media panel', data.file.name);
    
    if (this.processedVideos.has(videoKey)) {
      console.log('[Event]VideoAddedToMedia: Video already processed, skipping');
      return;
    }
    
    await memoryMonitor.throttleIfNeeded();
    taskManager.createTask('extract-mono-audio', 'Extracting mono audio');
    
    try {
      const { ffmpegService } = await import('./ffmpegService');
      const audioBlob = await ffmpegService.extractAudioAsWav(data.file);
      
      taskManager.completeTask('extract-mono-audio');
      console.log('[Event]VideoAddedToMedia: Audio extracted successfully');
      eventBus.emit('audio:extracted', { fileName: data.file.name, audioBlob });
    } catch (error) {
      taskManager.failTask('extract-mono-audio');
      console.error('[Event]VideoAddedToMedia: Audio extraction failed:', error);
    }
  }

  private async handleVideoAddedToCanvas(data: { file: File }): Promise<void> {
    const videoKey = `${data.file.name}-${data.file.size}`;
    console.log('[Event]VideoAddedToCanvas: Processing video for canvas', data.file.name);
    
    if (this.processedVideos.has(videoKey)) {
      console.log('[Event]VideoAddedToCanvas: Video already processed, skipping');
      return;
    }
    
    this.processedVideos.add(videoKey);
    await memoryMonitor.throttleIfNeeded();
    
    console.log('[Event]VideoAddedToCanvas: Uploading video first');
    await this.uploadVideoFile(data.file);
    
    console.log('[Event]VideoAddedToCanvas: Starting audio extraction only');
    this.extractAudioAndTranscribe(data.file);
  }

  private async checkAndProcessVideo(file: File): Promise<void> {
    if (!this.currentProjectId) return;
    
    console.log('[Event]ProcessVideo: Checking existing resources for', file.name);
    
    try {
      // Resources already loaded by handleProjectLoaded, skip duplicate call
      if (this.loadedResources.has(this.currentProjectId)) {
        console.log('[Event]ProcessVideo: Resources already loaded, skipping duplicate check');
        return;
      }
      
      const { projectService } = await import('./projectService');
      const resources = await projectService.getProjectResources(this.currentProjectId);
      
      if (!resources.audioUrl) {
        console.log('[Event]ProcessVideo: No audio found, extracting from video');
        await this.extractAudioAndTranscribe(file);
      } else {
        console.log('[Event]ProcessVideo: Audio exists, loading from cloud');
        eventBus.emit('ui:load-audio', { url: resources.audioUrl });
      }
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (!resources.frameUrls || resources.frameUrls.length === 0) {
        console.log('[Event]ProcessVideo: No frames found, extracting from video');
        const videoBuffer = await file.arrayBuffer();
        await this.extractFramesParallel(videoBuffer, file.name);
      } else {
        console.log('[Event]ProcessVideo: Frames exist, loading from cloud');
        eventBus.emit('ui:load-frames', resources.frameUrls);
      }
    } catch (error) {
      console.error('[Event]ProcessVideo: Failed to process video:', error);
    }
  }

  private async processVideoSequential(file: File): Promise<void> {
    // Process sequentially for stability
    await this.extractAudioAndTranscribe(file);
    
    // Wait between operations
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const videoBuffer = await file.arrayBuffer();
    await this.extractFramesParallel(videoBuffer, file.name);
  }

  private async extractFramesParallel(videoBuffer: ArrayBuffer, fileName: string): Promise<void> {
    console.log('[Event]ExtractFrames: Starting frame extraction for', fileName);
    try {
      await memoryMonitor.throttleIfNeeded();
      
      const batchSize = 12;
      let allFrames: string[] = [];
      let batch = 0;
      
      while (true) {
        const frames = await parallelProcessor.processFrameExtraction(videoBuffer, batchSize, batch * batchSize);
        console.log('[Event]ExtractFrames: Batch', batch, 'extracted', frames.length, 'frames');
        
        if (frames.length === 0) break;
        
        allFrames = [...allFrames, ...frames];
        eventBus.emit('ui:load-frames', allFrames);
        
        if (frames.length < batchSize) break;
        batch++;
      }
      
      console.log('[Event]ExtractFrames: Total extracted', allFrames.length, 'frames');
    } catch (error) {
      console.error('[Event]ExtractFrames: Frame extraction failed:', error);
    }
  }

  private async handleAudioExtracted(data: { fileName: string; audioBlob: Blob }): Promise<void> {
    console.log('[Event]AudioExtracted: Starting transcript generation for', data.fileName);
    taskManager.createTask('generate-transcript', 'Generating transcript');
    
    try {
      const { transcriptionApiService } = await import('./transcriptionApiService');
      await transcriptionApiService.transcribeAudio(data.fileName, 'en-US', false);
      
      taskManager.completeTask('generate-transcript');
      console.log('[Event]AudioExtracted: Transcript generation completed');
      eventBus.emit('transcript:check-status', { fileName: data.fileName });
    } catch (error) {
      taskManager.failTask('generate-transcript');
      console.error('[Event]AudioExtracted: Transcript generation failed:', error);
    }
  }

  private useVideoAudioAsFallback(file: File): void {
    const videoUrl = URL.createObjectURL(file);
    eventBus.emit('ui:load-audio', { url: videoUrl });
  }

  private async extractAudioAndTranscribe(file: File): Promise<void> {
    try {
      const videoBuffer = await file.arrayBuffer();
      
      // Process audio extraction
      const audioBuffer = await parallelProcessor.processAudioExtraction(videoBuffer, file.name);
      const audioBlob = new Blob([audioBuffer], { type: 'audio/wav' });
      
      // Upload and update UI in parallel
      await Promise.all([
        this.uploadAudioWithProgress(file.name, audioBlob),
        this.updateAudioUI(audioBlob)
      ]);
      
      // Trigger transcription after audio extraction
      eventBus.emit('audio:extracted', { fileName: file.name, audioBlob });
    } catch (error) {
      console.warn('Audio extraction failed, using video audio:', error);
    }
  }

  private updateAudioUI(audioBlob: Blob): void {
    const audioUrl = URL.createObjectURL(audioBlob);
    eventBus.emit('ui:load-audio', { url: audioUrl });
  }

  private async uploadAudioWithProgress(fileName: string, audioBlob: Blob): Promise<void> {
    const { projectService } = await import('./projectService');
    
    // Ensure proper audio filename with .wav extension
    const baseName = fileName.replace(/\.[^/.]+$/, '');
    const audioFileName = `${baseName}.wav`;
    const { sasUrl } = await projectService.uploadAudio(audioFileName);
    
    // Upload using parallel processor
    const audioBuffer = await audioBlob.arrayBuffer();
    await parallelProcessor.processUpload(sasUrl, audioBuffer, 'audio/wav');
    
    // Notify backend that audio upload is complete
    await projectService.notifyAudioUploadComplete(audioFileName);
  }

  private async handleTranscriptGenerated(data: { fileName: string; transcript: any }): Promise<void> {
    taskManager.createTask('update-storage', 'Updating storage');
    
    try {
      // Update video details table would be handled by backend
      taskManager.completeTask('update-storage');
      eventBus.emit('ui:load-transcript', data.transcript);
    } catch (error) {
      taskManager.failTask('update-storage');
    }
  }

  private async handleTranscriptCompleted(data: { fileName: string; projectId: string }): Promise<void> {
    console.log('[Event]TranscriptCompleted: Loading completed transcript for', data.fileName);
    
    if (this.loadedResources.has(`transcript-${data.projectId}`)) {
      console.log('[Event]TranscriptCompleted: Transcript already loaded, skipping');
      return;
    }
    
    taskManager.createTask('load-transcript', 'Loading completed transcript');
    
    try {
      const { projectService } = await import('./projectService');
      const resources = await projectService.getProjectResources(data.projectId, true);
      
      if (resources.transcriptUrl) {
        const response = await fetch(resources.transcriptUrl);
        const transcript = await response.json();
        eventBus.emit('ui:load-transcript', transcript);
        this.loadedResources.add(`transcript-${data.projectId}`);
        taskManager.completeTask('load-transcript');
      } else {
        taskManager.failTask('load-transcript');
      }
    } catch (error) {
      taskManager.failTask('load-transcript');
      console.error('[Event]TranscriptCompleted: Failed to load completed transcript:', error);
    }
  }

  private async handleFramesExtracted(data: { fileName: string; frames: string[] }): Promise<void> {
    if (!this.currentProjectId) return;
    
    console.log('[Event]FramesExtracted: Uploading', data.frames.length, 'frames for', data.fileName);
    taskManager.createTask('upload-frames', 'Uploading frames');

    try {
      const { projectService } = await import('./projectService');
      
      for (let i = 0; i < data.frames.length; i++) {
        await memoryMonitor.throttleIfNeeded();
        
        const progress = ((i + 1) / data.frames.length) * 100;
        taskManager.updateTask('upload-frames', { progress });
        
        const { sasUrl } = await projectService.uploadFrames(data.fileName, i);
        const response = await fetch(data.frames[i]);
        const frameBlob = await response.blob();
        
        await fetch(sasUrl, {
          method: 'PUT',
          body: frameBlob,
          headers: {
            'x-ms-blob-type': 'BlockBlob',
            'Content-Type': 'image/jpeg'
          }
        });
      }
      
      await projectService.notifyFramesUploadComplete(data.fileName, data.frames.length);
      taskManager.completeTask('upload-frames');
      console.log('[Event]FramesExtracted: All frames uploaded successfully');
      eventBus.emit('ui:load-frames', data.frames);
    } catch (error) {
      taskManager.failTask('upload-frames');
      console.error('[Event]FramesExtracted: Frame upload failed:', error);
    }
  }

  private async handleFileUpload(data: { files: FileList; target: 'media' | 'canvas' }): Promise<void> {
    Array.from(data.files).forEach(file => {
      if (file.type.startsWith('video/')) {
        if (data.target === 'media') {
          eventBus.emit('video:added-to-media', { file });
        } else {
          eventBus.emit('video:added-to-canvas', { file });
        }
      }
    });
  }

  private async handleMediaAction(data: { action: string; mediaId: string }): Promise<void> {
    switch (data.action) {
      case 'add-to-player':
        eventBus.emit('ui:add-to-player', { mediaId: data.mediaId });
        break;
      case 'duplicate':
        eventBus.emit('ui:duplicate-media', { mediaId: data.mediaId });
        break;
      case 'delete':
        eventBus.emit('ui:delete-media', { mediaId: data.mediaId });
        break;
    }
  }

  private async handleTranscriptAction(data: { action: string; fileName?: string; language?: string; data?: any }): Promise<void> {
    switch (data.action) {
      case 'extract':
        if (data.fileName) {
          taskManager.createTask('manual-transcript', 'Extracting transcript');
          try {
            const { transcriptionApiService } = await import('./transcriptionApiService');
            await transcriptionApiService.transcribeAudio(data.fileName, data.language || 'en-US', true);
            taskManager.completeTask('manual-transcript');
          } catch (error) {
            taskManager.failTask('manual-transcript');
          }
        }
        break;
      case 'export':
        eventBus.emit('ui:export-transcript', data.data);
        break;
    }
  }

  private async handlePlaybackAction(data: { action: string; time?: number }): Promise<void> {
    eventBus.emit('ui:playback-control', data);
  }

  private async handleTabChange(data: { tab: string }): Promise<void> {
    eventBus.emit('ui:tab-changed', data);
  }

  private async handlePanelToggle(data: { panel: string; open: boolean }): Promise<void> {
    eventBus.emit('ui:panel-toggled', data);
  }

  private async handleRemoveFromCanvas(data: { fileId: string }): Promise<void> {
    eventBus.emit('ui:remove-from-canvas', data);
  }

  private async handleDeletePermanently(data: { mediaId: string }): Promise<void> {
    taskManager.createTask('delete-media', 'Deleting media and resources');
    
    try {
      const { deleteProjectMedia } = await import('@/lib/mediaDB');
      await deleteProjectMedia(this.currentProjectId!, data.mediaId);
      
      const { projectService } = await import('./projectService');
      await projectService.deleteMediaResources(data.mediaId);
      
      taskManager.completeTask('delete-media');
      eventBus.emit('ui:media-deleted', data);
    } catch (error) {
      taskManager.failTask('delete-media');
      console.error('Failed to delete media:', error);
    }
  }

  private async uploadVideoFile(file: File): Promise<void> {
    if (!this.currentProjectId) return;
    
    try {
      const { projectService } = await import('./projectService');
      const { sasUrl } = await projectService.uploadVideo({ fileName: file.name });
      
      await fetch(sasUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'x-ms-blob-type': 'BlockBlob',
          'Content-Type': file.type
        }
      });
      
      await projectService.notifyUploadComplete(file.name);
      console.log('[Event]UploadVideo: Video uploaded successfully');
    } catch (error) {
      console.error('[Event]UploadVideo: Failed to upload video:', error);
      throw error;
    }
  }

}

export const projectEventHandler = new ProjectEventHandler();