import { ref } from 'vue';
import { api } from '@/services/api';
import { useToast } from '@/composables/useToast';
import { useDebugHistory } from '@/composables/useDebugHistory';

export interface EvalRequest {
  entityID: string;
  entityType: string;
  entityContext: Record<string, unknown>;
  enableDebug: boolean;
  flagID?: number | null;
  flagKey?: string;
}

export interface BatchEvalRequest {
  entities: Array<{
    entityID: string;
    entityType: string;
    entityContext: Record<string, unknown>;
  }>;
  enableDebug: boolean;
  flagIDs?: number[];
  flagKeys?: string[];
}

export function useEvaluation() {
  const response = ref<unknown>(null);
  const error = ref<string | null>(null);
  const loading = ref(false);
  const toast = useToast();
  const { addToHistory } = useDebugHistory();

  async function evaluate(request: EvalRequest) {
    loading.value = true;
    error.value = null;
    response.value = null;

    try {
      const res = await api.post('/evaluation', request);
      response.value = res.data;
      toast.success('Evaluation successful');
      addToHistory({
        type: 'single',
        request,
        response: res.data,
        success: true,
        timestamp: Date.now(),
        flagId: request.flagID ?? undefined,
        flagKey: request.flagKey,
      });
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      error.value =
        axiosError.response?.data?.message || 'Evaluation failed';
      toast.error('Evaluation failed');
      addToHistory({
        type: 'single',
        request,
        error: error.value,
        success: false,
        timestamp: Date.now(),
        flagId: request.flagID ?? undefined,
        flagKey: request.flagKey,
      });
    } finally {
      loading.value = false;
    }
  }

  async function evaluateBatch(request: BatchEvalRequest) {
    loading.value = true;
    error.value = null;
    response.value = null;

    try {
      const res = await api.post('/evaluation/batch', request);
      response.value = res.data;
      toast.success('Batch evaluation successful');
      addToHistory({
        type: 'batch',
        request,
        response: res.data,
        success: true,
        timestamp: Date.now(),
        flagId: request.flagIDs?.[0],
        flagKey: request.flagKeys?.[0],
      });
    } catch (err: unknown) {
      const axiosError = err as { response?: { data?: { message?: string } } };
      error.value =
        axiosError.response?.data?.message || 'Batch evaluation failed';
      toast.error('Batch evaluation failed');
      addToHistory({
        type: 'batch',
        request,
        error: error.value,
        success: false,
        timestamp: Date.now(),
        flagId: request.flagIDs?.[0],
        flagKey: request.flagKeys?.[0],
      });
    } finally {
      loading.value = false;
    }
  }

  function reset() {
    response.value = null;
    error.value = null;
    loading.value = false;
  }

  return {
    response,
    error,
    loading,
    evaluate,
    evaluateBatch,
    reset,
  };
}
