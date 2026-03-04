import { computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useFlagsStore } from '@/stores/flags';

export function useFlags() {
  const store = useFlagsStore();
  const router = useRouter();

  const flags = computed(() => store.sortedFlags);
  const allFlags = computed(() => store.flags);
  const isLoading = computed(() => store.isLoading);
  const error = computed(() => store.error);
  const stats = computed(() => store.stats);
  const allTags = computed(() => store.allTags);
  const selectedCount = computed(() => store.selectedFlagIds.size);
  const focusedFlag = computed(() => store.focusedFlag);

  async function fetchFlags() {
    await store.fetchFlags();
  }

  async function createFlag(description: string, template?: string) {
    const flag = await store.createFlag(description, template);
    router.push({ name: 'flag', params: { flagId: flag.id } });
    return flag;
  }

  async function deleteFlag(id: number) {
    return store.deleteFlag(id);
  }

  async function toggleFlagEnabled(id: number, enabled: boolean) {
    return store.toggleFlagEnabled(id, enabled);
  }

  async function restoreFlag(id: number) {
    return store.restoreFlag(id);
  }

  async function bulkToggleEnabled(enabled: boolean) {
    const ids = Array.from(store.selectedFlagIds);
    await store.bulkToggleEnabled(ids, enabled);
    store.clearSelection();
  }

  function setSearchQuery(query: string) {
    store.setSearchQuery(query);
  }

  function setStatusFilter(status: 'all' | 'enabled' | 'disabled') {
    store.setStatusFilter(status);
  }

  function setTagFilter(tags: string[]) {
    store.setTagFilter(tags);
  }

  function clearFilters() {
    store.clearFilters();
  }

  function navigateToFlag(flagId: number) {
    router.push({ name: 'flag', params: { flagId } });
  }

  function navigateToFocusedFlag() {
    const flag = store.focusedFlag;
    if (flag) {
      navigateToFlag(flag.id);
    }
  }

  onMounted(() => {
    if (store.flags.length === 0) {
      fetchFlags();
    }
  });

  return {
    flags,
    allFlags,
    isLoading,
    error,
    stats,
    allTags,
    selectedCount,
    focusedFlag,
    fetchFlags,
    createFlag,
    deleteFlag,
    toggleFlagEnabled,
    restoreFlag,
    bulkToggleEnabled,
    setSearchQuery,
    setStatusFilter,
    setTagFilter,
    clearFilters,
    navigateToFlag,
    navigateToFocusedFlag,
  };
}

export function useKeyboardNavigation(
  createCallback: () => void,
  isInputFocused: () => boolean
) {
  const store = useFlagsStore();
  const router = useRouter();

  function handleKeydown(event: KeyboardEvent) {
    if (isInputFocused()) return;
    
    // Don't interfere with modifier key combinations (e.g., Cmd+K for command palette)
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    switch (event.key) {
      case 'j':
        event.preventDefault();
        store.moveFocusDown();
        break;
      case 'k':
        event.preventDefault();
        store.moveFocusUp();
        break;
      case 'Enter':
        event.preventDefault();
        if (store.focusedFlag) {
          router.push({ name: 'flag', params: { flagId: store.focusedFlag.id } });
        }
        break;
      case 'n':
        event.preventDefault();
        createCallback();
        break;
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeydown);
  });

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown);
  });

  return {
    moveFocusUp: () => store.moveFocusUp(),
    moveFocusDown: () => store.moveFocusDown(),
    setFocusedIndex: (index: number) => store.setFocusedIndex(index),
  };
}
