import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useFlagsStore } from '../flags';
import { api } from '@/services/api';
import type { Flag } from '@/types';

vi.mock('@/services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const createMockFlag = (overrides: Partial<Flag> = {}): Flag => ({
  id: 1,
  key: 'test-flag',
  description: 'Test flag description',
  enabled: true,
  tags: [],
  segments: [],
  variants: [],
  dataRecordsEnabled: false,
  entityType: '',
  notes: '',
  createdBy: 'admin',
  updatedBy: 'admin',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  ...overrides,
});

describe('Flags Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  describe('fetchFlags', () => {
    it('fetches flags successfully', async () => {
      const mockFlags = [
        createMockFlag({ id: 1, key: 'feature-a' }),
        createMockFlag({ id: 2, key: 'feature-b' }),
      ];
      vi.mocked(api.get).mockResolvedValue({ data: mockFlags });

      const store = useFlagsStore();
      await store.fetchFlags();

      expect(store.flags).toEqual(mockFlags);
      expect(store.isLoading).toBe(false);
      expect(api.get).toHaveBeenCalledWith('/flags');
    });

    it('handles fetch error', async () => {
      const error = new Error('Network error');
      vi.mocked(api.get).mockRejectedValue(error);

      const store = useFlagsStore();
      await expect(store.fetchFlags()).rejects.toThrow('Network error');

      expect(store.error).toEqual(error);
      expect(store.isLoading).toBe(false);
    });

    it('sets loading state during fetch', async () => {
      vi.mocked(api.get).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ data: [] }), 100))
      );

      const store = useFlagsStore();
      const promise = store.fetchFlags();

      expect(store.isLoading).toBe(true);
      await promise;
      expect(store.isLoading).toBe(false);
    });
  });

  describe('fetchDeletedFlags', () => {
    it('fetches deleted flags', async () => {
      const mockDeletedFlags = [createMockFlag({ id: 10, key: 'deleted-flag' })];
      vi.mocked(api.get).mockResolvedValue({ data: mockDeletedFlags });

      const store = useFlagsStore();
      await store.fetchDeletedFlags();

      expect(store.deletedFlags).toEqual(mockDeletedFlags);
      expect(api.get).toHaveBeenCalledWith('/flags', { params: { deleted: true } });
    });
  });

  describe('filteredFlags', () => {
    it('filters flags by search query', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, key: 'feature-a', description: 'Feature A' }),
        createMockFlag({ id: 2, key: 'feature-b', description: 'Feature B' }),
        createMockFlag({ id: 3, key: 'other', description: 'Something else' }),
      ];

      store.setSearchQuery('feature');
      expect(store.filteredFlags).toHaveLength(2);
      expect(store.filteredFlags.map((f) => f.key)).toEqual(['feature-a', 'feature-b']);
    });

    it('filters by flag ID in search', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 123, key: 'flag-a' }),
        createMockFlag({ id: 456, key: 'flag-b' }),
      ];

      store.setSearchQuery('123');
      expect(store.filteredFlags).toHaveLength(1);
      expect(store.filteredFlags[0].id).toBe(123);
    });

    it('filters by tag in search', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, key: 'flag-a', tags: [{ id: 1, value: 'production' }] }),
        createMockFlag({ id: 2, key: 'flag-b', tags: [{ id: 2, value: 'staging' }] }),
      ];

      store.setSearchQuery('production');
      expect(store.filteredFlags).toHaveLength(1);
      expect(store.filteredFlags[0].key).toBe('flag-a');
    });

    it('supports comma-separated AND search', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, key: 'feature-a', description: 'Beta feature' }),
        createMockFlag({ id: 2, key: 'feature-b', description: 'Alpha feature' }),
        createMockFlag({ id: 3, key: 'other', description: 'Beta test' }),
      ];

      store.setSearchQuery('feature, beta');
      expect(store.filteredFlags).toHaveLength(1);
      expect(store.filteredFlags[0].key).toBe('feature-a');
    });

    it('filters flags by enabled status', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, key: 'a', enabled: true }),
        createMockFlag({ id: 2, key: 'b', enabled: false }),
        createMockFlag({ id: 3, key: 'c', enabled: true }),
      ];

      store.setStatusFilter('enabled');
      expect(store.filteredFlags).toHaveLength(2);

      store.setStatusFilter('disabled');
      expect(store.filteredFlags).toHaveLength(1);
      expect(store.filteredFlags[0].key).toBe('b');

      store.setStatusFilter('all');
      expect(store.filteredFlags).toHaveLength(3);
    });

    it('filters by tag selection', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, key: 'a', tags: [{ id: 1, value: 'v1' }] }),
        createMockFlag({ id: 2, key: 'b', tags: [{ id: 2, value: 'v2' }] }),
        createMockFlag({ id: 3, key: 'c', tags: [] }),
      ];

      store.setTagFilter(['v1']);
      expect(store.filteredFlags).toHaveLength(1);
      expect(store.filteredFlags[0].key).toBe('a');

      store.setTagFilter(['v1', 'v2']);
      expect(store.filteredFlags).toHaveLength(2);
    });
  });

  describe('sortedFlags', () => {
    it('sorts flags by ID descending by default', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1 }),
        createMockFlag({ id: 3 }),
        createMockFlag({ id: 2 }),
      ];

      expect(store.sortedFlags.map((f) => f.id)).toEqual([3, 2, 1]);
    });

    it('toggles sort direction when same field is selected', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1 }),
        createMockFlag({ id: 2 }),
      ];

      store.setSort('id');
      expect(store.sortDirection).toBe('asc');
      expect(store.sortedFlags[0].id).toBe(1);

      store.setSort('id');
      expect(store.sortDirection).toBe('desc');
      expect(store.sortedFlags[0].id).toBe(2);
    });

    it('sorts flags by key', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, key: 'zebra' }),
        createMockFlag({ id: 2, key: 'alpha' }),
        createMockFlag({ id: 3, key: 'beta' }),
      ];

      store.setSort('key');
      expect(store.sortedFlags.map((f) => f.key)).toEqual(['zebra', 'beta', 'alpha']);
    });
  });

  describe('createFlag', () => {
    it('creates a flag and adds to store', async () => {
      const newFlag = createMockFlag({ id: 5, key: 'new-flag', description: 'New Flag' });
      vi.mocked(api.post).mockResolvedValue({ data: newFlag });

      const store = useFlagsStore();
      store.flags = [createMockFlag({ id: 1 })];

      const result = await store.createFlag('New Flag');

      expect(result).toEqual(newFlag);
      expect(store.flags).toHaveLength(2);
      expect(store.flags[0]).toEqual(newFlag);
      expect(api.post).toHaveBeenCalledWith('/flags', { description: 'New Flag' });
    });

    it('creates a flag with template', async () => {
      const newFlag = createMockFlag({ id: 5 });
      vi.mocked(api.post).mockResolvedValue({ data: newFlag });

      const store = useFlagsStore();
      await store.createFlag('New Flag', 'simple');

      expect(api.post).toHaveBeenCalledWith('/flags', {
        description: 'New Flag',
        template: 'simple',
      });
    });
  });

  describe('deleteFlag', () => {
    it('deletes a flag and removes from store', async () => {
      vi.mocked(api.delete).mockResolvedValue({});

      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, key: 'flag-a' }),
        createMockFlag({ id: 2, key: 'flag-b' }),
      ];
      store.selectedFlagIds = new Set([1]);

      await store.deleteFlag(1);

      expect(store.flags).toHaveLength(1);
      expect(store.flags[0].id).toBe(2);
      expect(store.selectedFlagIds.has(1)).toBe(false);
      expect(api.delete).toHaveBeenCalledWith('/flags/1');
    });
  });

  describe('toggleFlagEnabled', () => {
    it('toggles flag enabled status', async () => {
      const updatedFlag = createMockFlag({ id: 1, enabled: true });
      vi.mocked(api.put).mockResolvedValue({ data: updatedFlag });

      const store = useFlagsStore();
      store.flags = [createMockFlag({ id: 1, enabled: false })];

      const result = await store.toggleFlagEnabled(1, true);

      expect(result.enabled).toBe(true);
      expect(store.flags[0].enabled).toBe(true);
      expect(api.put).toHaveBeenCalledWith('/flags/1/enabled', { enabled: true });
    });
  });

  describe('restoreFlag', () => {
    it('restores a deleted flag', async () => {
      const restoredFlag = createMockFlag({ id: 5, key: 'restored' });
      vi.mocked(api.put).mockResolvedValue({ data: restoredFlag });

      const store = useFlagsStore();
      store.deletedFlags = [createMockFlag({ id: 5, key: 'restored' })];

      const result = await store.restoreFlag(5);

      expect(result).toEqual(restoredFlag);
      expect(store.flags).toContainEqual(restoredFlag);
      expect(store.deletedFlags).toHaveLength(0);
    });
  });

  describe('selection', () => {
    it('toggles flag selection', () => {
      const store = useFlagsStore();
      store.flags = [createMockFlag({ id: 1 }), createMockFlag({ id: 2 })];

      store.toggleFlagSelection(1);
      expect(store.selectedFlagIds.has(1)).toBe(true);

      store.toggleFlagSelection(1);
      expect(store.selectedFlagIds.has(1)).toBe(false);
    });

    it('selects all flags', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1 }),
        createMockFlag({ id: 2 }),
        createMockFlag({ id: 3 }),
      ];

      store.selectAll();
      expect(store.selectedFlagIds.size).toBe(3);
      expect(store.isAllSelected).toBe(true);
    });

    it('clears selection', () => {
      const store = useFlagsStore();
      store.selectedFlagIds = new Set([1, 2, 3]);

      store.clearSelection();
      expect(store.selectedFlagIds.size).toBe(0);
    });

    it('toggles select all', () => {
      const store = useFlagsStore();
      store.flags = [createMockFlag({ id: 1 }), createMockFlag({ id: 2 })];

      store.toggleSelectAll();
      expect(store.isAllSelected).toBe(true);

      store.toggleSelectAll();
      expect(store.selectedFlagIds.size).toBe(0);
    });
  });

  describe('keyboard navigation', () => {
    it('moves focus up', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1 }),
        createMockFlag({ id: 2 }),
        createMockFlag({ id: 3 }),
      ];
      store.focusedFlagIndex = 2;

      store.moveFocusUp();
      expect(store.focusedFlagIndex).toBe(1);

      store.moveFocusUp();
      expect(store.focusedFlagIndex).toBe(0);

      store.moveFocusUp();
      expect(store.focusedFlagIndex).toBe(0);
    });

    it('moves focus down', () => {
      const store = useFlagsStore();
      store.flags = [createMockFlag({ id: 1 }), createMockFlag({ id: 2 })];
      store.focusedFlagIndex = 0;

      store.moveFocusDown();
      expect(store.focusedFlagIndex).toBe(1);

      store.moveFocusDown();
      expect(store.focusedFlagIndex).toBe(1);
    });

    it('returns focused flag', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, key: 'first' }),
        createMockFlag({ id: 2, key: 'second' }),
      ];
      // Default sort is by id descending, so sortedFlags is [second, first]
      store.focusedFlagIndex = 1;

      expect(store.focusedFlag?.key).toBe('first');
    });
  });

  describe('stats', () => {
    it('calculates stats correctly', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, enabled: true }),
        createMockFlag({ id: 2, enabled: true }),
        createMockFlag({ id: 3, enabled: false }),
      ];

      expect(store.stats.total).toBe(3);
      expect(store.stats.enabled).toBe(2);
      expect(store.stats.disabled).toBe(1);
      expect(store.stats.filtered).toBe(3);
    });
  });

  describe('allTags', () => {
    it('extracts unique tags from all flags', () => {
      const store = useFlagsStore();
      store.flags = [
        createMockFlag({ id: 1, tags: [{ id: 1, value: 'alpha' }, { id: 2, value: 'beta' }] }),
        createMockFlag({ id: 2, tags: [{ id: 3, value: 'beta' }, { id: 4, value: 'gamma' }] }),
      ];

      expect(store.allTags).toEqual(['alpha', 'beta', 'gamma']);
    });
  });

  describe('clearFilters', () => {
    it('clears all filters', () => {
      const store = useFlagsStore();
      store.searchQuery = 'test';
      store.statusFilter = 'enabled';
      store.tagFilter = ['tag1'];
      store.focusedFlagIndex = 5;

      store.clearFilters();

      expect(store.searchQuery).toBe('');
      expect(store.statusFilter).toBe('all');
      expect(store.tagFilter).toEqual([]);
      expect(store.focusedFlagIndex).toBe(-1);
    });
  });
});
