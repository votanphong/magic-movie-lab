import { describe, it, expect, vi, beforeEach } from 'vitest';
import { projectService, Project, CreateProjectRequest } from '../services/projectService';

// Mock the api module
vi.mock('../lib/api', () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock the project context
vi.mock('../lib/projectContext', () => ({
  requireCurrentProjectId: vi.fn(() => 'test-project-id'),
}));

// Mock mediaDB
vi.mock('../lib/mediaDB', () => ({
  deleteProjectMedia: vi.fn(),
}));

import { api } from '../lib/api';

describe('ProjectService with Description', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createProject', () => {
    it('should create project with description', async () => {
      const mockProject: Project = {
        id: 'test-id',
        name: 'Test Project',
        description: 'Test project description',
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockProject });

      const request: CreateProjectRequest = {
        name: 'Test Project',
        description: 'Test project description',
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
      };

      const result = await projectService.createProject(request);

      expect(api.post).toHaveBeenCalledWith('/project', request);
      expect(result).toEqual(mockProject);
      expect(result.description).toBe('Test project description');
    });

    it('should create project with empty description', async () => {
      const mockProject: Project = {
        id: 'test-id',
        name: 'Test Project',
        description: '',
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockProject });

      const request: CreateProjectRequest = {
        name: 'Test Project',
        description: '',
      };

      const result = await projectService.createProject(request);

      expect(result.description).toBe('');
      expect(result.autoExtractTranscript).toBe(true);
      expect(result.defaultTranscriptLanguage).toBe('auto');
    });

    it('should use default values when not provided', async () => {
      const mockProject: Project = {
        id: 'test-id',
        name: 'Test Project',
        description: '',
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockProject });

      const request: CreateProjectRequest = {
        name: 'Test Project',
      };

      await projectService.createProject(request);

      expect(api.post).toHaveBeenCalledWith('/project', {
        name: 'Test Project',
        description: '',
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
      });
    });

    it('should handle long descriptions', async () => {
      const longDescription = 'This is a very long project description that contains multiple sentences and explains the project goals and objectives in great detail with various requirements and specifications that need to be met during the development process.';
      
      const mockProject: Project = {
        id: 'test-id',
        name: 'Test Project',
        description: longDescription,
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockProject });

      const request: CreateProjectRequest = {
        name: 'Test Project',
        description: longDescription,
      };

      const result = await projectService.createProject(request);

      expect(result.description).toBe(longDescription);
    });

    it('should handle special characters in description', async () => {
      const specialDescription = 'Description with special chars: !@#$%^&*()_+-=[]{}|;\':",./<>?';
      
      const mockProject: Project = {
        id: 'test-id',
        name: 'Test Project',
        description: specialDescription,
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockProject });

      const request: CreateProjectRequest = {
        name: 'Test Project',
        description: specialDescription,
      };

      const result = await projectService.createProject(request);

      expect(result.description).toBe(specialDescription);
    });
  });

  describe('getAllProjects', () => {
    it('should return projects with descriptions', async () => {
      const mockProjects: Project[] = [
        {
          id: '1',
          name: 'Project 1',
          description: 'First project description',
          hasTranscript: true,
          hasVocal: false,
          hasVocalTuning: false,
          hasVideoIndexer: false,
          autoExtractTranscript: true,
          defaultTranscriptLanguage: 'auto',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Project 2',
          description: '',
          hasTranscript: false,
          hasVocal: true,
          hasVocalTuning: false,
          hasVideoIndexer: true,
          autoExtractTranscript: true,
          defaultTranscriptLanguage: 'en',
          createdAt: new Date().toISOString(),
        },
      ];

      vi.mocked(api.get).mockResolvedValue({ data: mockProjects });

      const result = await projectService.getAllProjects();

      expect(api.get).toHaveBeenCalledWith('/project');
      expect(result).toEqual(mockProjects);
      expect(result[0].description).toBe('First project description');
      expect(result[1].description).toBe('');
    });
  });

  describe('getProject', () => {
    it('should return project with description', async () => {
      const mockProject: Project = {
        id: 'test-id',
        name: 'Test Project',
        description: 'Test project description',
        hasTranscript: true,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(api.get).mockResolvedValue({ data: mockProject });

      const result = await projectService.getProject('test-id');

      expect(api.get).toHaveBeenCalledWith('/project/test-id');
      expect(result).toEqual(mockProject);
      expect(result.description).toBe('Test project description');
    });
  });

  describe('auto language detection', () => {
    it('should use auto language detection by default', async () => {
      const mockProject: Project = {
        id: 'test-id',
        name: 'Test Project',
        description: 'Test Description',
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockProject });

      const request: CreateProjectRequest = {
        name: 'Test Project',
        description: 'Test Description',
      };

      const result = await projectService.createProject(request);

      expect(result.autoExtractTranscript).toBe(true);
      expect(result.defaultTranscriptLanguage).toBe('auto');
    });

    it('should allow overriding auto language detection', async () => {
      const mockProject: Project = {
        id: 'test-id',
        name: 'Test Project',
        description: 'Test Description',
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: false,
        defaultTranscriptLanguage: 'en',
        createdAt: new Date().toISOString(),
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockProject });

      const request: CreateProjectRequest = {
        name: 'Test Project',
        description: 'Test Description',
        autoExtractTranscript: false,
        defaultTranscriptLanguage: 'en',
      };

      const result = await projectService.createProject(request);

      expect(result.autoExtractTranscript).toBe(false);
      expect(result.defaultTranscriptLanguage).toBe('en');
    });
  });

  describe('interface compliance', () => {
    it('should match Project interface structure', () => {
      const project: Project = {
        id: 'test',
        name: 'Test',
        description: 'Test Description',
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      };

      // This test ensures the interface includes all required fields
      expect(project.id).toBeDefined();
      expect(project.name).toBeDefined();
      expect(project.description).toBeDefined();
      expect(project.hasTranscript).toBeDefined();
      expect(project.hasVocal).toBeDefined();
      expect(project.hasVocalTuning).toBeDefined();
      expect(project.hasVideoIndexer).toBeDefined();
      expect(project.autoExtractTranscript).toBeDefined();
      expect(project.defaultTranscriptLanguage).toBeDefined();
      expect(project.createdAt).toBeDefined();
    });

    it('should match CreateProjectRequest interface structure', () => {
      const request: CreateProjectRequest = {
        name: 'Test',
        description: 'Test Description',
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
      };

      // This test ensures the interface includes all required fields
      expect(request.name).toBeDefined();
      expect(request.description).toBeDefined();
      expect(request.autoExtractTranscript).toBeDefined();
      expect(request.defaultTranscriptLanguage).toBeDefined();
    });
  });
});