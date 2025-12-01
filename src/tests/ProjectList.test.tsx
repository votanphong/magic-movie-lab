import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ProjectList } from '../components/landing/ProjectList';
import projectSlice from '../store/projectSlice';
import { projectService } from '../services/projectService';

// Mock the project service
vi.mock('../services/projectService', () => ({
  projectService: {
    getAllProjects: vi.fn(),
    createProject: vi.fn(),
    deleteProject: vi.fn(),
  },
}));

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const createTestStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      project: projectSlice,
    },
    preloadedState: {
      project: {
        projects: [],
        currentProject: null,
        loading: false,
        uploadProgress: 0,
        uploadStatus: 'idle',
        ...initialState,
      },
    },
  });
};

const renderWithProviders = (component: React.ReactElement, initialState = {}) => {
  const store = createTestStore(initialState);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};

describe('ProjectList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render project list with description field in create dialog', async () => {
    vi.mocked(projectService.getAllProjects).mockResolvedValue([]);

    renderWithProviders(<ProjectList />);

    // Open create dialog
    const newProjectButton = screen.getByText('New Project');
    fireEvent.click(newProjectButton);

    // Check for project name input
    expect(screen.getByPlaceholderText('Project name')).toBeInTheDocument();

    // Check for description textarea
    const descriptionTextarea = screen.getByPlaceholderText(/Project description/);
    expect(descriptionTextarea).toBeInTheDocument();
    expect(descriptionTextarea.tagName).toBe('TEXTAREA');

    // Verify no language selection (should be hidden)
    expect(screen.queryByText('Auto-extract transcripts')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('English')).not.toBeInTheDocument();
  });

  it('should create project with description and auto settings', async () => {
    const mockProject = {
      id: '1',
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

    vi.mocked(projectService.getAllProjects).mockResolvedValue([]);
    vi.mocked(projectService.createProject).mockResolvedValue(mockProject);

    renderWithProviders(<ProjectList />);

    // Open create dialog
    fireEvent.click(screen.getByText('New Project'));

    // Fill in project details
    const nameInput = screen.getByPlaceholderText('Project name');
    const descriptionTextarea = screen.getByPlaceholderText(/Project description/);

    fireEvent.change(nameInput, { target: { value: 'Test Project' } });
    fireEvent.change(descriptionTextarea, { target: { value: 'Test Description' } });

    // Create project
    fireEvent.click(screen.getByText('Create'));

    await waitFor(() => {
      expect(projectService.createProject).toHaveBeenCalledWith({
        name: 'Test Project',
        description: 'Test Description',
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
      });
    });

    expect(mockNavigate).toHaveBeenCalledWith('/editor');
  });

  it('should display project descriptions in project cards', () => {
    const projects = [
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
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      },
    ];

    vi.mocked(projectService.getAllProjects).mockResolvedValue(projects);

    renderWithProviders(<ProjectList />, { projects });

    // Check that description is displayed for project 1
    expect(screen.getByText('First project description')).toBeInTheDocument();

    // Check that project 2 without description doesn't show description text
    expect(screen.queryByText('Second project description')).not.toBeInTheDocument();
  });

  it('should handle empty description gracefully', async () => {
    const mockProject = {
      id: '1',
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

    vi.mocked(projectService.getAllProjects).mockResolvedValue([]);
    vi.mocked(projectService.createProject).mockResolvedValue(mockProject);

    renderWithProviders(<ProjectList />);

    // Open create dialog
    fireEvent.click(screen.getByText('New Project'));

    // Fill in only project name
    const nameInput = screen.getByPlaceholderText('Project name');
    fireEvent.change(nameInput, { target: { value: 'Test Project' } });

    // Create project without description
    fireEvent.click(screen.getByText('Create'));

    await waitFor(() => {
      expect(projectService.createProject).toHaveBeenCalledWith({
        name: 'Test Project',
        description: '',
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
      });
    });
  });

  it('should validate required project name', () => {
    renderWithProviders(<ProjectList />);

    // Open create dialog
    fireEvent.click(screen.getByText('New Project'));

    // Try to create without name
    const createButton = screen.getByText('Create');
    expect(createButton).toBeDisabled();

    // Add name
    const nameInput = screen.getByPlaceholderText('Project name');
    fireEvent.change(nameInput, { target: { value: 'Test Project' } });

    // Button should be enabled
    expect(createButton).not.toBeDisabled();
  });

  it('should handle long descriptions properly', () => {
    const longDescription = 'This is a very long project description that should be truncated when displayed in the project card to ensure the UI remains clean and readable for users browsing through multiple projects.';
    
    const projects = [
      {
        id: '1',
        name: 'Project with Long Description',
        description: longDescription,
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      },
    ];

    renderWithProviders(<ProjectList />, { projects });

    // The description should be present (truncation is handled by CSS)
    expect(screen.getByText(longDescription)).toBeInTheDocument();
  });

  it('should clear form after successful project creation', async () => {
    const mockProject = {
      id: '1',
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

    vi.mocked(projectService.getAllProjects).mockResolvedValue([]);
    vi.mocked(projectService.createProject).mockResolvedValue(mockProject);

    renderWithProviders(<ProjectList />);

    // Open create dialog
    fireEvent.click(screen.getByText('New Project'));

    // Fill in project details
    const nameInput = screen.getByPlaceholderText('Project name');
    const descriptionTextarea = screen.getByPlaceholderText(/Project description/);

    fireEvent.change(nameInput, { target: { value: 'Test Project' } });
    fireEvent.change(descriptionTextarea, { target: { value: 'Test Description' } });

    // Create project
    fireEvent.click(screen.getByText('Create'));

    await waitFor(() => {
      expect(projectService.createProject).toHaveBeenCalled();
    });

    // Form should be cleared and dialog closed
    expect(screen.queryByDisplayValue('Test Project')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('Test Description')).not.toBeInTheDocument();
  });

  it('should handle project creation with Enter key', async () => {
    const mockProject = {
      id: '1',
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

    vi.mocked(projectService.getAllProjects).mockResolvedValue([]);
    vi.mocked(projectService.createProject).mockResolvedValue(mockProject);

    renderWithProviders(<ProjectList />);

    // Open create dialog
    fireEvent.click(screen.getByText('New Project'));

    // Fill in project name
    const nameInput = screen.getByPlaceholderText('Project name');
    fireEvent.change(nameInput, { target: { value: 'Test Project' } });

    // Press Enter
    fireEvent.keyPress(nameInput, { key: 'Enter', code: 'Enter', charCode: 13 });

    await waitFor(() => {
      expect(projectService.createProject).toHaveBeenCalledWith({
        name: 'Test Project',
        description: '',
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
      });
    });
  });
});