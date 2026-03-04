import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useDebugHistory, type HistoryItem } from '../useDebugHistory';

describe('useDebugHistory', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    // Reset the module state by clearing localStorage before import
    const { clearHistory } = useDebugHistory();
    clearHistory();
  });

  const createMockHistoryItem = (overrides: Partial<HistoryItem> = {}): HistoryItem => ({
    type: 'single',
    request: { entityID: 'test', entityType: 'user', entityContext: {}, enableDebug: true },
    response: { flagID: 1, variantKey: 'control' },
    success: true,
    timestamp: Date.now(),
    flagId: 1,
    flagKey: 'test-flag',
    ...overrides,
  });

  describe('addToHistory', () => {
    it('adds item to history', () => {
      const { history, addToHistory } = useDebugHistory();
      const item = createMockHistoryItem();

      addToHistory(item);

      expect(history.value).toHaveLength(1);
      expect(history.value[0]).toEqual(item);
    });

    it('adds items to the beginning of history', () => {
      const { history, addToHistory } = useDebugHistory();
      const item1 = createMockHistoryItem({ timestamp: 1000 });
      const item2 = createMockHistoryItem({ timestamp: 2000 });

      addToHistory(item1);
      addToHistory(item2);

      expect(history.value[0].timestamp).toBe(2000);
      expect(history.value[1].timestamp).toBe(1000);
    });

    it('limits history to MAX_HISTORY items', () => {
      const { history, addToHistory } = useDebugHistory();

      for (let i = 0; i < 55; i++) {
        addToHistory(createMockHistoryItem({ timestamp: i }));
      }

      expect(history.value.length).toBeLessThanOrEqual(50);
    });

    it('stores failed requests', () => {
      const { history, addToHistory } = useDebugHistory();
      const failedItem = createMockHistoryItem({
        success: false,
        error: 'Evaluation failed',
        response: undefined,
      });

      addToHistory(failedItem);

      expect(history.value[0].success).toBe(false);
      expect(history.value[0].error).toBe('Evaluation failed');
    });

    it('handles batch evaluation type', () => {
      const { history, addToHistory } = useDebugHistory();
      const batchItem = createMockHistoryItem({
        type: 'batch',
        request: {
          entities: [{ entityID: '1', entityType: 'user', entityContext: {} }],
          enableDebug: true,
        },
      });

      addToHistory(batchItem);

      expect(history.value[0].type).toBe('batch');
    });
  });

  describe('clearHistory', () => {
    it('clears all history', () => {
      const { history, addToHistory, clearHistory } = useDebugHistory();

      addToHistory(createMockHistoryItem());
      addToHistory(createMockHistoryItem());
      expect(history.value.length).toBeGreaterThan(0);

      clearHistory();
      expect(history.value).toHaveLength(0);
    });

    it('clears selected request when clearing history', () => {
      const { selectedRequest, addToHistory, loadRequest, clearHistory } = useDebugHistory();
      const item = createMockHistoryItem();

      addToHistory(item);
      loadRequest(item);
      expect(selectedRequest.value).not.toBeNull();

      clearHistory();
      expect(selectedRequest.value).toBeNull();
    });
  });

  describe('loadRequest', () => {
    it('loads a request into selectedRequest', () => {
      const { selectedRequest, loadRequest } = useDebugHistory();
      const item = createMockHistoryItem();

      loadRequest(item);

      expect(selectedRequest.value).toEqual(item);
    });

    it('replaces previously selected request', () => {
      const { selectedRequest, loadRequest } = useDebugHistory();
      const item1 = createMockHistoryItem({ timestamp: 1000 });
      const item2 = createMockHistoryItem({ timestamp: 2000 });

      loadRequest(item1);
      loadRequest(item2);

      expect(selectedRequest.value?.timestamp).toBe(2000);
    });
  });

  describe('clearSelectedRequest', () => {
    it('clears the selected request', () => {
      const { selectedRequest, loadRequest, clearSelectedRequest } = useDebugHistory();
      const item = createMockHistoryItem();

      loadRequest(item);
      expect(selectedRequest.value).not.toBeNull();

      clearSelectedRequest();
      expect(selectedRequest.value).toBeNull();
    });
  });

  describe('localStorage persistence', () => {
    it('persists history to localStorage when changed', () => {
      const { addToHistory } = useDebugHistory();
      const item = createMockHistoryItem();

      addToHistory(item);

      expect(localStorage.setItem).toHaveBeenCalled();
    });
  });
});
