# UI Test Suite Documentation

## Overview
Comprehensive test suite covering event hub, event handlers, Redux store, UI behaviors, API communication, local storage, workers, and multi-threading.

## Test Structure

### 1. Event Bus Tests (`eventBus.test.ts`)
- Event registration and emission
- Event unregistration
- Multiple listeners handling
- Event data passing

### 2. Redux Store Tests (`redux.test.ts`)
- **editorSlice**: Video state management, imported videos, transcripts
- **projectSlice**: Project state, current project selection
- **mediaSlice**: Media file management
- State immutability verification

### 3. UI Event Handler Tests (`uiEventHandler.test.ts`)
- Video import event handling
- Video selection event handling
- Video deletion event handling
- Event-driven UI updates

### 4. API Communication Tests (`projectService.test.ts`)
- Project CRUD operations
- Video upload/delete operations
- Transcript extraction API calls
- Error handling and retries

### 5. Local Storage Tests (`mediaDB.test.ts`)
- IndexedDB operations (save, get, delete)
- Project-specific media retrieval
- Blob storage and retrieval
- Storage cleanup

### 6. Video File Cache Tests (`videoFileCache.test.ts`)
- In-memory file caching
- File storage and retrieval
- Cache invalidation
- Memory management

### 7. Segment Storage Tests (`segmentStorage.test.ts`)
- Segment blob storage
- Pending extraction tracking
- Batch segment retrieval
- Async operation handling

### 8. Component Tests (`TranscriptViewer.test.tsx`)
- Conditional button rendering based on project settings
- Transcript display
- User interactions
- Redux integration

### 9. Multi-threading Tests (`parallelProcessor.test.ts`)
- Audio extraction in parallel
- Frame extraction batching
- Parallel upload processing
- Worker thread management

### 10. Composition Service Tests (`compositionService.test.ts`)
- Video composition creation
- Version history management
- Undo/redo functionality
- JSON export

### 11. Memory Monitor Tests (`memoryMonitor.test.ts`)
- Memory usage tracking
- Throttling mechanism
- High memory detection
- Performance optimization

### 12. Task Manager Tests (`taskManager.test.ts`)
- Task creation and tracking
- Progress updates
- Task completion/failure
- Task queue management

## Running Tests

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test eventBus.test.ts

# Watch mode
npm test -- --watch
```

## Test Coverage Areas

### ✅ Event Hub
- Event registration/unregistration
- Event emission and propagation
- Multiple listener support

### ✅ Event Handlers
- UI event handling (video import, select, delete)
- Project event handling (load, resources)
- Background processing events

### ✅ Redux Store
- State management (editor, project, media)
- Action dispatching
- State immutability

### ✅ UI Behaviors
- Component rendering
- Conditional UI (auto-extract transcript)
- User interactions

### ✅ API Communication
- REST API calls (GET, POST, DELETE)
- Request/response handling
- Error handling

### ✅ Local Storage
- IndexedDB operations
- Blob storage
- Cache management

### ✅ Workers & Multi-threading
- Parallel processing
- Worker communication
- Batch operations

## Key Testing Patterns

1. **Mocking**: External dependencies (API, FFmpeg, IndexedDB) are mocked
2. **Isolation**: Each test is independent with proper setup/teardown
3. **Minimal**: Tests focus on critical paths only
4. **Fast**: No actual file I/O or network calls

## Continuous Integration

Add to CI/CD pipeline:
```yaml
- name: Run Tests
  run: npm test -- --run
  
- name: Generate Coverage
  run: npm run test:coverage
```

## Future Enhancements

- E2E tests with Playwright
- Visual regression tests
- Performance benchmarks
- Load testing for large files
