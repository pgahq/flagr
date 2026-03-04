<script setup lang="ts">
import { ref, computed } from 'vue';
import type { ConstraintOperator } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-vue-next';
import OperatorSelect from './OperatorSelect.vue';

defineProps<{
  loading?: boolean;
}>();

const emit = defineEmits<{
  add: [data: { property: string; operator: ConstraintOperator; value: string }];
}>();

const property = ref('');
const operator = ref<ConstraintOperator>('EQ');
const value = ref('');

const canAdd = computed(() => 
  property.value.trim() !== '' && value.value.trim() !== ''
);

function handleAdd() {
  if (!canAdd.value) return;
  
  emit('add', {
    property: property.value.trim(),
    operator: operator.value,
    value: value.value.trim(),
  });
  
  property.value = '';
  operator.value = 'EQ';
  value.value = '';
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && canAdd.value) {
    handleAdd();
  }
}
</script>

<template>
  <div class="flex items-center gap-2 p-3 border border-dashed rounded-lg">
    <Input
      v-model="property"
      placeholder="Property"
      class="flex-1"
      @keydown="handleKeydown"
    />
    <OperatorSelect v-model="operator" />
    <Input
      v-model="value"
      placeholder="Value"
      class="flex-1"
      @keydown="handleKeydown"
    />
    <Button
      :disabled="!canAdd || loading"
      @click="handleAdd"
    >
      <Plus class="w-4 h-4 mr-2" />
      Add
    </Button>
  </div>
</template>
