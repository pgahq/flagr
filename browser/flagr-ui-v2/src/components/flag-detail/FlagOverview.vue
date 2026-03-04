<script setup lang="ts">
import type { Flag } from '@/types';
import FlagMetadataCard from './FlagMetadataCard.vue';
import VariantsList from './VariantsList.vue';
import { LoadingState } from '@/components/common';

defineProps<{
  flag: Flag | null;
}>();
</script>

<template>
  <div class="p-6 space-y-6">
    <LoadingState v-if="!flag" message="Loading flag details..." />

    <template v-else>
      <FlagMetadataCard :flag="flag" />
      <VariantsList :flag="flag" />
    </template>
  </div>
</template>
