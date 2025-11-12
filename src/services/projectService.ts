import { api } from '../lib/api';
import { requireCurrentProjectId } from '../lib/projectContext';

export interface Project {
  id: string;
  name: string;
  hasTranscript: boolean;
  hasVocal: boolean;
  hasVocalTuning: boolean;
  hasVideoIndexer: boolean;
  createdAt: string;
}

export interface CreateProjectRequest {
  name: string;
}

export interface UploadVideoRequest {
  fileName: string;
  projectId?: string;
}

export interface UploadVideoResponse {
  sasUrl: string;
  fileExists: boolean;
}

export const projectService = {
  async createProject(request: CreateProjectRequest): Promise<Project> {
    const response = await api.post('/project', request);
    return response.data;
  },

  async getAllProjects(): Promise<Project[]> {
    const response = await api.get('/project');
    return response.data;
  },

  async getProject(projectId: string): Promise<Project> {
    const response = await api.get(`/project/${projectId}`);
    return response.data;
  },

  async getProjectResources(projectId?: string, forceRefresh = false): Promise<{ videoUrl?: string; proxyVideoUrl?: string; transcriptUrl?: string; audioUrl?: string }> {
    if (!projectId) {
      throw new Error('Project ID is required for getProjectResources');
    }
    const url = forceRefresh ? `/project/${projectId}/resources?refresh=true` : `/project/${projectId}/resources`;
    const response = await api.get(url);
    return response.data;
  },

  async uploadVideo(request: UploadVideoRequest, projectId?: string): Promise<UploadVideoResponse> {
    const id = projectId || requireCurrentProjectId();
    const payload = { ...request, projectId: id };
    const response = await api.post(`/project/${id}/upload`, payload);
    return response.data;
  },

  async notifyUploadComplete(fileName: string, projectId?: string): Promise<void> {
    const id = projectId || requireCurrentProjectId();
    await api.post(`/project/${id}/upload-complete`, { fileName });
  },

  async extractTranscript(fileName: string, language?: string, overwrite = false, projectId?: string): Promise<void> {
    const id = projectId || requireCurrentProjectId();
    await api.post(`/project/${id}/extract-transcript`, { fileName, language, overwrite });
  },

  async extractVocal(fileName: string, projectId?: string): Promise<{ vocalsUrl: string; instrumentalUrl: string }> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.post(`/project/${id}/extract-vocal`, { fileName });
    return response.data;
  },

  async generate720pVideo(fileName: string, projectId?: string): Promise<{ downloadUrl: string }> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.post(`/project/${id}/generate-720p`, { fileName });
    return response.data;
  },

  async uploadAudio(fileName: string, projectId?: string): Promise<{ sasUrl: string; fileExists: boolean }> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.post(`/project/${id}/upload-audio`, { fileName });
    return response.data;
  },

  async notifyAudioUploadComplete(fileName: string, projectId?: string): Promise<void> {
    const id = projectId || requireCurrentProjectId();
    await api.post(`/project/${id}/upload-audio-complete`, { fileName });
  },

  async uploadFrames(fileName: string, frameIndex: number, projectId?: string): Promise<{ sasUrl: string; fileExists: boolean }> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.post(`/project/${id}/upload-frames`, { fileName, frameIndex });
    return response.data;
  },

  async notifyFramesUploadComplete(fileName: string, frameCount: number, projectId?: string): Promise<void> {
    const id = projectId || requireCurrentProjectId();
    await api.post(`/project/${id}/upload-frames-complete`, { fileName, frameCount });
  },

  async processVideo(fileName: string, projectId?: string): Promise<void> {
    const id = projectId || requireCurrentProjectId();
    await api.post(`/project/${id}/process-video`, { fileName });
  },

  async deleteProject(projectId: string): Promise<void> {
    // Delete from backend (Azure container and table storage)
    await api.delete(`/project/${projectId}`);
    
    // Clean up local IndexedDB storage
    try {
      const { deleteProjectMedia } = await import('@/lib/mediaDB');
      await deleteProjectMedia(projectId);
    } catch (error) {
      console.error('Failed to clean up local storage:', error);
    }
  },

  async getAudioUrl(fileName: string, projectId?: string): Promise<string> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.get(`/project/${id}/audio/${fileName}`);
    return response.data.url;
  },

  async getTranscriptStatus(fileName: string, projectId?: string): Promise<{ hasTranscript: boolean; transcriptUrl?: string }> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.get(`/project/${id}/transcript-status/${fileName}`);
    return response.data;
  },

  async deleteMediaResources(mediaId: string, projectId?: string): Promise<void> {
    const id = projectId || requireCurrentProjectId();
    await api.delete(`/project/${id}/media/${mediaId}`);
  },

  async searchTranscript(query: string, projectId?: string): Promise<{ text: string; startTime: number; endTime: number; highlightedText: string }[]> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.post(`/project/${id}/search-transcript`, { query });
    return response.data.results || [];
  },

  async aiChat(message: string, projectId?: string): Promise<string> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.post(`/project/${id}/ai-chat`, { message });
    return response.data.response || '';
  }
};
