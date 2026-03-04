<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Segment, Variant, ConstraintOperator } from '@/types';
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/common';
import {
  GripVertical,
  ChevronUp,
  ChevronDown,
  Save,
  Trash2,
  Loader2,
} from 'lucide-vue-next';
import SegmentHeader from './SegmentHeader.vue';
import ConstraintSection from './ConstraintSection.vue';
import DistributionSection from './DistributionSection.vue';

const props = defineProps<{
  segment: Segment;
  index: number;
  total: number;
  variants: Variant[];
  loading?: boolean;
  savingSegment?: boolean;
  isDragging?: boolean;
}>();

const emit = defineEmits<{
  'move-up': [];
  'move-down': [];
  save: [data: { description: string; rolloutPercent: number }];
  delete: [];
  'add-constraint': [data: { property: string; operator: ConstraintOperator; value: string }];
  'update-constraint': [constraintId: number, data: { property: string; operator: ConstraintOperator; value: string }];
  'delete-constraint': [constraintId: number];
  'save-distributions': [distributions: Array<{ variantID: number; percent: number }>];
}>();

const showDeleteConfirm = ref(false);
const localDescription = ref(props.segment.description);
const localRolloutPercent = ref(props.segment.rolloutPercent);

// Sync local state when segment props change (e.g., after successful save)
watch(
  () => [props.segment.description, props.segment.rolloutPercent],
  ([newDescription, newRolloutPercent]) => {
    localDescription.value = newDescription;
    localRolloutPercent.value = newRolloutPercent;
  }
);

const hasChanges = computed(() =>
  localDescription.value !== props.segment.description ||
  localRolloutPercent.value !== props.segment.rolloutPercent
);

function handleSave() {
  emit('save', {
    description: localDescription.value,
    rolloutPercent: localRolloutPercent.value,
  });
}

function handleDelete() {
  showDeleteConfirm.value = false;
  emit('delete');
}
</script>

<template>
  <Card
    :class="[
      'relative transition-shadow',
      isDragging && 'shadow-lg ring-2 ring-primary',
    ]"
  >
    <div
      class="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted"
      data-drag-handle
    >
      <GripVertical class="w-4 h-4 text-muted-foreground" />
    </div>

    <CardHeader class="pl-10 pb-2">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Badge variant="outline">Segment #{{ segment.id }}</Badge>
          <Badge variant="secondary">Rank {{ index + 1 }}</Badge>
        </div>
        <div class="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            :disabled="index === 0 || loading"
            @click="emit('move-up')"
            title="Move up"
          >
            <ChevronUp class="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            :disabled="index === total - 1 || loading"
            @click="emit('move-down')"
            title="Move down"
          >
            <ChevronDown class="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            :disabled="!hasChanges || savingSegment"
            @click="handleSave"
          >
            <Loader2 v-if="savingSegment" class="w-4 h-4 mr-2 animate-spin" />
            <Save v-else class="w-4 h-4 mr-2" />
            Save Segment
          </Button>
          <Button
            variant="ghost"
            size="icon"
            :disabled="loading"
            @click="showDeleteConfirm = true"
            title="Delete segment"
          >
            <Trash2 class="w-4 h-4 text-destructive" />
          </Button>
        </div>
      </div>
    </CardHeader>

    <CardContent class="pl-10 space-y-6">
      <SegmentHeader
        :segment="{ ...segment, description: localDescription, rolloutPercent: localRolloutPercent }"
        @update:description="localDescription = $event"
        @update:rolloutPercent="localRolloutPercent = $event"
      />

      <ConstraintSection
        :segment="segment"
        :loading="loading"
        @add-constraint="emit('add-constraint', $event)"
        @update-constraint="(id, data) => emit('update-constraint', id, data)"
        @delete-constraint="emit('delete-constraint', $event)"
      />

      <DistributionSection
        :segment="segment"
        :variants="variants"
        :loading="loading"
        @save="emit('save-distributions', $event)"
      />
    </CardContent>

    <ConfirmDialog
      :open="showDeleteConfirm"
      title="Delete Segment"
      description="Are you sure you want to delete this segment? This will also delete all its constraints and distributions."
      confirm-text="Delete"
      variant="destructive"
      :loading="loading"
      @update:open="showDeleteConfirm = $event"
      @confirm="handleDelete"
    />
  </Card>
</template>
