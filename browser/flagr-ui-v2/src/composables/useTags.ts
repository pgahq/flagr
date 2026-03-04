import { ref, computed } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { api } from '@/services/api';
import type { Tag } from '@/types';

export function useTags() {
  const allTags = ref<Tag[]>([]);
  const isLoading = ref(false);
  const error = ref<Error | null>(null);
  const lastFetchTime = ref(0);
  const CACHE_TTL = 30000; // 30 seconds cache

  async function fetchTags(force = false): Promise<Tag[]> {
    const now = Date.now();
    if (!force && allTags.value.length > 0 && (now - lastFetchTime.value) < CACHE_TTL) {
      return allTags.value;
    }

    isLoading.value = true;
    error.value = null;

    try {
      const response = await api.get<Tag[]>('/tags');
      allTags.value = response.data;
      lastFetchTime.value = now;
      return response.data;
    } catch (err) {
      error.value = err instanceof Error ? err : new Error('Failed to fetch tags');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  const debouncedFetch = useDebounceFn(fetchTags, 300);

  function filterTags(query: string, excludeValues: Set<string> = new Set()): Tag[] {
    const normalizedQuery = query.toLowerCase().trim();
    return allTags.value.filter(tag => {
      const normalizedValue = tag.value.toLowerCase();
      const matchesQuery = !normalizedQuery || normalizedValue.includes(normalizedQuery);
      const notExcluded = !excludeValues.has(normalizedValue);
      return matchesQuery && notExcluded;
    });
  }

  function tagExists(value: string): boolean {
    return allTags.value.some(t => t.value.toLowerCase() === value.toLowerCase());
  }

  function clearCache() {
    lastFetchTime.value = 0;
  }

  return {
    allTags: computed(() => allTags.value),
    isLoading: computed(() => isLoading.value),
    error: computed(() => error.value),
    fetchTags,
    debouncedFetch,
    filterTags,
    tagExists,
    clearCache,
  };
}
