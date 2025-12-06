import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { api } from '@/lib/api';

export interface DraftPlan {
  status: string;
  strategy_summary: {
    goal_alignment: string;
    pacing: string;
    visual_style: string;
  };
  timeline_structure: TimelineSection[];
  cut_report: {
    removed_duration: string;
    major_cuts: string[];
  };
  producer_question: {
    context: string;
    question: string;
    options: string[];
  };
  draft_id: string;
  tokens_used: number;
  execution_time: number;
}

export interface TimelineSection {
  section: string;
  time_range: string;
  content: string;
  reasoning: string;
  visual_note: string;
}

interface DraftState {
  draft: DraftPlan | null;
  loading: boolean;
  previewGenerating: boolean;
  previewProgress: number;
  previewStatus: string;
  previewUrl: string | null;
}

const initialState: DraftState = {
  draft: null,
  loading: false,
  previewGenerating: false,
  previewProgress: 0,
  previewStatus: '',
  previewUrl: null,
};

export const triggerDraftPreview = createAsyncThunk(
  'draft/triggerPreview',
  async (projectId: string) => {
    const response = await api.post(`/brain/${projectId}/trigger-preview`);
    return response.data;
  }
);

export const loadDraft = createAsyncThunk(
  'draft/loadDraft',
  async (projectId: string) => {
    const response = await api.get(`/brain/${projectId}/draft`);
    return response.data;
  }
);

const draftSlice = createSlice({
  name: 'draft',
  initialState,
  reducers: {
    setDraft: (state, action: PayloadAction<DraftPlan | null>) => {
      state.draft = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setPreviewGenerating: (state, action: PayloadAction<boolean>) => {
      state.previewGenerating = action.payload;
    },
    setPreviewProgress: (state, action: PayloadAction<number>) => {
      state.previewProgress = action.payload;
    },
    setPreviewStatus: (state, action: PayloadAction<string>) => {
      state.previewStatus = action.payload;
    },
    setPreviewUrl: (state, action: PayloadAction<string | null>) => {
      state.previewUrl = action.payload;
    },
    clearDraft: (state) => {
      state.draft = null;
      state.previewUrl = null;
      state.previewProgress = 0;
      state.previewStatus = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadDraft.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadDraft.fulfilled, (state, action) => {
        state.loading = false;
        state.draft = action.payload;
      })
      .addCase(loadDraft.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const {
  setDraft,
  setLoading,
  setPreviewGenerating,
  setPreviewProgress,
  setPreviewStatus,
  setPreviewUrl,
  clearDraft,
} = draftSlice.actions;

export default draftSlice.reducer;
