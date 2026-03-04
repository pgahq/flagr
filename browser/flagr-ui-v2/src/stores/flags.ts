import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Flag } from '@/types';
import { api } from '@/services/api';

export type FlagStatusFilter = 'all' | 'enabled' | 'disabled';
export type SortField = 'id' | 'key' | 'updatedBy' | 'updatedAt';
export type SortDirection = 'asc' | 'desc';

export const useFlagsStore = defineStore('flags', () => {
  const flags = ref<Flag[]>([]);
  const deletedFlags = ref<Flag[]>([]);
  const isLoading = ref(false);
  const isLoadingDeleted = ref(false);
  const error = ref<Error | null>(null);

  // Filters
  const searchQuery = ref('');
  const statusFilter = ref<FlagStatusFilter>('all');
  const tagFilter = ref<string[]>([]);

  // Sorting
  const sortField = ref<SortField>('id');
  const sortDirection = ref<SortDirection>('desc');

  // Selection
  const selectedFlagIds = ref<Set<number>>(new Set());

  // Focused row for keyboard navigation
  const focusedFlagIndex = ref<number>(-1);

  const filteredFlags = computed(() => {
    let result = flags.value;

    // Search filter - supports comma-separated terms (AND logic)
    if (searchQuery.value) {
      const terms = searchQuery.value.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);
      result = result.filter((flag) => {
        return terms.every((term) =>
          flag.id.toString().includes(term) ||
          flag.key.toLowerCase().includes(term) ||
          flag.description.toLowerCase().includes(term) ||
          flag.tags.some((tag) => tag.value.toLowerCase().includes(term))
        );
      });
    }

    // Status filter
    if (statusFilter.value !== 'all') {
      const enabled = statusFilter.value === 'enabled';
      result = result.filter((flag) => flag.enabled === enabled);
    }

    // Tag filter (OR logic - matches any selected tag)
    if (tagFilter.value.length > 0) {
      result = result.filter((flag) =>
        tagFilter.value.some((filterTag) =>
          flag.tags.some((tag) => tag.value === filterTag)
        )
      );
    }

    return result;
  });

  const sortedFlags = computed(() => {
    const sorted = [...filteredFlags.value];
    sorted.sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;

      switch (sortField.value) {
        case 'id':
          aVal = a.id;
          bVal = b.id;
          break;
        case 'key':
          aVal = a.key.toLowerCase();
          bVal = b.key.toLowerCase();
          break;
        case 'updatedBy':
          aVal = (a.updatedBy || '').toLowerCase();
          bVal = (b.updatedBy || '').toLowerCase();
          break;
        case 'updatedAt':
          aVal = a.updatedAt || '';
          bVal = b.updatedAt || '';
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return sortDirection.value === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection.value === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  });

  const allTags = computed(() => {
    const tagSet = new Set<string>();
    flags.value.forEach((flag) => {
      flag.tags.forEach((tag) => tagSet.add(tag.value));
    });
    return Array.from(tagSet).sort();
  });

  const stats = computed(() => ({
    total: flags.value.length,
    enabled: flags.value.filter((f) => f.enabled).length,
    disabled: flags.value.filter((f) => !f.enabled).length,
    filtered: filteredFlags.value.length,
  }));

  const selectedFlags = computed(() => {
    return sortedFlags.value.filter((f) => selectedFlagIds.value.has(f.id));
  });

  const isAllSelected = computed(() => {
    return sortedFlags.value.length > 0 && sortedFlags.value.every((f) => selectedFlagIds.value.has(f.id));
  });

  const isSomeSelected = computed(() => {
    return selectedFlagIds.value.size > 0 && !isAllSelected.value;
  });

  const focusedFlag = computed(() => {
    if (focusedFlagIndex.value >= 0 && focusedFlagIndex.value < sortedFlags.value.length) {
      return sortedFlags.value[focusedFlagIndex.value];
    }
    return null;
  });

  async function fetchFlags() {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.get<Flag[]>('/flags');
      flags.value = response.data;
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to fetch flags');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  async function fetchDeletedFlags() {
    isLoadingDeleted.value = true;
    try {
      const response = await api.get<Flag[]>('/flags', { params: { deleted: true } });
      deletedFlags.value = response.data;
    } catch (e) {
      throw e instanceof Error ? e : new Error('Failed to fetch deleted flags');
    } finally {
      isLoadingDeleted.value = false;
    }
  }

  async function createFlag(description: string, template?: string): Promise<Flag> {
    const payload: { description: string; template?: string } = { description };
    if (template) {
      payload.template = template;
    }
    const response = await api.post<Flag>('/flags', payload);
    flags.value.unshift(response.data);
    return response.data;
  }

  async function deleteFlag(id: number): Promise<void> {
    await api.delete(`/flags/${id}`);
    flags.value = flags.value.filter((f) => f.id !== id);
    selectedFlagIds.value.delete(id);
  }

  async function toggleFlagEnabled(id: number, enabled: boolean): Promise<Flag> {
    const response = await api.put<Flag>(`/flags/${id}/enabled`, { enabled });
    const index = flags.value.findIndex((f) => f.id === id);
    if (index !== -1) {
      flags.value[index] = response.data;
    }
    return response.data;
  }

  async function restoreFlag(id: number): Promise<Flag> {
    const response = await api.put<Flag>(`/flags/${id}/restore`);
    const restoredFlag = response.data;
    
    // Add to active flags
    flags.value.unshift(restoredFlag);
    
    // Remove from deleted flags
    deletedFlags.value = deletedFlags.value.filter((f) => f.id !== id);
    
    return restoredFlag;
  }

  async function bulkToggleEnabled(flagIds: number[], enabled: boolean): Promise<void> {
    const promises = flagIds.map((id) => toggleFlagEnabled(id, enabled));
    await Promise.all(promises);
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query;
    focusedFlagIndex.value = -1;
  }

  function setStatusFilter(status: FlagStatusFilter) {
    statusFilter.value = status;
    focusedFlagIndex.value = -1;
  }

  function setTagFilter(tags: string[]) {
    tagFilter.value = tags;
    focusedFlagIndex.value = -1;
  }

  function setSort(field: SortField) {
    if (sortField.value === field) {
      sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
    } else {
      sortField.value = field;
      sortDirection.value = 'desc';
    }
  }

  function toggleFlagSelection(id: number) {
    if (selectedFlagIds.value.has(id)) {
      selectedFlagIds.value.delete(id);
    } else {
      selectedFlagIds.value.add(id);
    }
    // Trigger reactivity
    selectedFlagIds.value = new Set(selectedFlagIds.value);
  }

  function clearSelection() {
    selectedFlagIds.value = new Set();
  }

  function selectAll() {
    selectedFlagIds.value = new Set(sortedFlags.value.map((f) => f.id));
  }

  function toggleSelectAll() {
    if (isAllSelected.value) {
      clearSelection();
    } else {
      selectAll();
    }
  }

  function moveFocusUp() {
    if (focusedFlagIndex.value > 0) {
      focusedFlagIndex.value--;
    } else if (focusedFlagIndex.value === -1 && sortedFlags.value.length > 0) {
      focusedFlagIndex.value = sortedFlags.value.length - 1;
    }
  }

  function moveFocusDown() {
    if (focusedFlagIndex.value < sortedFlags.value.length - 1) {
      focusedFlagIndex.value++;
    }
  }

  function setFocusedIndex(index: number) {
    focusedFlagIndex.value = index;
  }

  function clearFilters() {
    searchQuery.value = '';
    statusFilter.value = 'all';
    tagFilter.value = [];
    focusedFlagIndex.value = -1;
  }

  return {
    // State
    flags,
    deletedFlags,
    isLoading,
    isLoadingDeleted,
    error,
    searchQuery,
    statusFilter,
    tagFilter,
    sortField,
    sortDirection,
    selectedFlagIds,
    focusedFlagIndex,
    
    // Computed
    filteredFlags,
    sortedFlags,
    allTags,
    stats,
    selectedFlags,
    isAllSelected,
    isSomeSelected,
    focusedFlag,
    
    // Actions
    fetchFlags,
    fetchDeletedFlags,
    createFlag,
    deleteFlag,
    toggleFlagEnabled,
    restoreFlag,
    bulkToggleEnabled,
    setSearchQuery,
    setStatusFilter,
    setTagFilter,
    setSort,
    toggleFlagSelection,
    clearSelection,
    selectAll,
    toggleSelectAll,
    moveFocusUp,
    moveFocusDown,
    setFocusedIndex,
    clearFilters,
  };
});
