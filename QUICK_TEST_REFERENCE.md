# Quick Test Reference

## 🚀 Commands

```bash
npm test                    # Run all tests
npm run test:ui            # Run with UI dashboard
npm run test:coverage      # Generate coverage report
npm test eventBus          # Run specific test
npm test -- --watch        # Watch mode
```

## 📁 Test Files

| File | Purpose | Tests |
|------|---------|-------|
| `eventBus.test.ts` | Event hub | 3 |
| `redux.test.ts` | State management | 3 |
| `uiEventHandler.test.ts` | UI events | 3 |
| `projectService.test.ts` | API calls | 4 |
| `mediaDB.test.ts` | IndexedDB | 3 |
| `videoFileCache.test.ts` | File cache | 3 |
| `segmentStorage.test.ts` | Segments | 4 |
| `TranscriptViewer.test.tsx` | Component | 3 |
| `parallelProcessor.test.ts` | Workers | 3 |
| `compositionService.test.ts` | Composition | 3 |
| `memoryMonitor.test.ts` | Memory | 3 |
| `taskManager.test.ts` | Tasks | 5 |
| `integration.test.ts` | E2E flows | 3 |

## 🎯 What's Tested

✅ Event Bus (pub/sub)
✅ Redux Store (state)
✅ Event Handlers (UI/Project)
✅ API Communication (REST)
✅ Local Storage (IndexedDB)
✅ File Caching (memory)
✅ Segment Storage (async)
✅ React Components (UI)
✅ Multi-threading (workers)
✅ Video Composition (versioning)
✅ Memory Management (throttling)
✅ Task Management (queue)
✅ Integration Flows (E2E)

## 🔧 Quick Fixes

**Node version error?**
```bash
nvm install 20 && nvm use 20
```

**Tests not found?**
```bash
npm install
```

**Mock not working?**
```typescript
vi.mock('./module', () => ({ ... }))
// Must be before imports
```

## 📊 Coverage Goals

- Statements: >80%
- Branches: >75%
- Functions: >80%
- Lines: >80%

## 🎓 Test Patterns

**Event Test**
```typescript
const handler = vi.fn();
eventBus.on('event', handler);
eventBus.emit('event', data);
expect(handler).toHaveBeenCalled();
```

**Redux Test**
```typescript
store.dispatch(action(payload));
expect(store.getState().slice).toEqual(expected);
```

**Component Test**
```typescript
render(<Component />);
expect(screen.getByText('text')).toBeInTheDocument();
```

**API Test**
```typescript
vi.mocked(api.post).mockResolvedValue({ data });
await service.method();
expect(api.post).toHaveBeenCalled();
```

## ⚡ Pro Tips

1. Run tests before commit
2. Use `--watch` during development
3. Check coverage regularly
4. Mock external dependencies
5. Keep tests fast (<100ms each)
6. Test behavior, not implementation
7. Use descriptive test names
8. One assertion per test (when possible)

## 🐛 Debugging

```typescript
// Add console.log in test
it('test', () => {
  console.log(store.getState());
  expect(...).toBe(...);
});

// Use .only to run single test
it.only('focused test', () => { ... });

// Skip test temporarily
it.skip('skipped test', () => { ... });
```

## 📈 CI/CD

```yaml
- run: npm ci
- run: npm test -- --run
- run: npm run test:coverage
```

## 🎯 Next Steps

1. ✅ Tests created
2. ⏳ Upgrade Node.js to v20+
3. ⏳ Run test suite
4. ⏳ Review coverage
5. ⏳ Add to CI/CD
6. ⏳ Add E2E tests
