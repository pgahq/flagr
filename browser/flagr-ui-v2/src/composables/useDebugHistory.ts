import { ref, watch } from 'vue';

export interface HistoryItem {
  type: 'single' | 'batch';
  request: unknown;
  response?: unknown;
  error?: string;
  success: boolean;
  timestamp: number;
  flagId?: number;
  flagKey?: string;
}

const STORAGE_KEY = 'flagr-debug-history';
const MAX_HISTORY = 50;

const history = ref<HistoryItem[]>([]);
const selectedRequest = ref<HistoryItem | null>(null);

const stored = localStorage.getItem(STORAGE_KEY);
if (stored) {
  try {
    history.value = JSON.parse(stored);
  } catch {
    history.value = [];
  }
}

watch(
  history,
  (val) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
  },
  { deep: true }
);

export function useDebugHistory() {
  function addToHistory(item: HistoryItem) {
    history.value.unshift(item);
    if (history.value.length > MAX_HISTORY) {
      history.value = history.value.slice(0, MAX_HISTORY);
    }
  }

  function clearHistory() {
    history.value = [];
    selectedRequest.value = null;
  }

  function loadRequest(item: HistoryItem) {
    selectedRequest.value = item;
  }

  function clearSelectedRequest() {
    selectedRequest.value = null;
  }

  return {
    history,
    selectedRequest,
    addToHistory,
    clearHistory,
    loadRequest,
    clearSelectedRequest,
  };
}
