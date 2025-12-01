import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TranscriptSegment {
  text: string;
  startTime: number;
  endTime: number;
  confidence: number;
}

interface VideoFile {
  videoUrl: string;
  audioUrl?: string;
  fileName: string;
  frames: string[];
  duration: number;
  transcript?: {
    segments: TranscriptSegment[];
    fullText: string;
    language: string;
  };
}

interface WorkingSegment {
  id: string;
  videoUrl: string;
  duration: number;
  transcriptSegment: TranscriptSegment;
  sourceVideoUrl?: string;
  startTime?: number;
  endTime?: number;
}

interface CompositionVersion {
  version: number;
  timestamp: number;
  videoUrl: string;
}

interface ImportedVideo {
  id: string;
  name: string;
  url: string;
  transcriptUrl?: string;
  transcriptStatus?: 'idle' | 'processing' | 'completed' | 'error';
  embeddingStatus?: 'idle' | 'processing' | 'completed' | 'error';
}

export interface UploadingVideo {
  id: string;
  name: string;
  progress: number;
  completed?: boolean;
}

interface EditorState {
  activeTab: string;
  activeEditingPanel: string | null;
  deleteDialogOpen: boolean;
  mediaToDelete: string | null;
  currentVideo: VideoFile | null;
  workingVideo: VideoFile | null;
  workingSegments: WorkingSegment[];
  currentSegmentIndex: number;
  compositionHistory: CompositionVersion[];
  currentCompositionVersion: number;
  isGeneratingVideo: boolean;
  hasUnsavedChanges: boolean;
  isVideoLoading: boolean;
  smoothTransitions: boolean;
  importedVideos: ImportedVideo[];
  uploadingVideos: UploadingVideo[];
  selectedVideoId: string;
  isProcessingVideo: boolean;
  isPlaying: boolean;
  currentTime: number;
  isWorkingPlaying: boolean;
  workingCurrentTime: number;
  isTranscribing: boolean;
  transcriptionProgress: { percentage: number; estimatedTime: number; currentStep: string } | null;
  transcriptionLanguage: string;
  processingStatus: { stage: string; progress: number; message: string } | null;
  uploadStatus: { fileName: string; percentage: number; stage: string } | null;
}

const initialState: EditorState = {
  activeTab: 'media',
  activeEditingPanel: null,
  deleteDialogOpen: false,
  mediaToDelete: null,
  currentVideo: null,
  workingVideo: null,
  workingSegments: [],
  currentSegmentIndex: 0,
  compositionHistory: [],
  currentCompositionVersion: 0,
  isGeneratingVideo: false,
  hasUnsavedChanges: false,
  isVideoLoading: false,
  smoothTransitions: false,
  importedVideos: [],
  uploadingVideos: [],
  selectedVideoId: '',
  isProcessingVideo: false,
  isPlaying: false,
  currentTime: 0,
  isWorkingPlaying: false,
  workingCurrentTime: 0,
  isTranscribing: false,
  transcriptionProgress: null,
  transcriptionLanguage: 'en-US',
  processingStatus: null,
  uploadStatus: null,
};

