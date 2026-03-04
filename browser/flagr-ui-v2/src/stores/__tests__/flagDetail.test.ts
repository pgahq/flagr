import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useFlagDetailStore } from '../flagDetail';
import { api } from '@/services/api';
import type { Flag, Variant, Segment, Constraint, Distribution, Tag } from '@/types';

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

const createMockVariant = (overrides: Partial<Variant> = {}): Variant => ({
  id: 1,
  key: 'control',
  attachment: {},
  ...overrides,
});

const createMockSegment = (overrides: Partial<Segment> = {}): Segment => ({
  id: 1,
  description: 'Test segment',
  constraints: [],
  distributions: [],
  rank: 0,
  rolloutPercent: 100,
  ...overrides,
});

describe('Flag Detail Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  describe('fetchFlag', () => {
    it('fetches flag details successfully', async () => {
      const mockFlag = createMockFlag({
        id: 1,
        key: 'feature-flag',
        variants: [createMockVariant()],
        segments: [createMockSegment()],
        tags: [{ id: 1, value: 'test-tag' }],
      });
      vi.mocked(api.get).mockResolvedValue({ data: mockFlag });

      const store = useFlagDetailStore();
      await store.fetchFlag(1);

      expect(store.flag).toEqual(mockFlag);
      expect(store.originalFlag).toEqual(mockFlag);
      expect(store.isLoading).toBe(false);
      expect(api.get).toHaveBeenCalledWith('/flags/1');
    });

    it('handles fetch error', async () => {
      vi.mocked(api.get).mockRejectedValue(new Error('Not found'));

      const store = useFlagDetailStore();
      await store.fetchFlag(999);

      expect(store.error).toBeTruthy();
      expect(store.isLoading).toBe(false);
    });

    it('sets loading state during fetch', async () => {
      vi.mocked(api.get).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ data: createMockFlag() }), 100))
      );

      const store = useFlagDetailStore();
      const promise = store.fetchFlag(1);

      expect(store.isLoading).toBe(true);
      await promise;
      expect(store.isLoading).toBe(false);
    });
  });

  describe('hasUnsavedChanges', () => {
    it('detects no changes when flag matches original', () => {
      const store = useFlagDetailStore();
      const flag = createMockFlag();
      store.flag = { ...flag };
      store.originalFlag = { ...flag };

      expect(store.hasUnsavedChanges).toBe(false);
    });

    it('detects changes when flag differs from original', () => {
      const store = useFlagDetailStore();
      store.flag = createMockFlag({ key: 'modified-key' });
      store.originalFlag = createMockFlag({ key: 'original-key' });

      expect(store.hasUnsavedChanges).toBe(true);
    });

    it('detects changes in nested properties', () => {
      const store = useFlagDetailStore();
      store.flag = createMockFlag({ notes: 'new notes' });
      store.originalFlag = createMockFlag({ notes: '' });

      expect(store.hasUnsavedChanges).toBe(true);
    });

    it('returns false when no flag is loaded', () => {
      const store = useFlagDetailStore();
      expect(store.hasUnsavedChanges).toBe(false);
    });
  });

  describe('updateFlag', () => {
    it('updates flag successfully', async () => {
      const updatedFlag = createMockFlag({ description: 'Updated description' });
      vi.mocked(api.put).mockResolvedValue({ data: updatedFlag });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.updateFlag({ description: 'Updated description' });

      expect(result.description).toBe('Updated description');
      expect(store.flag).toEqual(updatedFlag);
      expect(api.put).toHaveBeenCalledWith('/flags/1', { description: 'Updated description' });
    });

    it('throws error when no flag is loaded', async () => {
      const store = useFlagDetailStore();
      await expect(store.updateFlag({})).rejects.toThrow('No flag loaded');
    });
  });

  describe('saveFlag', () => {
    it('saves flag with current values', async () => {
      const savedFlag = createMockFlag({
        description: 'New desc',
        key: 'new-key',
        notes: 'Some notes',
      });
      vi.mocked(api.put).mockResolvedValue({ data: savedFlag });

      const store = useFlagDetailStore();
      store.flag = createMockFlag({
        description: 'New desc',
        key: 'new-key',
        notes: 'Some notes',
      });

      await store.saveFlag();

      expect(api.put).toHaveBeenCalledWith('/flags/1', {
        description: 'New desc',
        key: 'new-key',
        notes: 'Some notes',
        dataRecordsEnabled: false,
        entityType: '',
      });
    });
  });

  describe('toggleEnabled', () => {
    it('toggles flag enabled status', async () => {
      const disabledFlag = createMockFlag({ enabled: false });
      vi.mocked(api.put).mockResolvedValue({ data: disabledFlag });

      const store = useFlagDetailStore();
      store.flag = createMockFlag({ enabled: true });

      await store.toggleEnabled(false);

      expect(store.flag?.enabled).toBe(false);
      expect(api.put).toHaveBeenCalledWith('/flags/1/enabled', { enabled: false });
    });

    it('toggles to opposite value when no argument provided', async () => {
      const enabledFlag = createMockFlag({ enabled: true });
      vi.mocked(api.put).mockResolvedValue({ data: enabledFlag });

      const store = useFlagDetailStore();
      store.flag = createMockFlag({ enabled: false });

      await store.toggleEnabled();

      expect(api.put).toHaveBeenCalledWith('/flags/1/enabled', { enabled: true });
    });
  });

  describe('deleteFlag', () => {
    it('deletes flag and clears store state', async () => {
      vi.mocked(api.delete).mockResolvedValue({});

      const store = useFlagDetailStore();
      store.flag = createMockFlag();
      store.originalFlag = createMockFlag();

      await store.deleteFlag();

      expect(store.flag).toBeNull();
      expect(store.originalFlag).toBeNull();
      expect(api.delete).toHaveBeenCalledWith('/flags/1');
    });
  });

  describe('duplicateFlag', () => {
    it('duplicates flag with variants', async () => {
      const newFlag = createMockFlag({ id: 2, description: 'Test flag description (copy)' });
      vi.mocked(api.post).mockResolvedValueOnce({ data: newFlag });
      vi.mocked(api.post).mockResolvedValueOnce({ data: createMockVariant({ id: 10 }) });

      const store = useFlagDetailStore();
      store.flag = createMockFlag({
        variants: [createMockVariant({ key: 'variant-a' })],
      });

      const result = await store.duplicateFlag();

      expect(result.id).toBe(2);
      expect(api.post).toHaveBeenCalledWith('/flags', {
        description: 'Test flag description (copy)',
      });
      expect(api.post).toHaveBeenCalledWith('/flags/2/variants', {
        key: 'variant-a',
        attachment: {},
      });
    });
  });

  describe('Variant Operations', () => {
    beforeEach(() => {
      vi.mocked(api.get).mockResolvedValue({ data: createMockFlag() });
    });

    it('creates a variant', async () => {
      const newVariant = createMockVariant({ id: 5, key: 'new-variant' });
      vi.mocked(api.post).mockResolvedValue({ data: newVariant });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.createVariant({ key: 'new-variant' });

      expect(result).toEqual(newVariant);
      expect(api.post).toHaveBeenCalledWith('/flags/1/variants', { key: 'new-variant' });
    });

    it('updates a variant', async () => {
      const updatedVariant = createMockVariant({ key: 'updated-key' });
      vi.mocked(api.put).mockResolvedValue({ data: updatedVariant });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.updateVariant(1, { key: 'updated-key' });

      expect(result).toEqual(updatedVariant);
      expect(api.put).toHaveBeenCalledWith('/flags/1/variants/1', { key: 'updated-key' });
    });

    it('deletes a variant', async () => {
      vi.mocked(api.delete).mockResolvedValue({});

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      await store.deleteVariant(1);

      expect(api.delete).toHaveBeenCalledWith('/flags/1/variants/1');
    });
  });

  describe('Segment Operations', () => {
    beforeEach(() => {
      vi.mocked(api.get).mockResolvedValue({ data: createMockFlag() });
    });

    it('creates a segment', async () => {
      const newSegment = createMockSegment({ id: 10, description: 'New segment' });
      vi.mocked(api.post).mockResolvedValue({ data: newSegment });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.createSegment({
        description: 'New segment',
        rolloutPercent: 50,
      });

      expect(result).toEqual(newSegment);
      expect(api.post).toHaveBeenCalledWith('/flags/1/segments', {
        description: 'New segment',
        rolloutPercent: 50,
      });
    });

    it('updates a segment', async () => {
      const updatedSegment = createMockSegment({ rolloutPercent: 75 });
      vi.mocked(api.put).mockResolvedValue({ data: updatedSegment });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.updateSegment(1, { rolloutPercent: 75 });

      expect(result).toEqual(updatedSegment);
      expect(api.put).toHaveBeenCalledWith('/flags/1/segments/1', { rolloutPercent: 75 });
    });

    it('deletes a segment', async () => {
      vi.mocked(api.delete).mockResolvedValue({});

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      await store.deleteSegment(1);

      expect(api.delete).toHaveBeenCalledWith('/flags/1/segments/1');
    });

    it('reorders segments', async () => {
      vi.mocked(api.put).mockResolvedValue({});

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      await store.reorderSegments([3, 1, 2]);

      expect(api.put).toHaveBeenCalledWith('/flags/1/segments/reorder', {
        segmentIds: [3, 1, 2],
      });
    });
  });

  describe('Constraint Operations', () => {
    beforeEach(() => {
      vi.mocked(api.get).mockResolvedValue({ data: createMockFlag() });
    });

    it('creates a constraint', async () => {
      const newConstraint: Constraint = {
        id: 5,
        property: 'user_type',
        operator: 'EQ',
        value: 'premium',
      };
      vi.mocked(api.post).mockResolvedValue({ data: newConstraint });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.createConstraint(1, {
        property: 'user_type',
        operator: 'EQ',
        value: 'premium',
      });

      expect(result).toEqual(newConstraint);
      expect(api.post).toHaveBeenCalledWith('/flags/1/segments/1/constraints', {
        property: 'user_type',
        operator: 'EQ',
        value: 'premium',
      });
    });

    it('updates a constraint', async () => {
      const updatedConstraint: Constraint = {
        id: 1,
        property: 'user_type',
        operator: 'NEQ',
        value: 'basic',
      };
      vi.mocked(api.put).mockResolvedValue({ data: updatedConstraint });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.updateConstraint(1, 1, { operator: 'NEQ' });

      expect(result).toEqual(updatedConstraint);
      expect(api.put).toHaveBeenCalledWith('/flags/1/segments/1/constraints/1', { operator: 'NEQ' });
    });

    it('deletes a constraint', async () => {
      vi.mocked(api.delete).mockResolvedValue({});

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      await store.deleteConstraint(1, 5);

      expect(api.delete).toHaveBeenCalledWith('/flags/1/segments/1/constraints/5');
    });
  });

  describe('Distribution Operations', () => {
    it('updates distributions', async () => {
      const distributions: Distribution[] = [
        { id: 1, variantID: 1, variantKey: 'a', percent: 50, bitmap: '' },
        { id: 2, variantID: 2, variantKey: 'b', percent: 50, bitmap: '' },
      ];
      vi.mocked(api.put).mockResolvedValue({ data: distributions });
      vi.mocked(api.get).mockResolvedValue({ data: createMockFlag() });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.updateDistributions(1, {
        distributions: [
          { variantID: 1, percent: 50 },
          { variantID: 2, percent: 50 },
        ],
      });

      expect(result).toEqual(distributions);
      expect(api.put).toHaveBeenCalledWith('/flags/1/segments/1/distributions', {
        distributions: [
          { variantID: 1, percent: 50 },
          { variantID: 2, percent: 50 },
        ],
      });
    });
  });

  describe('Tag Operations', () => {
    beforeEach(() => {
      vi.mocked(api.get).mockResolvedValue({ data: createMockFlag() });
    });

    it('adds a tag', async () => {
      const newTag: Tag = { id: 5, value: 'new-tag' };
      vi.mocked(api.post).mockResolvedValue({ data: newTag });

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      const result = await store.addTag('new-tag');

      expect(result).toEqual(newTag);
      expect(api.post).toHaveBeenCalledWith('/flags/1/tags', { value: 'new-tag' });
    });

    it('removes a tag', async () => {
      vi.mocked(api.delete).mockResolvedValue({});

      const store = useFlagDetailStore();
      store.flag = createMockFlag();

      await store.removeTag(5);

      expect(api.delete).toHaveBeenCalledWith('/flags/1/tags/5');
    });

    it('fetches all tags', async () => {
      const tags: Tag[] = [
        { id: 1, value: 'tag-a' },
        { id: 2, value: 'tag-b' },
      ];
      vi.mocked(api.get).mockResolvedValue({ data: tags });

      const store = useFlagDetailStore();
      const result = await store.fetchAllTags();

      expect(result).toEqual(tags);
      expect(store.allTags).toEqual(tags);
      expect(api.get).toHaveBeenCalledWith('/tags');
    });
  });

  describe('Entity Types', () => {
    it('fetches entity types', async () => {
      const entityTypes = ['user', 'organization', 'device'];
      vi.mocked(api.get).mockResolvedValue({ data: entityTypes });

      const store = useFlagDetailStore();
      await store.fetchEntityTypes();

      expect(store.entityTypes).toEqual([
        { label: 'None', value: '' },
        { label: 'User', value: 'user' },
        { label: 'Organization', value: 'organization' },
        { label: 'Device', value: 'device' },
      ]);
    });

    it('keeps default entity types on fetch error', async () => {
      vi.mocked(api.get).mockRejectedValue(new Error('Failed'));

      const store = useFlagDetailStore();
      const originalTypes = [...store.entityTypes];

      await store.fetchEntityTypes();

      expect(store.entityTypes).toEqual(originalTypes);
    });
  });

  describe('computed properties', () => {
    it('returns variants from flag', () => {
      const store = useFlagDetailStore();
      const variants = [createMockVariant({ id: 1 }), createMockVariant({ id: 2 })];
      store.flag = createMockFlag({ variants });

      expect(store.variants).toEqual(variants);
    });

    it('returns empty array when no flag', () => {
      const store = useFlagDetailStore();
      expect(store.variants).toEqual([]);
    });

    it('returns segments from flag', () => {
      const store = useFlagDetailStore();
      const segments = [createMockSegment({ id: 1 }), createMockSegment({ id: 2 })];
      store.flag = createMockFlag({ segments });

      expect(store.segments).toEqual(segments);
    });

    it('returns tags from flag', () => {
      const store = useFlagDetailStore();
      const tags: Tag[] = [{ id: 1, value: 'tag-a' }];
      store.flag = createMockFlag({ tags });

      expect(store.tags).toEqual(tags);
    });
  });

  describe('clearFlag', () => {
    it('clears all flag state', () => {
      const store = useFlagDetailStore();
      store.flag = createMockFlag();
      store.originalFlag = createMockFlag();
      store.error = new Error('Test');
      store.activeTab = 'targeting';

      store.clearFlag();

      expect(store.flag).toBeNull();
      expect(store.originalFlag).toBeNull();
      expect(store.error).toBeNull();
      expect(store.activeTab).toBe('overview');
    });
  });

  describe('setActiveTab', () => {
    it('sets active tab', () => {
      const store = useFlagDetailStore();

      store.setActiveTab('targeting');
      expect(store.activeTab).toBe('targeting');

      store.setActiveTab('history');
      expect(store.activeTab).toBe('history');
    });
  });
});
