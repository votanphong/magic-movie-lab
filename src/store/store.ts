import { configureStore } from '@reduxjs/toolkit';
import mediaReducer from './mediaSlice';
import editorReducer from './editorSlice';
import editHistoryReducer from './editHistorySlice';
import edlReducer from './edlSlice';
import projectReducer from './projectSlice';

export const store = configureStore({
  reducer: {
    media: mediaReducer,
    editor: editorReducer,
    editHistory: editHistoryReducer,
    edl: edlReducer,
    project: projectReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
