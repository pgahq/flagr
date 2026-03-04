<script setup lang="ts">
import { computed } from 'vue';
import { Input } from '@/components/ui/input';

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
  }>(),
  {
    modelValue: 0,
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

const displayValue = computed({
  get: () => props.modelValue,
  set: (value) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) {
      emit('update:modelValue', props.min);
      return;
    }
    const clamped = Math.min(Math.max(num, props.min), props.max);
    emit('update:modelValue', clamped);
  },
});

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement;
  const value = parseFloat(target.value);
  
  if (isNaN(value)) {
    return;
  }
  
  displayValue.value = value;
}

function handleBlur(event: Event) {
  const target = event.target as HTMLInputElement;
  const value = parseFloat(target.value);
  
  if (isNaN(value)) {
    target.value = String(props.min);
    displayValue.value = props.min;
  }
}
</script>

<template>
  <div class="relative">
    <Input
      type="number"
      :value="displayValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      class="pr-8"
      @input="handleInput"
      @blur="handleBlur"
    />
    <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
      %
    </span>
  </div>
</template>
