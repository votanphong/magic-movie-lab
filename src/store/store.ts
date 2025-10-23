import { configureStore } from '@reduxjs/toolkit';
import mediaReducer from './mediaSlice';
import editorReducer from './editorSlice';

export const store = configureStore({
  reducer: {
    media: mediaReducer,
    editor: editorReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
