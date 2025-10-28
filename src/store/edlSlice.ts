import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface WordSelection {
  segmentIndex: number;
  wordIndex: number;
  word: string;
  start: number;
  end: number;
}

interface EDLState {
  selectedWords: WordSelection[];
  previewSegments: { start: number; end: number }[];
}

const initialState: EDLState = {
  selectedWords: [],
  previewSegments: [],
};

const edlSlice = createSlice({
  name: 'edl',
  initialState,
  reducers: {
    toggleWordSelection: (state, action: PayloadAction<WordSelection>) => {
      const existing = state.selectedWords.findIndex(
        w => w.segmentIndex === action.payload.segmentIndex && w.wordIndex === action.payload.wordIndex
      );
      
      if (existing >= 0) {
        state.selectedWords.splice(existing, 1);
      } else {
        state.selectedWords.push(action.payload);
      }
      
      // Update preview segments
      state.previewSegments = state.selectedWords.map(w => ({ start: w.start, end: w.end }));
    },
    clearSelection: (state) => {
      state.selectedWords = [];
      state.previewSegments = [];
    },
  },
});

export const { toggleWordSelection, clearSelection } = edlSlice.actions;
export default edlSlice.reducer;