import { computed } from 'vue';
import { useFlagDetailStore } from '@/stores/flagDetail';

export function useFlag() {
  const store = useFlagDetailStore();

  const flag = computed(() => store.flag);
  const isLoading = computed(() => store.isLoading);
  const isSaving = computed(() => store.isSaving);
  const error = computed(() => store.error);
  const hasUnsavedChanges = computed(() => store.hasUnsavedChanges);

  const isEnabled = computed(() => flag.value?.enabled ?? false);
  const flagKey = computed(() => flag.value?.key ?? '');
  const flagDescription = computed(() => flag.value?.description ?? '');

  async function loadFlag(id: number) {
    await store.fetchFlag(id);
  }

  async function saveFlag(comment?: string) {
    return store.saveFlag(comment);
  }

  async function toggleEnabled(enabled?: boolean) {
    return store.toggleEnabled(enabled);
  }

  async function updateFlag(updates: Parameters<typeof store.updateFlag>[0]) {
    return store.updateFlag(updates);
  }

  async function deleteFlag() {
    return store.deleteFlag();
  }

  async function duplicateFlag() {
    return store.duplicateFlag();
  }

  function clearFlag() {
    store.clearFlag();
  }

  return {
    flag,
    isLoading,
    isSaving,
    error,
    hasUnsavedChanges,
    isEnabled,
    flagKey,
    flagDescription,
    loadFlag,
    saveFlag,
    toggleEnabled,
    updateFlag,
    deleteFlag,
    duplicateFlag,
    clearFlag,
  };
}
