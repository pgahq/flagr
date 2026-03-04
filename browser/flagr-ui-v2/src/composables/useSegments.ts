import { ref } from 'vue';
import type { Ref } from 'vue';
import type { Segment, CreateSegmentRequest, UpdateSegmentRequest } from '@/types';
import { api } from '@/services/api';

export function useSegments(flagId: Ref<number | undefined>) {
  const isLoading = ref(false);
  const error = ref<Error | null>(null);

  async function createSegment(data: CreateSegmentRequest): Promise<Segment> {
    if (!flagId.value) throw new Error('No flag ID provided');

    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.post<Segment>(
        `/flags/${flagId.value}/segments`,
        data
      );
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to create segment');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  async function updateSegment(
    segmentId: number,
    data: UpdateSegmentRequest
  ): Promise<Segment> {
    if (!flagId.value) throw new Error('No flag ID provided');

    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.put<Segment>(
        `/flags/${flagId.value}/segments/${segmentId}`,
        data
      );
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to update segment');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteSegment(segmentId: number): Promise<void> {
    if (!flagId.value) throw new Error('No flag ID provided');

    isLoading.value = true;
    error.value = null;
    try {
      await api.delete(`/flags/${flagId.value}/segments/${segmentId}`);
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to delete segment');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  async function reorderSegments(segmentIds: number[]): Promise<void> {
    if (!flagId.value) throw new Error('No flag ID provided');

    isLoading.value = true;
    error.value = null;
    try {
      await api.put(`/flags/${flagId.value}/segments/reorder`, { segmentIds });
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to reorder segments');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    isLoading,
    error,
    createSegment,
    updateSegment,
    deleteSegment,
    reorderSegments,
  };
}
