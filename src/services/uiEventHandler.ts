import { eventBus } from './eventBus';
import { store } from '@/store/store';
import { setCurrentVideo, setVideoTranscript } from '@/store/editorSlice';

class UIEventHandler {
  private initialized = false;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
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
    eventBus.on('video:import', this.handleVideoImport.bind(this));
    eventBus.on('video:select', this.handleVideoSelect.bind(this));
    eventBus.on('video:delete', this.handleVideoDelete.bind(this));
    eventBus.on('video:extract-segment', this.handleExtractSegment.bind(this));
    eventBus.on('video:reorder-segments', this.handleReorderSegments.bind(this));
    eventBus.on('video:delete-segment', this.handleDeleteSegment.bind(this));
    eventBus.on('video:save-composition', this.handleSaveComposition.bind(this));
    eventBus.on('video:generate-composition', this.handleGenerateComposition.bind(this));
    eventBus.on('video:undo-composition', this.handleUndoComposition.bind(this));
    eventBus.on('draft:trigger-preview', this.handleTriggerPreview.bind(this));
    eventBus.on('draft-preview-progress', this.handlePreviewProgress.bind(this));
    eventBus.on('draft-preview-completed', this.handlePreviewCompleted.bind(this));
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

  private async handleLoadTranscript(transcript: any): Promise<void> {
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
      
      // Trigger Brain service workflow
      const currentProject = state.project.currentProject;
      if (currentProject) {
        console.log('UI: Triggering Brain service workflow for project:', currentProject.id);
        const { triggerDraftPreview, loadDraft } = await import('@/store/draftSlice');
        store.dispatch(triggerDraftPreview(currentProject.id) as any);
        store.dispatch(loadDraft(currentProject.id) as any);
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
        const { videoFileCache } = await import('./videoFileCache');
        const videoFile = new File([storedFile.blob], storedFile.name, { type: storedFile.blob.type });
        await videoFileCache.storeFile(data.mediaId, videoFile);
        
        store.dispatch(setCurrentVideo({
          videoUrl: file.url,
          fileName: file.name,
          frames: [],
          duration: 0
        }));
        
        eventBus.emit('video:added-to-canvas', { file: videoFile });
      } else {
        store.dispatch(setCurrentVideo({
          videoUrl: file.url,
          fileName: file.name,
          frames: [],
          duration: 0
        }));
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

  private async handleVideoImport(data: { file: File }): Promise<void> {
    console.log('[BLOB DEBUG] handleVideoImport started:', { fileName: data.file.name, fileSize: data.file.size });
    
    // All videos are now treated as large files and uploaded via Azure
    console.log('[BLOB DEBUG] Routing to Azure upload (no size limit)');
    const state = store.getState();
    const currentProject = state.project.currentProject;
    if (!currentProject) return;
    
    const { uploadMediaFiles } = await import('@/store/mediaSlice');
    const fileList = new DataTransfer();
    fileList.items.add(data.file);
    store.dispatch(uploadMediaFiles(fileList.files) as any);
    return;
  }

  private async handleVideoImportOld(data: { file: File }): Promise<void> {
    const { ffmpegService } = await import('./ffmpegService');
    const { addImportedVideo, setCurrentVideo } = await import('@/store/editorSlice');
    const { videoFileCache } = await import('./videoFileCache');
    
    const tempUrl = URL.createObjectURL(data.file);
    console.log('[BLOB DEBUG] Created temp URL for metadata:', tempUrl);
    const videoElement = document.createElement('video');
    videoElement.preload = 'metadata';
    
    const duration = await new Promise<number>((resolve) => {
      videoElement.onloadedmetadata = () => {
        resolve(videoElement.duration);
      };
      videoElement.src = tempUrl;
    });
    
    videoElement.src = '';
    console.log('[BLOB DEBUG] Metadata loaded, cleared video src, revoking temp URL:', tempUrl);
    URL.revokeObjectURL(tempUrl);
    
    console.log('[BLOB DEBUG] Starting video resize to 480p...');
    const resizedBlob = await ffmpegService.resizeVideoForPlayer(data.file);
    console.log('[BLOB DEBUG] Video resize completed, blob size:', resizedBlob.size);
    const resizedUrl = URL.createObjectURL(resizedBlob);
    console.log('[BLOB DEBUG] Created resized blob URL:', { url: resizedUrl, blobSize: resizedBlob.size, blobType: resizedBlob.type });
    
    const videoId = Date.now().toString();
    const resizedFile = new File([resizedBlob], data.file.name, { type: 'video/mp4' });
    await videoFileCache.storeFile(videoId, resizedFile);
    console.log('[BLOB DEBUG] Stored in videoFileCache:', videoId);
    
    const video = {
      id: videoId,
      name: data.file.name,
      url: resizedUrl
    };
    
    store.dispatch(addImportedVideo(video));
    console.log('[BLOB DEBUG] Dispatched addImportedVideo with URL:', resizedUrl);
    store.dispatch(setCurrentVideo({
      videoUrl: resizedUrl,
      fileName: video.name,
      frames: [],
      duration
    }));
    console.log('[BLOB DEBUG] Dispatched setCurrentVideo with URL:', resizedUrl);
    
    console.log('[BLOB DEBUG] Starting background upload and processing...');
    (async () => {
      try {
        const state = store.getState();
        const currentProject = state.project.currentProject;
        if (!currentProject) return;
        
        const { projectService } = await import('./projectService');
        
        console.log('[BLOB DEBUG] Uploading 480p video...');
        const { sasUrl: videoSasUrl } = await projectService.uploadVideo({ fileName: data.file.name });
        await fetch(videoSasUrl, {
          method: 'PUT',
          body: resizedBlob,
          headers: { 'x-ms-blob-type': 'BlockBlob', 'Content-Type': 'video/mp4' }
        });
        await projectService.notifyUploadComplete(data.file.name);
        console.log('[BLOB DEBUG] 480p video uploaded');
        
        console.log('[BLOB DEBUG] Extracting audio from original file...');
        const audioBlob = await ffmpegService.extractAudioAsWav(data.file);
        console.log('[BLOB DEBUG] Audio extracted, uploading...');
        
        const { sasUrl: audioSasUrl } = await projectService.uploadAudio(data.file.name);
        await fetch(audioSasUrl, {
          method: 'PUT',
          body: audioBlob,
          headers: { 'x-ms-blob-type': 'BlockBlob' }
        });
        console.log('[BLOB DEBUG] Audio uploaded successfully');
        
        if (currentProject.autoExtractTranscript) {
          console.log('[BLOB DEBUG] Auto-extracting transcript...');
          await projectService.extractTranscript(data.file.name, currentProject.defaultTranscriptLanguage || 'en-US', false);
          console.log('[BLOB DEBUG] Transcript extraction triggered');
        }
      } catch (error) {
        console.error('[BLOB DEBUG] Background processing failed:', error);
      }
    })();
  }

  private async handleVideoSelect(data: { videoId: string }): Promise<void> {
    console.log('[BLOB DEBUG] handleVideoSelect called:', data.videoId);
    const state = store.getState();
    const video = state.editor.importedVideos.find(v => v.id === data.videoId);
    
    console.log('[BLOB DEBUG] handleVideoSelect: Found video:', { found: !!video, url: video?.url, isBlobUrl: video?.url.startsWith('blob:') });
    
    if (video) {
      const { selectImportedVideo, setCurrentVideo, setVideoTranscript } = await import('@/store/editorSlice');
      store.dispatch(selectImportedVideo(video.id));
      
      let transcript = undefined;
      if (video.transcriptUrl) {
        try {
          const response = await fetch(video.transcriptUrl);
          const transcriptData = await response.json();
          transcript = this.normalizeTranscriptFormat(transcriptData);
          if (transcript) {
            store.dispatch(setVideoTranscript(transcript));
          }
        } catch (error) {
          console.error('Failed to load transcript:', error);
        }
      }
      
      console.log('[BLOB DEBUG] handleVideoSelect: Dispatching setCurrentVideo with URL:', video.url);
      store.dispatch(setCurrentVideo({
        videoUrl: video.url,
        fileName: video.name,
        frames: [],
        duration: 0,
        transcript
      }));
    }
  }

  private async handleVideoDelete(data: { videoId: string }): Promise<void> {
    const state = store.getState();
    const video = state.editor.importedVideos.find(v => v.id === data.videoId);
    if (!video) return;
    
    const { removeImportedVideo, setCurrentVideo, setVideoTranscript } = await import('@/store/editorSlice');
    const { videoFileCache } = await import('./videoFileCache');
    const { deleteMediaFile } = await import('@/lib/mediaDB');
    
    // Revoke blob URL
    if (video.url) {
      URL.revokeObjectURL(video.url);
    }
    
    // Delete from video file cache
    videoFileCache.deleteFile(data.videoId);
    
    // Delete from IndexedDB
    await deleteMediaFile(data.videoId);
    
    // Remove from Redux
    store.dispatch(removeImportedVideo(data.videoId));
    
    // Clear transcript if this was the current video
    const currentVideo = state.editor.currentVideo;
    if (currentVideo?.fileName === video.name) {
      store.dispatch(setVideoTranscript({ segments: [], fullText: '', language: 'en' }));
    }
    
    // Load next video if any
    const remaining = state.editor.importedVideos.filter(v => v.id !== data.videoId);
    if (remaining.length > 0) {
      store.dispatch(setCurrentVideo({
        videoUrl: remaining[0].url,
        fileName: remaining[0].name,
        frames: [],
        duration: 0
      }));
    } else {
      store.dispatch(setCurrentVideo(null));
    }
    
    // Call backend API to delete all resources
    const currentProject = state.project.currentProject;
    if (currentProject) {
      try {
        const { projectService } = await import('./projectService');
        await projectService.deleteVideo(video.name);
        console.log('Video resources deleted from server:', video.name);
      } catch (error) {
        console.error('Failed to delete video from server:', error);
      }
    }
  }

  private async handleExtractSegment(data: { videoId: string; startTime: number; endTime: number; segment: any }): Promise<void> {
    const { addWorkingSegment, removeWorkingSegment } = await import('@/store/editorSlice');
    const { segmentStorage } = await import('./segmentStorage');
    const { videoFileCache } = await import('./videoFileCache');
    
    const segmentId = `segment-${Date.now()}`;
    
    const workingSegment = {
      id: segmentId,
      videoUrl: '',
      duration: data.endTime - data.startTime,
      transcriptSegment: data.segment,
      sourceVideoUrl: data.videoId,
      startTime: data.startTime,
      endTime: data.endTime
    };
    
    store.dispatch(addWorkingSegment(workingSegment));
    eventBus.emit('video:save-composition', {});
    await this.syncWorkingTranscript();
    
    const extractionPromise = (async () => {
      try {
        const videoFile = await videoFileCache.getFile(data.videoId);
        if (!videoFile) throw new Error('Video file not found in cache');
        
        const { ffmpegService } = await import('./ffmpegService');
        const segmentBlob = await ffmpegService.extractSegmentFromFile(videoFile, data.startTime, data.endTime);
        await segmentStorage.storeSegment(segmentId, segmentBlob);
        console.log(`Background extraction completed for ${segmentId}`);
      } catch (error) {
        console.error('Failed to extract segment:', error);
        store.dispatch(removeWorkingSegment(segmentId));
        throw error;
      }
    })();
    
    segmentStorage.trackExtraction(segmentId, extractionPromise);
  }

  private async handleReorderSegments(data: { segments: any[] }): Promise<void> {
    const { reorderWorkingSegments } = await import('@/store/editorSlice');
    store.dispatch(reorderWorkingSegments(data.segments));
    eventBus.emit('video:save-composition', {});
    await this.syncWorkingTranscript();
  }

  private async syncWorkingTranscript(): Promise<void> {
    try {
      const state = store.getState();
      const { workingSegments } = state.editor;
      const { currentProject } = state.project;
      
      if (!currentProject) return;
      
      const transcript = {
        segments: workingSegments.map(seg => ({
          text: seg.transcriptSegment.text,
          startTime: seg.startTime || seg.transcriptSegment.startTime,
          endTime: seg.endTime || seg.transcriptSegment.endTime,
          confidence: seg.transcriptSegment.confidence,
          sourceVideoId: seg.sourceVideoUrl
        })),
        fullText: workingSegments.map(seg => seg.transcriptSegment.text).join(' '),
        language: 'en'
      };
      
      const { projectService } = await import('@/services/projectService');
      await projectService.updateEditingTranscript(transcript, currentProject.id);
    } catch (error) {
      console.error('Failed to sync working transcript:', error);
    }
  }

  private async handleDeleteSegment(data: { segmentId: string }): Promise<void> {
    const { removeWorkingSegment } = await import('@/store/editorSlice');
    const { segmentStorage } = await import('./segmentStorage');
    
    await segmentStorage.deleteSegment(data.segmentId);
    store.dispatch(removeWorkingSegment(data.segmentId));
    eventBus.emit('video:save-composition', {});
    await this.syncWorkingTranscript();
  }

  private async handleSaveComposition(): Promise<void> {
    try {
      const state = store.getState();
      const { workingSegments } = state.editor;
      
      if (workingSegments.length === 0) return;

      const { compositionService } = await import('./compositionService');
      
      const compositionSegments = workingSegments.map(seg => ({
        id: seg.id,
        sourceVideoUrl: seg.sourceVideoUrl || seg.videoUrl,
        startTime: seg.startTime !== undefined ? seg.startTime : 0,
        endTime: seg.endTime !== undefined ? seg.endTime : (seg.startTime || 0) + seg.duration,
        transcriptText: seg.transcriptSegment.text
      }));
      
      compositionService.createComposition(compositionSegments);
      console.log('Composition saved (version history):', compositionService.exportToJSON());
    } catch (error) {
      console.error('Failed to save composition:', error);
    }
  }

  private async handleGenerateComposition(): Promise<void> {
    try {
      const state = store.getState();
      const { workingSegments, workingVideo } = state.editor;
      
      if (workingSegments.length === 0) return;

      const { setGeneratingVideo, addCompositionVersion, setWorkingVideo } = await import('@/store/editorSlice');
      const { compositionService } = await import('./compositionService');
      const { ffmpegService } = await import('./ffmpegService');
      const { segmentStorage } = await import('./segmentStorage');
      
      store.dispatch(setGeneratingVideo(true));
      
      await segmentStorage.waitForPendingExtractions();
      
      const compositionSegments = workingSegments.map(seg => ({
        id: seg.id,
        sourceVideoUrl: seg.sourceVideoUrl || seg.videoUrl,
        startTime: seg.startTime !== undefined ? seg.startTime : 0,
        endTime: seg.endTime !== undefined ? seg.endTime : (seg.startTime || 0) + seg.duration,
        transcriptText: seg.transcriptSegment.text
      }));
      
      const composition = compositionService.createComposition(compositionSegments);
      console.log('Composition JSON:', compositionService.exportToJSON());
      
      const segmentIds = workingSegments.map(seg => seg.id);
      const segmentBlobs = await segmentStorage.getAllSegments(segmentIds);
      
      if (segmentBlobs.length !== workingSegments.length) {
        throw new Error(`Some segments are missing from storage (${segmentBlobs.length}/${workingSegments.length})`);
      }
      
      const smoothTransitions = store.getState().editor.smoothTransitions;
      const concatenatedBlob = await ffmpegService.concatenateSegments(segmentBlobs, smoothTransitions);
      const concatenatedUrl = URL.createObjectURL(concatenatedBlob);
      
      if (workingVideo?.videoUrl) {
        URL.revokeObjectURL(workingVideo.videoUrl);
      }
      
      const totalDuration = workingSegments.reduce((sum, seg) => sum + seg.duration, 0);
      
      store.dispatch(addCompositionVersion({
        version: composition.version,
        timestamp: composition.timestamp,
        videoUrl: concatenatedUrl
      }));
      
      store.dispatch(setWorkingVideo({
        videoUrl: concatenatedUrl,
        fileName: `working-v${composition.version}`,
        frames: [],
        duration: totalDuration
      }));
      
      store.dispatch(setGeneratingVideo(false));
      eventBus.emit('video:composition-generated', { success: true, version: composition.version });
    } catch (error) {
      console.error('Failed to generate composition:', error);
      const { setGeneratingVideo } = await import('@/store/editorSlice');
      store.dispatch(setGeneratingVideo(false));
      eventBus.emit('video:composition-generated', { success: false, error });
    }
  }

  private async handleUndoComposition(): Promise<void> {
    const { undoComposition, setWorkingVideo } = await import('@/store/editorSlice');
    const { compositionService } = await import('./compositionService');
    
    const previousComposition = compositionService.undo();
    if (previousComposition) {
      store.dispatch(undoComposition());
      
      const state = store.getState();
      const previousVersion = state.editor.compositionHistory[state.editor.compositionHistory.length - 1];
      
      if (previousVersion) {
        store.dispatch(setWorkingVideo({
          videoUrl: previousVersion.videoUrl,
          fileName: `working-v${previousVersion.version}`,
          frames: [],
          duration: 0
        }));
      }
    }
  }

  private async handleTriggerPreview(data: { projectId: string }): Promise<void> {
    const { triggerDraftPreview } = await import('@/store/draftSlice');
    store.dispatch(triggerDraftPreview(data.projectId) as any);
  }

  private async handlePreviewProgress(data: { progress: number; status: string; stage: string }): Promise<void> {
    const { setPreviewProgress, setPreviewStatus, setPreviewGenerating } = await import('@/store/draftSlice');
    store.dispatch(setPreviewProgress(data.progress));
    store.dispatch(setPreviewStatus(data.status));
    if (data.stage === 'completed' || data.stage === 'error') {
      store.dispatch(setPreviewGenerating(false));
    }
  }

  private async handlePreviewCompleted(data: { previewUrl: string; projectId: string }): Promise<void> {
    const { setPreviewUrl } = await import('@/store/draftSlice');
    const state = store.getState();
    if (state.project.currentProject?.id === data.projectId) {
      store.dispatch(setPreviewUrl(data.previewUrl));
    }
  }
}

export const uiEventHandler = new UIEventHandler();