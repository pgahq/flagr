<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, Check } from 'lucide-vue-next';

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    placeholder?: string;
    rows?: number;
    disabled?: boolean;
  }>(),
  {
    modelValue: '',
    placeholder: '{}',
    rows: 8,
    disabled: false,
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  valid: [value: boolean];
}>();

const localValue = ref(props.modelValue);
const error = ref<string | null>(null);

const isValid = computed(() => {
  if (!localValue.value.trim()) {
    return true;
  }
  try {
    JSON.parse(localValue.value);
    return true;
  } catch {
    return false;
  }
});

watch(
  () => props.modelValue,
  (newValue) => {
    localValue.value = newValue;
    validateJson(newValue);
  }
);

watch(isValid, (valid) => {
  emit('valid', valid);
});

function validateJson(value: string) {
  if (!value.trim()) {
    error.value = null;
    return;
  }
  try {
    JSON.parse(value);
    error.value = null;
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Invalid JSON';
  }
}

function handleInput(event: Event) {
  const value = (event.target as HTMLTextAreaElement).value;
  localValue.value = value;
  emit('update:modelValue', value);
  validateJson(value);
}

function formatJson() {
  if (!localValue.value.trim()) return;
  try {
    const parsed = JSON.parse(localValue.value);
    const formatted = JSON.stringify(parsed, null, 2);
    localValue.value = formatted;
    emit('update:modelValue', formatted);
    error.value = null;
  } catch {
    // Don't format invalid JSON
  }
}
</script>

<template>
  <div class="space-y-2">
    <div class="relative">
      <Textarea
        :value="localValue"
        :placeholder="placeholder"
        :rows="rows"
        :disabled="disabled"
        class="font-mono text-sm"
        :class="{ 'border-destructive focus-visible:ring-destructive': error }"
        @input="handleInput"
        @blur="formatJson"
      />
    </div>
    <div class="flex items-center justify-between text-xs">
      <div
        v-if="error"
        class="flex items-center gap-1 text-destructive"
      >
        <AlertCircle class="h-3 w-3" />
        <span>{{ error }}</span>
      </div>
      <div
        v-else-if="localValue.trim()"
        class="flex items-center gap-1 text-green-600 dark:text-green-400"
      >
        <Check class="h-3 w-3" />
        <span>Valid JSON</span>
      </div>
      <div v-else />
      <button
        v-if="localValue.trim() && !error"
        type="button"
        class="text-muted-foreground hover:text-foreground"
        @click="formatJson"
      >
        Format
      </button>
    </div>
  </div>
</template>
