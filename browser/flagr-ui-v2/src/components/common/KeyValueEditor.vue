<script setup lang="ts">
import { computed } from 'vue';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-vue-next';

interface KeyValuePair {
  key: string;
  value: string;
}

const props = defineProps<{
  modelValue: KeyValuePair[];
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  addButtonText?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: KeyValuePair[]];
}>();

const pairs = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

function addPair() {
  pairs.value = [...pairs.value, { key: '', value: '' }];
}

function removePair(index: number) {
  pairs.value = pairs.value.filter((_, i) => i !== index);
}

function updatePair(index: number, field: 'key' | 'value', value: string) {
  const newPairs = [...pairs.value];
  const existingPair = newPairs[index];
  if (!existingPair) return;
  newPairs[index] = {
    key: field === 'key' ? value : existingPair.key,
    value: field === 'value' ? value : existingPair.value,
  };
  pairs.value = newPairs;
}
</script>

<template>
  <div class="space-y-3">
    <div
      v-for="(pair, index) in pairs"
      :key="index"
      class="flex items-center gap-2"
    >
      <Input
        :model-value="pair.key"
        :placeholder="keyPlaceholder ?? 'Key'"
        class="flex-1"
        @update:model-value="updatePair(index, 'key', $event as string)"
      />
      <Input
        :model-value="pair.value"
        :placeholder="valuePlaceholder ?? 'Value'"
        class="flex-1"
        @update:model-value="updatePair(index, 'value', $event as string)"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        class="shrink-0 text-muted-foreground hover:text-destructive"
        @click="removePair(index)"
      >
        <Trash2 class="h-4 w-4" />
        <span class="sr-only">Remove</span>
      </Button>
    </div>
    <Button
      type="button"
      variant="outline"
      size="sm"
      class="w-full"
      @click="addPair"
    >
      <Plus class="mr-2 h-4 w-4" />
      {{ addButtonText ?? 'Add item' }}
    </Button>
  </div>
</template>
