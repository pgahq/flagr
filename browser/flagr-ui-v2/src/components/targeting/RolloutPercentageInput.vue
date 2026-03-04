<script setup lang="ts">
import { computed } from 'vue';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';

const modelValue = defineModel<number>({ required: true, default: 100 });

const sliderValue = computed({
  get: () => [modelValue.value],
  set: (val: number[]) => {
    modelValue.value = val[0] ?? 100;
  },
});

function handleInputChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const value = Math.min(100, Math.max(0, Number(target.value) || 0));
  modelValue.value = value;
}
</script>

<template>
  <div class="flex items-center gap-3">
    <Slider
      v-model="sliderValue"
      :max="100"
      :step="1"
      class="flex-1"
    />
    <Input
      type="number"
      :model-value="modelValue"
      @change="handleInputChange"
      class="w-20 text-center"
      min="0"
      max="100"
    />
    <span class="text-sm text-muted-foreground">%</span>
  </div>
</template>
