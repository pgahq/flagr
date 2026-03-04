import { computed } from 'vue';
import { useFlagDetailStore } from '@/stores/flagDetail';
import type { CreateVariantRequest, UpdateVariantRequest } from '@/types';

export function useVariants() {
  const store = useFlagDetailStore();

  const variants = computed(() => store.variants);
  const variantCount = computed(() => variants.value.length);
  const hasVariants = computed(() => variantCount.value > 0);

  async function createVariant(data: CreateVariantRequest) {
    return store.createVariant(data);
  }

  async function updateVariant(variantId: number, data: UpdateVariantRequest) {
    return store.updateVariant(variantId, data);
  }

  async function deleteVariant(variantId: number) {
    return store.deleteVariant(variantId);
  }

  function getVariantById(variantId: number) {
    return variants.value.find((v) => v.id === variantId);
  }

  function getVariantByKey(key: string) {
    return variants.value.find((v) => v.key === key);
  }

  return {
    variants,
    variantCount,
    hasVariants,
    createVariant,
    updateVariant,
    deleteVariant,
    getVariantById,
    getVariantByKey,
  };
}
