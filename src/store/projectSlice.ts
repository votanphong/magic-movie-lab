import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Project } from '../services/projectService';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  uploadProgress: number;
  uploadStatus: 'idle' | 'uploading' | 'processing' | 'complete' | 'error';
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  loading: false,
  uploadProgress: 0,
  uploadStatus: 'idle'
};

const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
    },
    setCurrentProject: (state, action: PayloadAction<Project | null>) => {
      state.currentProject = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
    setUploadStatus: (state, action: PayloadAction<ProjectState['uploadStatus']>) => {
      state.uploadStatus = action.payload;
    },
    updateProject: (state, action: PayloadAction<Project>) => {
      const index = state.projects.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.projects[index] = action.payload;
      }
      if (state.currentProject?.id === action.payload.id) {
        state.currentProject = action.payload;
      }
    }
  }
});

export const { 
  setProjects, 
  setCurrentProject, 
  setLoading, 
  setUploadProgress, 
  setUploadStatus,
  updateProject 
} = projectSlice.actions;

export default projectSlice.reducer;