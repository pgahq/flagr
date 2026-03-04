<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import type { Constraint, ConstraintOperator } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Save, Trash2, Loader2 } from 'lucide-vue-next';
import OperatorSelect from './OperatorSelect.vue';
import { ConfirmDialog } from '@/components/common';

const props = defineProps<{
  constraint: Constraint;
  loading?: boolean;
}>();

const emit = defineEmits<{
  save: [data: { property: string; operator: ConstraintOperator; value: string }];
  delete: [];
}>();

const localProperty = ref(props.constraint.property);
const localOperator = ref<ConstraintOperator>(props.constraint.operator);
const localValue = ref(props.constraint.value);
const showDeleteConfirm = ref(false);

watch(
  () => props.constraint,
  (newConstraint) => {
    localProperty.value = newConstraint.property;
    localOperator.value = newConstraint.operator;
    localValue.value = newConstraint.value;
  }
);

const hasChanges = computed(() =>
  localProperty.value !== props.constraint.property ||
  localOperator.value !== props.constraint.operator ||
  localValue.value !== props.constraint.value
);

const isValid = computed(() =>
  localProperty.value.trim() !== '' && localValue.value.trim() !== ''
);

const canSave = computed(() => hasChanges.value && isValid.value);

function handleSave() {
  if (!canSave.value) return;
  emit('save', {
    property: localProperty.value,
    operator: localOperator.value,
    value: localValue.value,
  });
}

function handleDelete() {
  showDeleteConfirm.value = false;
  emit('delete');
}
</script>

<template>
  <div class="flex items-center gap-2 p-3 bg-muted/30 rounded-lg border">
    <Input
      v-model="localProperty"
      placeholder="Property"
      class="flex-1"
    />
    <OperatorSelect v-model="localOperator" />
    <Input
      v-model="localValue"
      placeholder="Value"
      class="flex-1"
    />

    <div class="flex items-center gap-1">
      <Button
        variant="outline"
        size="sm"
        :disabled="!canSave || loading"
        :class="{ 'text-green-600 border-green-600 hover:bg-green-50 dark:hover:bg-green-950': canSave }"
        @click="handleSave"
        title="Save constraint"
      >
        <Loader2 v-if="loading" class="w-4 h-4 mr-1 animate-spin" />
        <Save v-else class="w-4 h-4 mr-1" />
        Save
      </Button>
      <Button
        variant="outline"
        size="sm"
        :disabled="loading"
        class="text-destructive border-destructive hover:bg-destructive/10"
        @click="showDeleteConfirm = true"
        title="Delete constraint"
      >
        <Trash2 class="w-4 h-4 mr-1" />
        Delete
      </Button>
    </div>

    <ConfirmDialog
      :open="showDeleteConfirm"
      title="Delete Constraint"
      description="Are you sure you want to delete this constraint? This action cannot be undone."
      confirm-text="Delete"
      variant="destructive"
      :loading="loading"
      @update:open="showDeleteConfirm = $event"
      @confirm="handleDelete"
    />
  </div>
</template>
