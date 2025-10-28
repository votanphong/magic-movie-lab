import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface EditAction {
  id: string;
  type: 'reorder' | 'delete' | 'duplicate';
  timestamp: number;
  data: any;
}

interface EditHistoryState {
  actions: EditAction[];
  currentIndex: number;
}

const initialState: EditHistoryState = {
  actions: [],
  currentIndex: -1,
};

const editHistorySlice = createSlice({
  name: 'editHistory',
  initialState,
  reducers: {
    addAction: (state, action: PayloadAction<Omit<EditAction, 'id' | 'timestamp'>>) => {
      const newAction: EditAction = {
        ...action.payload,
        id: Date.now().toString(),
        timestamp: Date.now(),
      };
      
      // Remove any actions after current index
      state.actions = state.actions.slice(0, state.currentIndex + 1);
      state.actions.push(newAction);
      state.currentIndex = state.actions.length - 1;
    },
    undo: (state) => {
      if (state.currentIndex > -1) {
        state.currentIndex--;
      }
    },
    redo: (state) => {
      if (state.currentIndex < state.actions.length - 1) {
        state.currentIndex++;
      }
    },
    clearHistory: (state) => {
      state.actions = [];
      state.currentIndex = -1;
    },
  },
});

export const { addAction, undo, redo, clearHistory } = editHistorySlice.actions;
export default editHistorySlice.reducer;