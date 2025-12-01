import { describe, it, expect, vi, beforeEach } from 'vitest';
import { projectService } from '../services/projectService';
import { api } from '../lib/api';

vi.mock('../lib/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn()
  }
}));

describe('ProjectService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create project', async () => {
    const mockProject = { id: '1', name: 'Test', autoExtractTranscript: true, defaultTranscriptLanguage: 'en-US' };
    vi.mocked(api.post).mockResolvedValue({ data: mockProject });

    const result = await projectService.createProject({ name: 'Test', autoExtractTranscript: true });
    
    expect(api.post).toHaveBeenCalledWith('/project', { name: 'Test', autoExtractTranscript: true });
    expect(result).toEqual(mockProject);
  });

  it('should get all projects', async () => {
    const mockProjects = [{ id: '1', name: 'Test' }];
    vi.mocked(api.get).mockResolvedValue({ data: mockProjects });

    const result = await projectService.getAllProjects();
    
    expect(api.get).toHaveBeenCalledWith('/project');
    expect(result).toEqual(mockProjects);
  });

  it('should delete video', async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: { message: 'deleted' } });

    await projectService.deleteVideo('test.mp4', 'project-1');
    
    expect(api.delete).toHaveBeenCalledWith('/project/project-1/video/test.mp4');
  });

  it('should extract transcript', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { message: 'success' } });

    await projectService.extractTranscript('test.mp4', 'en-US', false, 'project-1');
    
    expect(api.post).toHaveBeenCalledWith('/project/project-1/extract-transcript', { 
      fileName: 'test.mp4', 
      language: 'en-US', 
      overwrite: false 
    });
  });
});
