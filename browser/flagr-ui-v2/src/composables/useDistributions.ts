import { ref } from 'vue';
import type { Ref } from 'vue';
import type { Distribution, PutDistributionsRequest } from '@/types';
import { api } from '@/services/api';

export function useDistributions(
  flagId: Ref<number | undefined>,
  segmentId: Ref<number | undefined>
) {
  const isLoading = ref(false);
  const error = ref<Error | null>(null);

  async function updateDistributions(
    data: PutDistributionsRequest
  ): Promise<Distribution[]> {
    if (!flagId.value) throw new Error('No flag ID provided');
    if (!segmentId.value) throw new Error('No segment ID provided');

    isLoading.value = true;
    error.value = null;
    try {
      const response = await api.put<Distribution[]>(
        `/flags/${flagId.value}/segments/${segmentId.value}/distributions`,
        data
      );
      return response.data;
    } catch (e) {
      error.value = e instanceof Error ? e : new Error('Failed to update distributions');
      throw error.value;
    } finally {
      isLoading.value = false;
    }
  }

  return {
    isLoading,
    error,
    updateDistributions,
  };
}
