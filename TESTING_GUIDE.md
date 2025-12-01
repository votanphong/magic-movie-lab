# Testing Guide

## Prerequisites

**Node.js Version Required**: v20.0.0 or higher

Current system has Node v18.4.0 which is incompatible with Vitest 4.x.

## Option 1: Upgrade Node.js (Recommended)

```bash
# Using nvm
nvm install 20
nvm use 20

# Or using Homebrew
brew install node@20
```

## Option 2: Use Compatible Vitest Version

```bash
npm install -D vitest@1.6.0 @vitest/ui@1.6.0
```

## Running Tests

Once Node.js is upgraded:

```bash
# Run all tests
npm test

# Run with UI
npm run test:ui

# Run with coverage
npm run test:coverage

# Watch mode
npm test -- --watch
```

## Test Files Created

1. **setup.ts** - Global test configuration and mocks
2. **eventBus.test.ts** - Event hub functionality
3. **redux.test.ts** - Redux store state management
4. **uiEventHandler.test.ts** - UI event handling
5. **projectService.test.ts** - API communication
6. **mediaDB.test.ts** - IndexedDB local storage
7. **videoFileCache.test.ts** - In-memory file caching
8. **segmentStorage.test.ts** - Segment storage management
9. **TranscriptViewer.test.tsx** - React component testing
10. **parallelProcessor.test.ts** - Multi-threading/workers
11. **compositionService.test.ts** - Video composition
12. **memoryMonitor.test.ts** - Memory management
13. **taskManager.test.ts** - Task queue management

## Test Coverage

The test suite covers:
- ✅ Event Bus (pub/sub pattern)
- ✅ Event Handlers (UI & Project)
- ✅ Redux Store (state management)
- ✅ UI Components (React)
- ✅ API Communication (REST)
- ✅ Local Storage (IndexedDB)
- ✅ File Caching (in-memory)
- ✅ Workers (multi-threading)
- ✅ Memory Management
- ✅ Task Management

## Manual Testing Alternative

If unable to upgrade Node.js, you can manually verify functionality:

1. **Event Bus**: Check browser console for event logs
2. **Redux**: Use Redux DevTools extension
3. **API**: Monitor Network tab in DevTools
4. **Storage**: Check Application > IndexedDB in DevTools
5. **Memory**: Use Performance tab in DevTools

## CI/CD Integration

Add to GitHub Actions:

```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test -- --run
      - run: npm run test:coverage
```

## Troubleshooting

**Issue**: `SyntaxError: The requested module 'node:module' does not provide an export`
**Solution**: Upgrade to Node.js v20+

**Issue**: Tests timeout
**Solution**: Increase timeout in vitest.config.ts:
```ts
test: {
  testTimeout: 10000
}
```

**Issue**: Mock not working
**Solution**: Ensure vi.mock() is called before imports
