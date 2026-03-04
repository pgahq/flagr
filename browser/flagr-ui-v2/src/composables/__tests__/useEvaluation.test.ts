import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useEvaluation, type EvalRequest, type BatchEvalRequest } from '../useEvaluation';
import { api } from '@/services/api';

vi.mock('@/services/api', () => ({
  api: {
    post: vi.fn(),
  },
}));

vi.mock('../useToast', () => ({
  useToast: () => ({
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  }),
}));

vi.mock('../useDebugHistory', () => ({
  useDebugHistory: () => ({
    addToHistory: vi.fn(),
    history: { value: [] },
    selectedRequest: { value: null },
    clearHistory: vi.fn(),
    loadRequest: vi.fn(),
    clearSelectedRequest: vi.fn(),
  }),
}));

describe('useEvaluation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createEvalRequest = (overrides: Partial<EvalRequest> = {}): EvalRequest => ({
    entityID: 'user-123',
    entityType: 'user',
    entityContext: { plan: 'premium' },
    enableDebug: true,
    flagID: 1,
    ...overrides,
  });

  const createBatchEvalRequest = (overrides: Partial<BatchEvalRequest> = {}): BatchEvalRequest => ({
    entities: [
      { entityID: 'user-1', entityType: 'user', entityContext: {} },
      { entityID: 'user-2', entityType: 'user', entityContext: {} },
    ],
    enableDebug: true,
    flagIDs: [1, 2],
    ...overrides,
  });

  describe('evaluate', () => {
    it('performs single evaluation successfully', async () => {
      const mockResponse = {
        flagID: 1,
        variantKey: 'control',
        variantAttachment: {},
      };
      vi.mocked(api.post).mockResolvedValue({ data: mockResponse });

      const { evaluate, response, loading, error } = useEvaluation();
      const request = createEvalRequest();

      await evaluate(request);

      expect(api.post).toHaveBeenCalledWith('/evaluation', request);
      expect(response.value).toEqual(mockResponse);
      expect(error.value).toBeNull();
      expect(loading.value).toBe(false);
    });

    it('sets loading state during evaluation', async () => {
      vi.mocked(api.post).mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ data: {} }), 100))
      );

      const { evaluate, loading } = useEvaluation();

      const promise = evaluate(createEvalRequest());
      expect(loading.value).toBe(true);

      await promise;
      expect(loading.value).toBe(false);
    });

    it('handles evaluation error', async () => {
      const errorResponse = {
        response: { data: { message: 'Flag not found' } },
      };
      vi.mocked(api.post).mockRejectedValue(errorResponse);

      const { evaluate, error, response } = useEvaluation();

      await evaluate(createEvalRequest());

      expect(error.value).toBe('Flag not found');
      expect(response.value).toBeNull();
    });

    it('handles evaluation error without message', async () => {
      vi.mocked(api.post).mockRejectedValue(new Error('Network error'));

      const { evaluate, error } = useEvaluation();

      await evaluate(createEvalRequest());

      expect(error.value).toBe('Evaluation failed');
    });

    it('supports evaluation by flag key', async () => {
      vi.mocked(api.post).mockResolvedValue({ data: {} });

      const { evaluate } = useEvaluation();

      await evaluate(createEvalRequest({ flagID: null, flagKey: 'my-feature' }));

      expect(api.post).toHaveBeenCalledWith('/evaluation', expect.objectContaining({
        flagKey: 'my-feature',
      }));
    });
  });

  describe('evaluateBatch', () => {
    it('performs batch evaluation successfully', async () => {
      const mockResponse = {
        evaluationResults: [
          { flagID: 1, variantKey: 'control' },
          { flagID: 2, variantKey: 'treatment' },
        ],
      };
      vi.mocked(api.post).mockResolvedValue({ data: mockResponse });

      const { evaluateBatch, response, error, loading } = useEvaluation();
      const request = createBatchEvalRequest();

      await evaluateBatch(request);

      expect(api.post).toHaveBeenCalledWith('/evaluation/batch', request);
      expect(response.value).toEqual(mockResponse);
      expect(error.value).toBeNull();
      expect(loading.value).toBe(false);
    });

    it('handles batch evaluation error', async () => {
      const errorResponse = {
        response: { data: { message: 'Invalid request' } },
      };
      vi.mocked(api.post).mockRejectedValue(errorResponse);

      const { evaluateBatch, error } = useEvaluation();

      await evaluateBatch(createBatchEvalRequest());

      expect(error.value).toBe('Invalid request');
    });

    it('handles batch evaluation error without message', async () => {
      vi.mocked(api.post).mockRejectedValue(new Error('Network error'));

      const { evaluateBatch, error } = useEvaluation();

      await evaluateBatch(createBatchEvalRequest());

      expect(error.value).toBe('Batch evaluation failed');
    });

    it('supports evaluation by flag keys', async () => {
      vi.mocked(api.post).mockResolvedValue({ data: {} });

      const { evaluateBatch } = useEvaluation();

      await evaluateBatch(createBatchEvalRequest({
        flagIDs: undefined,
        flagKeys: ['feature-a', 'feature-b'],
      }));

      expect(api.post).toHaveBeenCalledWith('/evaluation/batch', expect.objectContaining({
        flagKeys: ['feature-a', 'feature-b'],
      }));
    });
  });

  describe('reset', () => {
    it('resets all state', async () => {
      vi.mocked(api.post).mockResolvedValue({ data: { result: 'test' } });

      const { evaluate, reset, response, error, loading } = useEvaluation();

      await evaluate(createEvalRequest());
      expect(response.value).not.toBeNull();

      reset();

      expect(response.value).toBeNull();
      expect(error.value).toBeNull();
      expect(loading.value).toBe(false);
    });
  });
});
