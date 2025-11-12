import { api } from '../lib/api';
import { requireCurrentProjectId } from '../lib/projectContext';

export interface VideoSearchResult {
  timestamp: number;
  frameUrl: string;
  context: string;
  similarity: number;
}

export interface VideoSearchResponse {
  results: VideoSearchResult[];
  hasGoodResults: boolean;
  query: string;
  message?: string;
  suggestions?: string;
  requiresReindexing: boolean;
}

export interface SearchRequest {
  query: string;
  maxResults?: number;
}

export interface ReindexRequest {
  videoFileName: string;
}

export const searchService = {
  async searchVideo(request: SearchRequest, projectId?: string): Promise<VideoSearchResponse> {
    const id = projectId || requireCurrentProjectId();
    const response = await api.post(`/search/${id}/search`, request);
    return response.data;
  },

  async reindexVideo(request: ReindexRequest, projectId?: string): Promise<void> {
    const id = projectId || requireCurrentProjectId();
    await api.post(`/search/${id}/reindex`, request);
  }
};