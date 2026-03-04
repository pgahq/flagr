<script setup lang="ts">
import { ref } from 'vue';
import type { Segment, Variant } from '@/types';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Edit } from 'lucide-vue-next';
import DistributionBar from './DistributionBar.vue';
import DistributionEditor from './DistributionEditor.vue';

const props = defineProps<{
  segment: Segment;
  variants: Variant[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  save: [distributions: Array<{ variantID: number; percent: number }>];
}>();

const editorOpen = ref(false);

function handleSave(distributions: Array<{ variantID: number; percent: number }>) {
  emit('save', distributions);
  editorOpen.value = false;
}
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <Label class="text-sm font-medium">Distribution</Label>
      <Button variant="outline" size="sm" @click="editorOpen = true">
        <Edit class="w-4 h-4 mr-2" />
        Edit
      </Button>
    </div>

    <div
      v-if="segment.distributions.length === 0"
      class="p-4 border rounded-lg bg-destructive/10 text-center text-destructive text-sm"
    >
      No distribution configured
    </div>

    <div v-else class="space-y-2">
      <DistributionBar
        v-for="dist in segment.distributions"
        :key="dist.id"
        :distribution="dist"
      />
    </div>

    <DistributionEditor
      v-model:open="editorOpen"
      :segment="segment"
      :variants="variants"
      :loading="loading"
      @save="handleSave"
    />
  </div>
</template>
