<script setup lang="ts">
import type { Segment, ConstraintOperator } from '@/types';
import { Label } from '@/components/ui/label';
import SegmentConnector from './SegmentConnector.vue';
import ConstraintRow from './ConstraintRow.vue';
import AddConstraintRow from './AddConstraintRow.vue';

const props = defineProps<{
  segment: Segment;
  loading?: boolean;
}>();

const emit = defineEmits<{
  'add-constraint': [data: { property: string; operator: ConstraintOperator; value: string }];
  'update-constraint': [constraintId: number, data: { property: string; operator: ConstraintOperator; value: string }];
  'delete-constraint': [constraintId: number];
}>();
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <Label class="text-sm font-medium">Constraints</Label>
      <span class="text-xs text-muted-foreground">(ALL must match)</span>
    </div>

    <div
      v-if="segment.constraints.length === 0"
      class="p-4 border rounded-lg bg-muted/30 text-center text-muted-foreground text-sm"
    >
      No constraints — all users will match this segment
    </div>

    <div v-else class="space-y-1">
      <template v-for="(constraint, index) in segment.constraints" :key="constraint.id">
        <SegmentConnector v-if="index > 0" type="and" />
        <ConstraintRow
          :constraint="constraint"
          :loading="loading"
          @save="(data) => emit('update-constraint', constraint.id, data)"
          @delete="emit('delete-constraint', constraint.id)"
        />
      </template>
    </div>

    <AddConstraintRow
      :loading="loading"
      @add="(data) => emit('add-constraint', data)"
    />
  </div>
</template>
