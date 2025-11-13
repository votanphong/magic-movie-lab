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

interface EditorState {
  activeTab: string;
  activeEditingPanel: string | null;
  deleteDialogOpen: boolean;
  mediaToDelete: string | null;
  currentVideo: VideoFile | null;
  isProcessingVideo: boolean;
  isPlaying: boolean;
  currentTime: number;
  isTranscribing: boolean;
  transcriptionProgress: { percentage: number; estimatedTime: number; currentStep: string } | null;
  transcriptionLanguage: string;
  processingStatus: { stage: string; progress: number; message: string } | null;
}

const initialState: EditorState = {
  activeTab: 'media',
  activeEditingPanel: null,
  deleteDialogOpen: false,
  mediaToDelete: null,
  currentVideo: null,
  isProcessingVideo: false,
  isPlaying: false,
  currentTime: 0,
  isTranscribing: false,
  transcriptionProgress: null,
  transcriptionLanguage: 'en-US',
  processingStatus: null,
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
    loadProjectState: (state, action: PayloadAction<{ currentVideo: VideoFile | null; currentTime: number }>) => {
      state.currentVideo = action.payload.currentVideo;
      state.currentTime = action.payload.currentTime;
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
  },
});

export const { setActiveTab, setActiveEditingPanel, openDeleteDialog, closeDeleteDialog, setCurrentVideo, setProcessingVideo, clearCurrentVideo, togglePlayPause, setPlaying, setCurrentTime, setTranscribing, setTranscriptionProgress, setTranscriptionLanguage, setVideoTranscript, reorderTranscriptSegments, updateVideoSegments, setProcessingStatus, loadProjectState } = editorSlice.actions;

export default editorSlice.reducer;
