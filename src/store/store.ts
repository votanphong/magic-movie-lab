import { configureStore } from '@reduxjs/toolkit';
import mediaReducer from './mediaSlice';
import editorReducer from './editorSlice';
import editHistoryReducer from './editHistorySlice';
import edlReducer from './edlSlice';
import projectReducer from './projectSlice';
import videoProcessingReducer from './videoProcessingSlice';

export const store = configureStore({
  reducer: {
    media: mediaReducer,
    editor: editorReducer,
    editHistory: editHistoryReducer,
    edl: edlReducer,
    project: projectReducer,
    videoProcessing: videoProcessingReducer,
  },
});

if (typeof window !== 'undefined') {
  (window as any).store = store;
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
