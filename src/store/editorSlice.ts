import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface VideoFile {
  file: File;
  frames: string[];
  duration: number;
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
  },
});

export const { setActiveTab, setActiveEditingPanel, openDeleteDialog, closeDeleteDialog, setCurrentVideo, setProcessingVideo, clearCurrentVideo, togglePlayPause, setPlaying, setCurrentTime } = editorSlice.actions;

export default editorSlice.reducer;
