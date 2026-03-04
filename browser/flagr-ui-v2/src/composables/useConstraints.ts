import { ref } from 'vue';
import type { Ref } from 'vue';
import type { Constraint, CreateConstraintRequest, UpdateConstraintRequest } from '@/types';
import { api } from '@/services/api';

export function useConstraints(
  flagId: Ref<number | undefined>,
  segmentId: Ref<number | undefined>
) {
  const isLoading = ref(false);
  const error = ref<Error | null>(null);

  async function createConstraint(data: CreateConstraintRequest): Promise<Constraint> {
    if (!flagId.value) throw new Error('No flag ID provided');
    if (!segmentId.value) throw new Error('No segment ID provided');

    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.post<Constraint>(
        `/flags/${flagId.value}/segments/${segmentId.value}/constraints`,
        data
      );
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to create constraint');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  async function updateConstraint(
    constraintId: number,
    data: UpdateConstraintRequest
  ): Promise<Constraint> {
    if (!flagId.value) throw new Error('No flag ID provided');
    if (!segmentId.value) throw new Error('No segment ID provided');

    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.put<Constraint>(
        `/flags/${flagId.value}/segments/${segmentId.value}/constraints/${constraintId}`,
        data
      );
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to update constraint');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  async function deleteConstraint(constraintId: number): Promise<void> {
    if (!flagId.value) throw new Error('No flag ID provided');
    if (!segmentId.value) throw new Error('No segment ID provided');

    isLoading.value = true;
    error.value = null;
    try {
      await api.delete(
        `/flags/${flagId.value}/segments/${segmentId.value}/constraints/${constraintId}`
      );
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to delete constraint');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    isLoading,
    error,
    createConstraint,
    updateConstraint,
    deleteConstraint,
  };
}
