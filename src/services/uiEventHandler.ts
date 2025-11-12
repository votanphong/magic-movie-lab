import { eventBus } from './eventBus';
import { store } from '@/store/store';
import { setCurrentVideo, setVideoTranscript } from '@/store/editorSlice';

class UIEventHandler {
  private thumbnailGenerated = false;

  private initialized = false;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.thumbnailGenerated = false;
    eventBus.on('ui:load-video', this.handleLoadVideo.bind(this));
    eventBus.on('ui:load-audio', this.handleLoadAudio.bind(this));
    eventBus.on('ui:load-transcript', this.handleLoadTranscript.bind(this));
    eventBus.on('ui:load-frames', this.handleLoadFrames.bind(this));
    eventBus.on('ui:add-to-player', this.handleAddToPlayer.bind(this));
    eventBus.on('ui:duplicate-media', this.handleDuplicateMedia.bind(this));
    eventBus.on('ui:delete-media', this.handleDeleteMedia.bind(this));
    eventBus.on('ui:playback-control', this.handlePlaybackControl.bind(this));
    eventBus.on('ui:tab-changed', this.handleTabChanged.bind(this));
    eventBus.on('ui:panel-toggled', this.handlePanelToggled.bind(this));
    eventBus.on('ui:remove-from-canvas', this.handleRemoveFromCanvas.bind(this));
    eventBus.on('ui:media-deleted', this.handleMediaDeleted.bind(this));
    eventBus.on('ai:search', this.handleAISearch.bind(this));
  }

  private handleLoadVideo(data: { url: string }): void {
    console.log('UI: Loading video URL:', data.url);
    const state = store.getState();
    const currentVideo = state.editor.currentVideo;
    
    if (currentVideo) {
      console.log('UI: Updating existing video with URL');
      store.dispatch(setCurrentVideo({
        ...currentVideo,
        videoUrl: data.url
      }));
    } else {
      console.log('UI: Creating new video with URL');
      store.dispatch(setCurrentVideo({
        videoUrl: data.url,
        fileName: 'loaded-video',
        frames: [],
        duration: 0
      }));
    }
    
    // Generate thumbnail and add to media panel
    this.generateThumbnailForVideo(data.url);
  }

  private async generateThumbnailForVideo(videoUrl: string): Promise<void> {
    if (this.thumbnailGenerated) return;
    this.thumbnailGenerated = true;
    
    try {
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.preload = 'metadata';
      
      video.onloadedmetadata = () => {
        video.currentTime = Math.min(5, video.duration / 2);
      };
      
      video.onseeked = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 180;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          canvas.toBlob(async (blob) => {
            if (blob) {
              const { addMediaFiles } = await import('@/store/mediaSlice');
              const { store } = await import('@/store/store');
              const currentProject = store.getState().project.currentProject;
              
              if (currentProject) {
                const mediaFile = {
                  id: `loaded-video-${currentProject.id}`,
                  name: 'Loaded Video',
                  type: 'video' as const,
                  url: URL.createObjectURL(blob)
                };
                
                store.dispatch(addMediaFiles([mediaFile]));
              }
            }
          }, 'image/jpeg', 0.8);
        }
      };
      
      video.src = videoUrl;
    } catch (error) {
      console.error('Failed to generate thumbnail:', error);
    }
  }

  private handleLoadAudio(data: { url: string }): void {
    const state = store.getState();
    const currentVideo = state.editor.currentVideo;
    
    if (currentVideo) {
      store.dispatch(setCurrentVideo({
        ...currentVideo,
        audioUrl: data.url
      }));
    }
  }

  private handleLoadTranscript(transcript: any): void {
    console.log('UI: Loading transcript:', transcript);
    
    // Convert PascalCase to camelCase for consistency with manual transcripts
    const normalizedTranscript = this.normalizeTranscriptFormat(transcript);
    console.log('UI: Normalized transcript:', normalizedTranscript);
    
    if (normalizedTranscript) {
      store.dispatch(setVideoTranscript(normalizedTranscript));
      
      // Update current video with transcript
      const state = store.getState();
      const currentVideo = state.editor.currentVideo;
      if (currentVideo) {
        console.log('UI: Adding transcript to current video');
        store.dispatch(setCurrentVideo({
          ...currentVideo,
          transcript: normalizedTranscript
        }));
      } else {
        console.log('UI: No current video to add transcript to');
      }
    } else {
      console.log('UI: Transcript normalization returned null');
    }
  }

  private normalizeTranscriptFormat(transcript: any): any {
    if (!transcript) return null;
    
    // Handle both direct segments array and nested structure
    const segments = transcript.segments || transcript.Segments || [];
    if (!segments.length) return null;
    
    return {
      segments: segments.map((segment: any) => ({
        text: segment.Text || segment.text || '',
        startTime: segment.StartTime || segment.startTime || 0,
        endTime: segment.EndTime || segment.endTime || 0,
        confidence: segment.Confidence || segment.confidence || 1,
        words: (segment.Words || segment.words || []).map((word: any) => ({
          word: word.Word || word.word || '',
          start: word.Start || word.start || 0,
          end: word.End || word.end || 0
        })),
        pauseBefore: segment.PauseBefore || segment.pauseBefore ? {
          duration: (segment.PauseBefore || segment.pauseBefore).Duration || (segment.PauseBefore || segment.pauseBefore).duration || 0,
          type: (segment.PauseBefore || segment.pauseBefore).Type || (segment.PauseBefore || segment.pauseBefore).type || 'pause'
        } : undefined,
        metrics: segment.Metrics || segment.metrics ? {
          speechRate: (segment.Metrics || segment.metrics).SpeechRate || (segment.Metrics || segment.metrics).speechRate || 0,
          pauseDuration: (segment.Metrics || segment.metrics).PauseDuration || (segment.Metrics || segment.metrics).pauseDuration || 0,
          silenceDuration: (segment.Metrics || segment.metrics).SilenceDuration || (segment.Metrics || segment.metrics).silenceDuration || 0
        } : undefined,
        speaker: segment.Speaker || segment.speaker
      })),
      fullText: transcript.FullText || transcript.fullText || segments.map((s: any) => s.Text || s.text).join(' '),
      language: transcript.Language || transcript.language || 'en'
    };
  }

  private handleLoadFrames(frames: string[]): void {
    console.log('UI: Loading frames into frameline, count:', frames.length);
    const state = store.getState();
    const currentVideo = state.editor.currentVideo;
    if (currentVideo) {
      console.log('UI: Updating current video with frames');
      store.dispatch(setCurrentVideo({
        ...currentVideo,
        frames
      }));
    } else {
      console.log('UI: No current video to add frames to');
    }
  }

  private async handleAddToPlayer(data: { mediaId: string }): Promise<void> {
    const state = store.getState();
    const mediaFiles = state.media.files;
    const currentProject = state.project.currentProject;
    const file = mediaFiles.find(f => f.id === data.mediaId);
    
    if (!file || file.type !== 'video' || !currentProject) return;

    try {
      const { getProjectMediaFiles } = await import('@/lib/mediaDB');
      const storedFiles = await getProjectMediaFiles(currentProject.id);
      const storedFile = storedFiles.find(f => f.id === data.mediaId);
      
      if (storedFile) {
        const videoUrl = URL.createObjectURL(storedFile.blob);
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          store.dispatch(setCurrentVideo({
            videoUrl,
            fileName: storedFile.name,
            frames: [],
            duration: video.duration
          }));
          
          const videoFile = new File([storedFile.blob], storedFile.name, { type: storedFile.blob.type });
          eventBus.emit('video:added-to-canvas', { file: videoFile });
        };
        video.src = videoUrl;
      }
    } catch (error) {
      console.error('Failed to add to player:', error);
    }
  }

  private async handleDuplicateMedia(data: { mediaId: string }): Promise<void> {
    const { duplicateMediaFile } = await import('@/store/mediaSlice');
    store.dispatch(duplicateMediaFile(data.mediaId) as any);
  }

  private async handleDeleteMedia(data: { mediaId: string }): Promise<void> {
    const { openDeleteDialog } = await import('@/store/editorSlice');
    store.dispatch(openDeleteDialog(data.mediaId));
  }

  private async handlePlaybackControl(data: { action: string; time?: number }): Promise<void> {
    switch (data.action) {
      case 'play':
      case 'pause':
        const { togglePlayPause } = await import('@/store/editorSlice');
        store.dispatch(togglePlayPause());
        break;
      case 'seek':
        if (data.time !== undefined) {
          const { setCurrentTime } = await import('@/store/editorSlice');
          store.dispatch(setCurrentTime(data.time));
        }
        break;
    }
  }

  private async handleTabChanged(data: { tab: string }): Promise<void> {
    const { setActiveTab } = await import('@/store/editorSlice');
    store.dispatch(setActiveTab(data.tab));
  }

  private async handlePanelToggled(data: { panel: string; open: boolean }): Promise<void> {
    const { setActiveEditingPanel } = await import('@/store/editorSlice');
    store.dispatch(setActiveEditingPanel(data.open ? data.panel : ''));
  }

  private handleRemoveFromCanvas(data: { fileId: string }): void {
    store.dispatch(setCurrentVideo(null));
  }

  private async handleMediaDeleted(data: { mediaId: string }): Promise<void> {
    const { deleteMedia } = await import('@/store/mediaSlice');
    store.dispatch(deleteMedia(data.mediaId) as any);
  }

  private async handleAISearch(data: { query: string; projectId: string }): Promise<void> {
    try {
      const { projectService } = await import('./projectService');
      const results = await projectService.searchTranscript(data.query, data.projectId);
      eventBus.emit('ai:search-results', { results });
    } catch (error) {
      eventBus.emit('ai:search-results', { results: [], error: String(error) });
    }
  }
}

export const uiEventHandler = new UIEventHandler();