<script setup lang="ts">
import type { Segment } from '@/types';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import RolloutPercentageInput from './RolloutPercentageInput.vue';

const props = defineProps<{
  segment: Segment;
}>();

const emit = defineEmits<{
  'update:description': [value: string];
  'update:rolloutPercent': [value: number];
}>();

function handleDescriptionChange(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:description', target.value);
}
</script>

<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div class="space-y-2">
      <Label for="description">Description</Label>
      <Input
        id="description"
        :model-value="segment.description"
        @input="handleDescriptionChange"
        placeholder="Segment description"
      />
    </div>
    <div class="space-y-2">
      <Label>Rollout Percentage</Label>
      <RolloutPercentageInput
        :model-value="segment.rolloutPercent"
        @update:model-value="emit('update:rolloutPercent', $event)"
      />
    </div>
  </div>
</template>
