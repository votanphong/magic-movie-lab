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
export const loadMediaFromDB = (projectId?: string) => async (dispatch: any, getState: any) => {
  try {
    dispatch(setLoading(true));
    const { getProjectMediaFiles } = await import('@/lib/mediaDB');
    const currentProjectId = projectId || getState().project.currentProject?.id;

    if (!currentProjectId) {
      dispatch(setMediaFiles([]));
      return;
    }

    const storedFiles = await getProjectMediaFiles(currentProjectId);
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

export const uploadMediaFiles = (files: FileList) => async (dispatch: any, getState: any) => {
  const currentProject = getState().project.currentProject;
  if (!currentProject) {
    console.error('No current project selected');
    return;
  }

  const newFiles: MediaFile[] = [];

  for (const file of Array.from(files)) {
    const type = file.type.startsWith('video/') ? 'video'
      : file.type.startsWith('audio/') ? 'audio'
        : 'image';

    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    if (type === 'video') {
      dispatch(uploadLargeVideoFile(file, id, currentProject.id));
      continue;
    }

    const storedFile: StoredMediaFile = {
      id,
      projectId: currentProject.id,
      name: file.name,
      type,
      duration: undefined,
      blob: file
    };

    try {
      console.log('[BLOB DEBUG] Saving file to IndexedDB:', { id, name: file.name, blobSize: file.size });
      await saveMediaFile(storedFile);

      const { getProjectMediaFiles } = await import('@/lib/mediaDB');
      const savedFiles = await getProjectMediaFiles(currentProject.id);
      const savedFile = savedFiles.find(f => f.id === id);

      if (savedFile?.blob) {
        const url = URL.createObjectURL(savedFile.blob);
        console.log('[BLOB DEBUG] Created blob URL from IndexedDB:', { id, url, blobSize: savedFile.blob.size, blobType: savedFile.blob.type });
        const mediaFile: MediaFile = {
          id,
          name: file.name,
          url,
          type,
          duration: undefined
        };
        newFiles.push(mediaFile);
      } else {
        console.error('[BLOB DEBUG] Failed to retrieve saved file from IndexedDB:', { id, savedFile });
      }
    } catch (error) {
      console.error('Failed to save media to DB:', error);
    }
  }

  if (newFiles.length > 0) {
    dispatch(addMediaFiles(newFiles));
  }
};

export const duplicateMediaFile = (id: string) => async (dispatch: any, getState: any) => {
  const { media, project } = getState();
  const fileToDuplicate = media.files.find((f: MediaFile) => f.id === id);
  const currentProject = project.currentProject;

  if (!fileToDuplicate || !currentProject) return;

  try {
    const { getProjectMediaFiles } = await import('@/lib/mediaDB');
    const storedFiles = await getProjectMediaFiles(currentProject.id);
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
      projectId: currentProject.id,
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

export const uploadLargeVideoFile = (file: File, fileId: string, projectId: string) => async (dispatch: any, getState: any) => {
  const { addUploadingVideo, updateUploadProgress, completeUploadingVideo, removeUploadingVideo, addImportedVideo } = await import('@/store/editorSlice');

  try {
    console.log('[VIDEO URL DEBUG] uploadLargeVideoFile - file.name:', JSON.stringify(file.name), 'length:', file.name.length);
    dispatch(addUploadingVideo({ id: fileId, name: file.name, progress: 0 }));

    // Immediately add to importedVideos with T and A icons showing initial status
    const tempUrl = URL.createObjectURL(file);
    const currentProject = getState().project.currentProject;
    const autoExtractTranscript = currentProject?.autoExtractTranscript || false;

    const videoUrl = `${import.meta.env.VITE_API_URL}/api/project/${projectId}/video/${encodeURIComponent(file.name.trim())}`;
    console.log('[VIDEO URL DEBUG] Generated videoUrl:', videoUrl);

    dispatch(addImportedVideo({
      id: fileId,
      name: file.name.trim(),
      url: videoUrl,
      transcriptStatus: autoExtractTranscript ? 'processing' : 'idle',
      embeddingStatus: 'idle'
    }));
    console.log('[VIDEO URL DEBUG] Dispatched addImportedVideo with url:', videoUrl);

    const { projectService } = await import('@/services/projectService');
    const { sasUrl } = await projectService.uploadVideo({ fileName: file.name });

    const { azureBlobUploadService } = await import('@/services/azureBlobUploadService');
    await azureBlobUploadService.uploadLargeFile(file, sasUrl, (progress) => {
      dispatch(updateUploadProgress({ id: fileId, progress: progress.percentage }));
    });

    const uploadCompleteResponse = await projectService.notifyUploadComplete(file.name);
    const videoId = uploadCompleteResponse.videoId;
    console.log('[VIDEO URL DEBUG] Upload complete, videoId:', videoId);

    // Update video URL with actual videoId
    const finalVideoUrl = `${import.meta.env.VITE_API_URL}/api/project/${projectId}/video/${videoId}`;
    console.log('[VIDEO URL DEBUG] Updating to final URL with videoId:', finalVideoUrl);

    const { updateVideoUrl } = await import('@/store/editorSlice');
    dispatch(updateVideoUrl({ id: fileId, url: finalVideoUrl }));

    // Start status worker after a short delay to ensure video details are created
    // setTimeout(async () => {
    //   const { videoStatusWorker } = await import('@/services/videoStatusWorker');
    //   videoStatusWorker.startChecking(projectId, videoId, file.name);
    // }, 2000);

    dispatch(completeUploadingVideo(fileId));

    const { eventBus } = await import('@/services/eventBus');
    eventBus.emit('video:large-upload-complete', { fileName: file.name, fileId, projectId });
  } catch (error) {
    console.error('Large file upload failed:', error);
    dispatch(removeUploadingVideo(fileId));
  }
};

export const processVideoForCanvas = (fileName: string) => async (dispatch: any, getState: any) => {
  const currentProject = getState().project.currentProject;
  if (!currentProject) return;

  const { getProjectMediaFiles } = await import('@/lib/mediaDB');
  const storedFiles = await getProjectMediaFiles(currentProject.id);
  const videoFile = storedFiles.find(f => f.name === fileName);

  if (!videoFile?.blob) return;

  const { videoProcessingService } = await import('@/services/videoProcessingService');
  const { setProcessingStatus } = await import('@/store/editorSlice');

  const transaction = videoProcessingService.createTransaction(
    fileName,
    videoFile.blob,
    (status) => {
      dispatch(setProcessingStatus({
        stage: status.stage,
        progress: status.progress,
        message: status.message
      }));
    }
  );

  try {
    await transaction.execute();
    dispatch(setProcessingStatus(null));
  } catch (error) {
    dispatch(setProcessingStatus(null));
    throw error;
  }
};

export default mediaSlice.reducer;
