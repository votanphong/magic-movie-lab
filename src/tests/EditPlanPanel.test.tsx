import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { EditPlanPanel } from '../components/editor/EditPlanPanel';
import projectSlice from '../store/projectSlice';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

const createTestStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      project: projectSlice,
    },
    preloadedState: {
      project: {
        projects: [],
        currentProject: {
          id: 'test-project-id',
          name: 'Test Project',
          description: 'This is a test project for video editing and content creation',
          hasTranscript: false,
          hasVocal: false,
          hasVocalTuning: false,
          hasVideoIndexer: false,
          autoExtractTranscript: true,
          defaultTranscriptLanguage: 'auto',
          createdAt: new Date().toISOString(),
        },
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
      {component}
    </Provider>
  );
};

describe('EditPlanPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('should render edit plan panel with project goal', () => {
    renderWithProviders(<EditPlanPanel />);

    expect(screen.getByText('Edit Plan')).toBeInTheDocument();
    expect(screen.getByText('Project Goal')).toBeInTheDocument();
    expect(screen.getByText('This is a test project for video editing and content creation')).toBeInTheDocument();
  });

  it('should display default plan items when no saved plan exists', () => {
    renderWithProviders(<EditPlanPanel />);

    expect(screen.getByText('Opening Scene')).toBeInTheDocument();
    expect(screen.getByText('Main Content')).toBeInTheDocument();
    expect(screen.getByText('Closing')).toBeInTheDocument();
    expect(screen.getByText('Create an engaging opening that captures attention')).toBeInTheDocument();
  });

  it('should show progress overview with correct calculations', () => {
    renderWithProviders(<EditPlanPanel />);

    // Should show 0% progress initially (no items completed)
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('Progress')).toBeInTheDocument();

    // Should show total duration (30 + 120 + 20 = 170 seconds = 2:50)
    expect(screen.getByText('2:50')).toBeInTheDocument();
    expect(screen.getByText('Duration')).toBeInTheDocument();

    // Should show 3 items
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Items')).toBeInTheDocument();
  });

  it('should allow adding new plan items', async () => {
    renderWithProviders(<EditPlanPanel />);

    // Fill in new item form
    const titleInput = screen.getByPlaceholderText('Item title');
    const descriptionTextarea = screen.getByPlaceholderText('Description');
    const typeSelect = screen.getByDisplayValue('Scene');

    fireEvent.change(titleInput, { target: { value: 'New Scene' } });
    fireEvent.change(descriptionTextarea, { target: { value: 'A new scene description' } });
    fireEvent.change(typeSelect, { target: { value: 'transition' } });

    // Add the item
    const addButton = screen.getByText('Add Item');
    fireEvent.click(addButton);

    // Check that the new item appears
    await waitFor(() => {
      expect(screen.getByText('New Scene')).toBeInTheDocument();
      expect(screen.getByText('A new scene description')).toBeInTheDocument();
    });

    // Form should be cleared
    expect(titleInput.value).toBe('');
    expect(descriptionTextarea.value).toBe('');
  });

  it('should not allow adding items without title', () => {
    renderWithProviders(<EditPlanPanel />);

    const addButton = screen.getByText('Add Item');
    expect(addButton).toBeDisabled();

    // Add title
    const titleInput = screen.getByPlaceholderText('Item title');
    fireEvent.change(titleInput, { target: { value: 'Test Item' } });

    expect(addButton).not.toBeDisabled();
  });

  it('should allow toggling item completion', async () => {
    renderWithProviders(<EditPlanPanel />);

    // Find the first item's completion button
    const completionButtons = screen.getAllByRole('button');
    const firstCompletionButton = completionButtons.find(button => 
      button.querySelector('svg') && button.className.includes('text-gray-400')
    );

    expect(firstCompletionButton).toBeInTheDocument();

    // Click to complete the item
    fireEvent.click(firstCompletionButton!);

    // Progress should update
    await waitFor(() => {
      expect(screen.getByText('33%')).toBeInTheDocument(); // 1/3 completed
    });
  });

  it('should allow deleting plan items', async () => {
    renderWithProviders(<EditPlanPanel />);

    // Find delete button for first item
    const deleteButtons = screen.getAllByRole('button');
    const deleteButton = deleteButtons.find(button => 
      button.querySelector('svg') && button.className.includes('text-red-500')
    );

    expect(deleteButton).toBeInTheDocument();

    // Delete the item
    fireEvent.click(deleteButton!);

    // Item should be removed
    await waitFor(() => {
      expect(screen.getByText('2')).toBeInTheDocument(); // Should show 2 items now
    });
  });

  it('should display different type badges correctly', async () => {
    renderWithProviders(<EditPlanPanel />);

    // Add items of different types
    const titleInput = screen.getByPlaceholderText('Item title');
    const typeSelect = screen.getByDisplayValue('Scene');
    const addButton = screen.getByText('Add Item');

    // Add transition
    fireEvent.change(titleInput, { target: { value: 'Transition Item' } });
    fireEvent.change(typeSelect, { target: { value: 'transition' } });
    fireEvent.click(addButton);

    // Add effect
    fireEvent.change(titleInput, { target: { value: 'Effect Item' } });
    fireEvent.change(typeSelect, { target: { value: 'effect' } });
    fireEvent.click(addButton);

    // Add audio
    fireEvent.change(titleInput, { target: { value: 'Audio Item' } });
    fireEvent.change(typeSelect, { target: { value: 'audio' } });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(screen.getByText('Transition Item')).toBeInTheDocument();
      expect(screen.getByText('Effect Item')).toBeInTheDocument();
      expect(screen.getByText('Audio Item')).toBeInTheDocument();
    });

    // Check for type badges
    expect(screen.getByText('Transition')).toBeInTheDocument();
    expect(screen.getByText('Effect')).toBeInTheDocument();
    expect(screen.getByText('Audio')).toBeInTheDocument();
  });

  it('should save plan items to localStorage', async () => {
    renderWithProviders(<EditPlanPanel />);

    // Add a new item
    const titleInput = screen.getByPlaceholderText('Item title');
    fireEvent.change(titleInput, { target: { value: 'Test Item' } });
    fireEvent.click(screen.getByText('Add Item'));

    await waitFor(() => {
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'editPlan_test-project-id',
        expect.stringContaining('Test Item')
      );
    });
  });

  it('should load plan items from localStorage', () => {
    const savedPlan = JSON.stringify([
      {
        id: '1',
        title: 'Saved Item',
        description: 'Saved description',
        type: 'scene',
        completed: false,
        order: 1
      }
    ]);

    localStorageMock.getItem.mockReturnValue(savedPlan);

    renderWithProviders(<EditPlanPanel />);

    expect(screen.getByText('Saved Item')).toBeInTheDocument();
    expect(screen.getByText('Saved description')).toBeInTheDocument();
  });

  it('should handle project without description', () => {
    const storeWithoutDescription = {
      currentProject: {
        id: 'test-project-id',
        name: 'Test Project',
        description: '',
        hasTranscript: false,
        hasVocal: false,
        hasVocalTuning: false,
        hasVideoIndexer: false,
        autoExtractTranscript: true,
        defaultTranscriptLanguage: 'auto',
        createdAt: new Date().toISOString(),
      }
    };

    renderWithProviders(<EditPlanPanel />, storeWithoutDescription);

    expect(screen.getByText('Edit Plan')).toBeInTheDocument();
    expect(screen.queryByText('Project Goal')).not.toBeInTheDocument();
  });

  it('should show completion status in header', async () => {
    renderWithProviders(<EditPlanPanel />);

    // Initially should show 0/3 Complete
    expect(screen.getByText('0/3 Complete')).toBeInTheDocument();

    // Complete one item
    const completionButtons = screen.getAllByRole('button');
    const firstCompletionButton = completionButtons.find(button => 
      button.querySelector('svg') && button.className.includes('text-gray-400')
    );

    fireEvent.click(firstCompletionButton!);

    await waitFor(() => {
      expect(screen.getByText('1/3 Complete')).toBeInTheDocument();
    });
  });

  it('should update progress bar based on completion', async () => {
    renderWithProviders(<EditPlanPanel />);

    // Find progress bar
    const progressBar = document.querySelector('.bg-blue-600');
    expect(progressBar).toBeInTheDocument();
    expect(progressBar).toHaveStyle('width: 0%');

    // Complete one item
    const completionButtons = screen.getAllByRole('button');
    const firstCompletionButton = completionButtons.find(button => 
      button.querySelector('svg') && button.className.includes('text-gray-400')
    );

    fireEvent.click(firstCompletionButton!);

    await waitFor(() => {
      const updatedProgressBar = document.querySelector('.bg-blue-600');
      expect(updatedProgressBar).toHaveStyle('width: 33.333333333333336%');
    });
  });
});