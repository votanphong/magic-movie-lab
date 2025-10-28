import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { saveMediaFile, deleteMediaFile, type StoredMediaFile } from '@/lib/mediaDB';

export interface MediaFile {
  id: string;
  name: string;
  url: string;
  duration?: string;
  type: 'video' | 'audio' | 'image';
}

interface MediaState {
  files: MediaFile[];
  loading: boolean;
  uploadProgress: { [fileId: string]: { percentage: number; isUploading: boolean } };
}

const initialState: MediaState = {
  files: [],
  loading: false,
  uploadProgress: {},
};

const mediaSlice = createSlice({
  name: 'media',
  initialState,
  reducers: {
    setMediaFiles: (state, action: PayloadAction<MediaFile[]>) => {
      state.files = action.payload;
    },
    addMediaFiles: (state, action: PayloadAction<MediaFile[]>) => {
      state.files.push(...action.payload);
    },
    removeMediaFile: (state, action: PayloadAction<string>) => {
      const file = state.files.find(f => f.id === action.payload);
      if (file) {
        URL.revokeObjectURL(file.url);
      }
      state.files = state.files.filter(f => f.id !== action.payload);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setUploadProgress: (state, action: PayloadAction<{ fileId: string; percentage: number; isUploading: boolean }>) => {
      state.uploadProgress[action.payload.fileId] = {
        percentage: action.payload.percentage,
        isUploading: action.payload.isUploading
      };
    },
  },
});

export const { setMediaFiles, addMediaFiles, removeMediaFile, setLoading, setUploadProgress } = mediaSlice.actions;

// Async thunks
export const loadMediaFromDB = () => async (dispatch: any) => {
  try {
    dispatch(setLoading(true));
    const { getAllMediaFiles } = await import('@/lib/mediaDB');
    const storedFiles = await getAllMediaFiles();
    const loadedFiles: MediaFile[] = storedFiles.map(file => {
      if (!file.blob || !(file.blob instanceof Blob)) {
        console.warn('Invalid blob for file:', file.name);
        return null;
      }
      return {
        id: file.id,
        name: file.name,
        type: file.type,
        duration: file.duration,
        url: URL.createObjectURL(file.blob)
      };
    }).filter(Boolean) as MediaFile[];
    dispatch(setMediaFiles(loadedFiles));
  } catch (error) {
    console.error('Failed to load media from DB:', error);
  } finally {
    dispatch(setLoading(false));
  }
};

export const uploadMediaFiles = (files: FileList) => async (dispatch: any) => {
  const newFiles: MediaFile[] = [];
  
  for (const file of Array.from(files)) {
    const type = file.type.startsWith('video/') ? 'video' 
               : file.type.startsWith('audio/') ? 'audio' 
               : 'image';
    
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const url = URL.createObjectURL(file);
    
    const mediaFile: MediaFile = {
      id,
      name: file.name,
      url,
      type,
      duration: type === 'video' ? '0:00' : undefined
    };
    
    const storedFile: StoredMediaFile = {
      id,
      name: file.name,
      type,
      duration: mediaFile.duration,
      blob: file
    };
    
    try {
      await saveMediaFile(storedFile);
      newFiles.push(mediaFile);
      
      // Start Azure upload in background for videos
      if (type === 'video') {
        dispatch(setUploadProgress({ fileId: id, percentage: 0, isUploading: true }));
        
        const { azureUploadService } = await import('@/services/azureUploadService');
        azureUploadService.uploadVideo(file, (progress) => {
          dispatch(setUploadProgress({ 
            fileId: id, 
            percentage: progress.percentage, 
            isUploading: true 
          }));
        }).then(() => {
          dispatch(setUploadProgress({ fileId: id, percentage: 100, isUploading: false }));
        }).catch((error) => {
          console.error('Azure upload failed:', error);
          dispatch(setUploadProgress({ fileId: id, percentage: 0, isUploading: false }));
        });
      }
    } catch (error) {
      console.error('Failed to save media to DB:', error);
    }
  }
  
  dispatch(addMediaFiles(newFiles));
};

export const duplicateMediaFile = (id: string) => async (dispatch: any, getState: any) => {
  const { media } = getState();
  const fileToDuplicate = media.files.find((f: MediaFile) => f.id === id);
  if (!fileToDuplicate) return;

  try {
    const { getAllMediaFiles } = await import('@/lib/mediaDB');
    const storedFiles = await getAllMediaFiles();
    const storedFile = storedFiles.find(f => f.id === id);
    if (!storedFile) return;

    const newId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newUrl = URL.createObjectURL(storedFile.blob);
    
    const newMediaFile: MediaFile = {
      id: newId,
      name: `${fileToDuplicate.name} (copy)`,
      url: newUrl,
      type: fileToDuplicate.type,
      duration: fileToDuplicate.duration
    };
    
    const newStoredFile: StoredMediaFile = {
      id: newId,
      name: newMediaFile.name,
      type: newMediaFile.type,
      duration: newMediaFile.duration,
      blob: storedFile.blob
    };
    
    await saveMediaFile(newStoredFile);
    dispatch(addMediaFiles([newMediaFile]));
  } catch (error) {
    console.error('Failed to duplicate media:', error);
  }
};

export const deleteMedia = (id: string) => async (dispatch: any) => {
  try {
    await deleteMediaFile(id);
    dispatch(removeMediaFile(id));
  } catch (error) {
    console.error('Failed to delete media from DB:', error);
  }
};

export default mediaSlice.reducer;
