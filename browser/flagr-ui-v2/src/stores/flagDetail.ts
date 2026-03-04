import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type {
  Flag,
  Variant,
  Segment,
  Constraint,
  Distribution,
  Tag,
  CreateVariantRequest,
  UpdateVariantRequest,
  CreateSegmentRequest,
  UpdateSegmentRequest,
  CreateConstraintRequest,
  UpdateConstraintRequest,
  PutDistributionsRequest,
  UpdateFlagRequest,
} from '@/types';
import { api } from '@/services/api';

export const useFlagDetailStore = defineStore('flagDetail', () => {
  const flag = ref<Flag | null>(null);
  const originalFlag = ref<Flag | null>(null);
  const isLoading = ref(false);
  const isSaving = ref(false);
  const error = ref<Error | null>(null);
  const activeTab = ref('overview');
  const allTags = ref<Tag[]>([]);
  const entityTypes = ref<{ label: string; value: string }[]>([
    { label: 'None', value: '' },
    { label: 'User', value: 'user' },
    { label: 'Organization', value: 'organization' },
    { label: 'Device', value: 'device' },
    { label: 'Session', value: 'session' },
  ]);

  const variants = computed(() => flag.value?.variants ?? []);
  const segments = computed(() => flag.value?.segments ?? []);
  const tags = computed(() => flag.value?.tags ?? []);

  const hasUnsavedChanges = computed(() => {
    if (!flag.value || !originalFlag.value) return false;
    return JSON.stringify(flag.value) !== JSON.stringify(originalFlag.value);
  });

  async function fetchFlag(id: number) {
    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.get<Flag>(`/flags/${id}`);
      flag.value = response.data;
      originalFlag.value = JSON.parse(JSON.stringify(response.data));
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to fetch flag');
    } finally {
      isLoading.value = false;
    }
  }

  // Update flag locally without saving to API - for explicit save workflow
  function updateFlagLocal(updates: Partial<UpdateFlagRequest>): void {
    if (!flag.value) return;
    
    flag.value = {
      ...flag.value,
      ...updates,
    };
  }

  // Save all pending changes to the API
  async function saveFlag(): Promise<Flag> {
    if (!flag.value) throw new Error('No flag loaded');

    isSaving.value = true;
    try {
      const updates: UpdateFlagRequest = {
        description: flag.value.description,
        key: flag.value.key,
        notes: flag.value.notes,
        dataRecordsEnabled: flag.value.dataRecordsEnabled,
        entityType: flag.value.entityType,
      };

      const response = await api.put<Flag>(`/flags/${flag.value.id}`, updates);
      flag.value = response.data;
      originalFlag.value = JSON.parse(JSON.stringify(response.data));
      return response.data;
    } finally {
      isSaving.value = false;
    }
  }

  // Discard all unsaved changes
  function discardChanges(): void {
    if (originalFlag.value) {
      flag.value = JSON.parse(JSON.stringify(originalFlag.value));
    }
  }

  async function toggleEnabled(enabled?: boolean): Promise<Flag> {
    if (!flag.value) throw new Error('No flag loaded');

    const newEnabled = enabled !== undefined ? enabled : !flag.value.enabled;
    const response = await api.put<Flag>(`/flags/${flag.value.id}/enabled`, {
      enabled: newEnabled,
    });
    
    // Only update the enabled status and updatedAt from the response
    // The /enabled endpoint returns partial data (empty arrays for variants/segments/tags)
    flag.value = {
      ...flag.value,
      enabled: response.data.enabled,
      updatedAt: response.data.updatedAt,
    };
    originalFlag.value = JSON.parse(JSON.stringify(flag.value));
    return flag.value;
  }

  async function deleteFlag(): Promise<void> {
    if (!flag.value) throw new Error('No flag loaded');
    await api.delete(`/flags/${flag.value.id}`);
    flag.value = null;
    originalFlag.value = null;
  }

  async function duplicateFlag(): Promise<Flag> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.post<Flag>('/flags', {
      description: `${flag.value.description || flag.value.key} (copy)`,
    });

    const newFlag = response.data;

    for (const variant of flag.value.variants) {
      await api.post(`/flags/${newFlag.id}/variants`, {
        key: variant.key,
        attachment: variant.attachment,
      });
    }

    return newFlag;
  }

  async function createVariant(data: CreateVariantRequest): Promise<Variant> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.post<Variant>(
      `/flags/${flag.value.id}/variants`,
      data
    );

    await fetchFlag(flag.value.id);
    return response.data;
  }

  async function updateVariant(
    variantId: number,
    data: UpdateVariantRequest
  ): Promise<Variant> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.put<Variant>(
      `/flags/${flag.value.id}/variants/${variantId}`,
      data
    );

    await fetchFlag(flag.value.id);
    return response.data;
  }

  async function deleteVariant(variantId: number): Promise<void> {
    if (!flag.value) throw new Error('No flag loaded');

    await api.delete(`/flags/${flag.value.id}/variants/${variantId}`);
    await fetchFlag(flag.value.id);
  }

  async function createSegment(data: CreateSegmentRequest): Promise<Segment> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.post<Segment>(
      `/flags/${flag.value.id}/segments`,
      data
    );

    await fetchFlag(flag.value.id);
    return response.data;
  }

  async function updateSegment(
    segmentId: number,
    data: UpdateSegmentRequest
  ): Promise<Segment> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.put<Segment>(
      `/flags/${flag.value.id}/segments/${segmentId}`,
      data
    );

    await fetchFlag(flag.value.id);
    return response.data;
  }

  async function deleteSegment(segmentId: number): Promise<void> {
    if (!flag.value) throw new Error('No flag loaded');

    await api.delete(`/flags/${flag.value.id}/segments/${segmentId}`);
    await fetchFlag(flag.value.id);
  }

  async function reorderSegments(segmentIds: number[]): Promise<void> {
    if (!flag.value) throw new Error('No flag loaded');

    await api.put(`/flags/${flag.value.id}/segments/reorder`, { segmentIds });
    await fetchFlag(flag.value.id);
  }

  async function createConstraint(
    segmentId: number,
    data: CreateConstraintRequest
  ): Promise<Constraint> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.post<Constraint>(
      `/flags/${flag.value.id}/segments/${segmentId}/constraints`,
      data
    );

    await fetchFlag(flag.value.id);
    return response.data;
  }

  async function updateConstraint(
    segmentId: number,
    constraintId: number,
    data: UpdateConstraintRequest
  ): Promise<Constraint> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.put<Constraint>(
      `/flags/${flag.value.id}/segments/${segmentId}/constraints/${constraintId}`,
      data
    );

    await fetchFlag(flag.value.id);
    return response.data;
  }

  async function deleteConstraint(
    segmentId: number,
    constraintId: number
  ): Promise<void> {
    if (!flag.value) throw new Error('No flag loaded');

    await api.delete(
      `/flags/${flag.value.id}/segments/${segmentId}/constraints/${constraintId}`
    );
    await fetchFlag(flag.value.id);
  }

  async function updateDistributions(
    segmentId: number,
    data: PutDistributionsRequest
  ): Promise<Distribution[]> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.put<Distribution[]>(
      `/flags/${flag.value.id}/segments/${segmentId}/distributions`,
      data
    );

    await fetchFlag(flag.value.id);
    return response.data;
  }

  async function addTag(value: string): Promise<Tag> {
    if (!flag.value) throw new Error('No flag loaded');

    const response = await api.post<Tag>(`/flags/${flag.value.id}/tags`, {
      value,
    });

    await fetchFlag(flag.value.id);
    return response.data;
  }

  async function removeTag(tagId: number): Promise<void> {
    if (!flag.value) throw new Error('No flag loaded');

    await api.delete(`/flags/${flag.value.id}/tags/${tagId}`);
    await fetchFlag(flag.value.id);
  }

  async function fetchAllTags(): Promise<Tag[]> {
    const response = await api.get<Tag[]>('/tags');
    allTags.value = response.data;
    return response.data;
  }

  async function fetchEntityTypes(): Promise<void> {
    try {
      const response = await api.get<string[]>('/flags/entity_types');
      if (response.data && response.data.length > 0) {
        entityTypes.value = [
          { label: 'None', value: '' },
          ...response.data.map((type) => ({
            label: type.charAt(0).toUpperCase() + type.slice(1),
            value: type,
          })),
        ];
      }
    } catch (e) {
      // Use default entity types if fetch fails
    }
  }

  function markUnsavedChanges() {
    // This is now handled automatically by the computed property
  }

  function clearFlag() {
    flag.value = null;
    originalFlag.value = null;
    error.value = null;
    activeTab.value = 'overview';
  }

  function setActiveTab(tab: string) {
    activeTab.value = tab;
  }

  return {
    // State
    flag,
    originalFlag,
    isLoading,
    isSaving,
    error,
    activeTab,
    allTags,
    entityTypes,

    // Computed
    variants,
    segments,
    tags,
    hasUnsavedChanges,

    // Actions
    fetchFlag,
    updateFlagLocal,
    saveFlag,
    discardChanges,
    toggleEnabled,
    deleteFlag,
    duplicateFlag,
    createVariant,
    updateVariant,
    deleteVariant,
    createSegment,
    updateSegment,
    deleteSegment,
    reorderSegments,
    createConstraint,
    updateConstraint,
    deleteConstraint,
    updateDistributions,
    addTag,
    removeTag,
    fetchAllTags,
    fetchEntityTypes,
    markUnsavedChanges,
    clearFlag,
    setActiveTab,
  };
});