const editorSlice = createSlice({
  name: 'editor',
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload;
    },
    setActiveEditingPanel: (state, action: PayloadAction<string | null>) => {
      state.activeEditingPanel = action.payload;
    },
    openDeleteDialog: (state, action: PayloadAction<string>) => {
      state.deleteDialogOpen = true;
      state.mediaToDelete = action.payload;
    },
    closeDeleteDialog: (state) => {
      state.deleteDialogOpen = false;
      state.mediaToDelete = null;
    },
    setCurrentVideo: (state, action: PayloadAction<VideoFile>) => {
      state.currentVideo = action.payload;
    },
    setWorkingVideo: (state, action: PayloadAction<VideoFile>) => {
      state.workingVideo = action.payload;
    },
    loadProjectState: (state, action: PayloadAction<{ currentVideo: VideoFile | null; workingVideo: VideoFile | null; currentTime: number; importedVideos?: ImportedVideo[] }>) => {
      state.currentVideo = action.payload.currentVideo;
      state.workingVideo = action.payload.workingVideo;
      state.currentTime = action.payload.currentTime;
      if (action.payload.importedVideos) {
        state.importedVideos = action.payload.importedVideos;
        if (action.payload.importedVideos.length > 0) {
          state.selectedVideoId = action.payload.importedVideos[0].id;
        }
      }
    },
    setProcessingVideo: (state, action: PayloadAction<boolean>) => {
      state.isProcessingVideo = action.payload;
    },
    clearCurrentVideo: (state) => {
      state.currentVideo = null;
    },
    togglePlayPause: (state) => {
      state.isPlaying = !state.isPlaying;
    },
    setPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },
    setCurrentTime: (state, action: PayloadAction<number>) => {
      state.currentTime = action.payload;
    },
    setWorkingPlaying: (state, action: PayloadAction<boolean>) => {
      state.isWorkingPlaying = action.payload;
    },
    setWorkingCurrentTime: (state, action: PayloadAction<number>) => {
      state.workingCurrentTime = action.payload;
    },
    addImportedVideo: (state, action: PayloadAction<ImportedVideo>) => {
      state.importedVideos.push(action.payload);
      if (state.importedVideos.length === 1) {
        state.selectedVideoId = action.payload.id;
      }
    },
    removeImportedVideo: (state, action: PayloadAction<string>) => {
      state.importedVideos = state.importedVideos.filter(v => v.id !== action.payload);
      if (state.selectedVideoId === action.payload && state.importedVideos.length > 0) {
        state.selectedVideoId = state.importedVideos[0].id;
      }
    },
    selectImportedVideo: (state, action: PayloadAction<string>) => {
      state.selectedVideoId = action.payload;
    },
    clearImportedVideos: (state) => {
      state.importedVideos = [];
      state.selectedVideoId = '';
    },
    setTranscribing: (state, action: PayloadAction<boolean>) => {
      state.isTranscribing = action.payload;
      if (!action.payload) {
        state.transcriptionProgress = null;
      }
    },
    setTranscriptionProgress: (state, action: PayloadAction<{ percentage: number; estimatedTime: number; currentStep: string }>) => {
      state.transcriptionProgress = action.payload;
    },
    setTranscriptionLanguage: (state, action: PayloadAction<string>) => {
      state.transcriptionLanguage = action.payload;
    },
    setVideoTranscript: (state, action: PayloadAction<{ segments: TranscriptSegment[]; fullText: string; language: string }>) => {
      if (state.currentVideo) {
        state.currentVideo.transcript = action.payload;
      }
    },
    reorderTranscriptSegments: (state, action: PayloadAction<TranscriptSegment[]>) => {
      if (state.currentVideo?.transcript) {
        state.currentVideo.transcript.segments = action.payload;
        state.currentVideo.transcript.fullText = action.payload.map(s => s.text).join(' ');
      }
    },
    updateVideoSegments: (state, action: PayloadAction<{ videoUrl: string; segments: any[] }>) => {
      if (state.currentVideo) {
        state.currentVideo.videoUrl = action.payload.videoUrl;
        // Update frames to match new video segments
      }
    },
    setProcessingStatus: (state, action: PayloadAction<{ stage: string; progress: number; message: string } | null>) => {
      state.processingStatus = action.payload;
    },
    addWorkingSegment: (state, action: PayloadAction<WorkingSegment>) => {
      state.workingSegments.push(action.payload);
      state.hasUnsavedChanges = true;
    },
    removeWorkingSegment: (state, action: PayloadAction<string>) => {
      state.workingSegments = state.workingSegments.filter(s => s.id !== action.payload);
      if (state.currentSegmentIndex >= state.workingSegments.length) {
        state.currentSegmentIndex = Math.max(0, state.workingSegments.length - 1);
      }
      state.hasUnsavedChanges = true;
    },
    reorderWorkingSegments: (state, action: PayloadAction<WorkingSegment[]>) => {
      state.workingSegments = action.payload;
      state.hasUnsavedChanges = true;
    },
    setCurrentSegmentIndex: (state, action: PayloadAction<number>) => {
      state.currentSegmentIndex = action.payload;
    },
    addCompositionVersion: (state, action: PayloadAction<CompositionVersion>) => {
      state.compositionHistory.push(action.payload);
      state.currentCompositionVersion = action.payload.version;
    },
    undoComposition: (state) => {
      if (state.compositionHistory.length > 1) {
        state.compositionHistory.pop();
        const previous = state.compositionHistory[state.compositionHistory.length - 1];
        state.currentCompositionVersion = previous.version;
      }
    },
    setGeneratingVideo: (state, action: PayloadAction<boolean>) => {
      state.isGeneratingVideo = action.payload;
      if (!action.payload) {
        state.hasUnsavedChanges = false;
      }
    },
    setVideoLoading: (state, action: PayloadAction<boolean>) => {
      state.isVideoLoading = action.payload;
    },
    setSmoothTransitions: (state, action: PayloadAction<boolean>) => {
      state.smoothTransitions = action.payload;
    },
    setUploadStatus: (state, action: PayloadAction<{ fileName: string; percentage: number; stage: string } | null>) => {
      state.uploadStatus = action.payload;
    },
    addUploadingVideo: (state, action: PayloadAction<UploadingVideo>) => {
      state.uploadingVideos.push(action.payload);
    },
    updateUploadProgress: (state, action: PayloadAction<{ id: string; progress: number }>) => {
      const video = state.uploadingVideos.find(v => v.id === action.payload.id);
      if (video) {
        video.progress = action.payload.progress;
      }
    },
    removeUploadingVideo: (state, action: PayloadAction<string>) => {
      state.uploadingVideos = state.uploadingVideos.filter(v => v.id !== action.payload);
    },
    completeUploadingVideo: (state, action: PayloadAction<string>) => {
      const video = state.uploadingVideos.find(v => v.id === action.payload);
      if (video) {
        video.completed = true;
      }
    },
    updateVideoStatus: (state, action: PayloadAction<{ id: string; transcriptStatus?: 'idle' | 'processing' | 'completed' | 'error'; embeddingStatus?: 'idle' | 'processing' | 'completed' | 'error' }>) => {
      const video = state.importedVideos.find(v => v.id === action.payload.id);
      if (video) {
        if (action.payload.transcriptStatus) video.transcriptStatus = action.payload.transcriptStatus;
        if (action.payload.embeddingStatus) video.embeddingStatus = action.payload.embeddingStatus;
      }
    },
    updateVideoUrl: (state, action: PayloadAction<{ id: string; url: string }>) => {
      const video = state.importedVideos.find(v => v.id === action.payload.id);
      if (video) {
        video.url = action.payload.url;
      }
    },
  },
});

export const { setActiveTab, setActiveEditingPanel, openDeleteDialog, closeDeleteDialog, setCurrentVideo, setWorkingVideo, setProcessingVideo, clearCurrentVideo, togglePlayPause, setPlaying, setCurrentTime, setWorkingPlaying, setWorkingCurrentTime, setTranscribing, setTranscriptionProgress, setTranscriptionLanguage, setVideoTranscript, reorderTranscriptSegments, updateVideoSegments, setProcessingStatus, loadProjectState, addImportedVideo, removeImportedVideo, selectImportedVideo, clearImportedVideos, addWorkingSegment, removeWorkingSegment, reorderWorkingSegments, setCurrentSegmentIndex, addCompositionVersion, undoComposition, setGeneratingVideo, setVideoLoading, setSmoothTransitions, setUploadStatus, addUploadingVideo, updateUploadProgress, removeUploadingVideo, completeUploadingVideo, updateVideoStatus, updateVideoUrl } = editorSlice.actions;

export default editorSlice.reducer;
