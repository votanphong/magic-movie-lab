import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface VideoProcessingStatus {
  videoId: string;
  fileName: string;
  transcriptStatus: 'idle' | 'processing' | 'completed' | 'error';
  embeddingStatus: 'idle' | 'processing' | 'completed' | 'error';
  lastChecked: number;
}

interface VideoProcessingState {
  videos: Record<string, VideoProcessingStatus>;
  isWorkerActive: boolean;
}

const initialState: VideoProcessingState = {
  videos: {},
  isWorkerActive: false,
};

const videoProcessingSlice = createSlice({
  name: 'videoProcessing',
  initialState,
  reducers: {
    startProcessing: (state, action: PayloadAction<{ videoId: string; fileName: string }>) => {
      const { videoId, fileName } = action.payload;
      state.videos[videoId] = {
        videoId,
        fileName,
        transcriptStatus: 'processing',
        embeddingStatus: 'processing',
        lastChecked: Date.now(),
      };
    },
    updateVideoStatus: (state, action: PayloadAction<VideoProcessingStatus>) => {
      const status = action.payload;
      state.videos[status.videoId] = {
        ...status,
        lastChecked: Date.now(),
      };
    },
    completeProcessing: (state, action: PayloadAction<string>) => {
      const videoId = action.payload;
      if (state.videos[videoId]) {
        state.videos[videoId].transcriptStatus = 'completed';
        state.videos[videoId].embeddingStatus = 'completed';
        state.videos[videoId].lastChecked = Date.now();
      }
    },
    removeVideo: (state, action: PayloadAction<string>) => {
      delete state.videos[action.payload];
    },
    setWorkerActive: (state, action: PayloadAction<boolean>) => {
      state.isWorkerActive = action.payload;
    },
  },
});

export const {
  startProcessing,
  updateVideoStatus,
  completeProcessing,
  removeVideo,
  setWorkerActive,
} = videoProcessingSlice.actions;

export default videoProcessingSlice.reducer;