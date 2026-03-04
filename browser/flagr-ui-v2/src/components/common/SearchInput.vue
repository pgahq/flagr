<script setup lang="ts">
import { ref, watch } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { Input } from '@/components/ui/input';
import { Search, X } from 'lucide-vue-next';

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    placeholder?: string;
    debounceMs?: number;
  }>(),
  {
    modelValue: '',
    placeholder: 'Search...',
    debounceMs: 300,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  search: [value: string];
}>();

const localValue = ref(props.modelValue);

const debouncedSearch = useDebounceFn((value: string) => {
  emit('search', value);
}, props.debounceMs);

watch(
  () => props.modelValue,
  (newValue) => {
    localValue.value = newValue;
  }
);

function handleInput(event: Event) {
  const value = (event.target as HTMLInputElement).value;
  localValue.value = value;
  emit('update:modelValue', value);
  debouncedSearch(value);
}

function handleClear() {
  localValue.value = '';
  emit('update:modelValue', '');
  emit('search', '');
}
</script>

<template>
  <div class="relative">
    <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    <Input
      type="text"
      :value="localValue"
      :placeholder="placeholder"
      class="pl-9 pr-9"
      @input="handleInput"
    />
    <button
      v-if="localValue"
      type="button"
      class="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      @click="handleClear"
    >
      <X class="h-4 w-4 text-muted-foreground" />
      <span class="sr-only">Clear search</span>
    </button>
  </div>
</template>
