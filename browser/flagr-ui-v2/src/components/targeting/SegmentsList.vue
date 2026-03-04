<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import type { Segment, Variant, ConstraintOperator } from '@/types';
import SegmentConnector from './SegmentConnector.vue';
import SegmentCard from './SegmentCard.vue';

const props = defineProps<{
  segments: Segment[];
  variants: Variant[];
  loading?: boolean;
  savingSegmentId?: number | null;
}>();

const emit = defineEmits<{
  'update-segment': [segmentId: number, data: { description: string; rolloutPercent: number }];
  'delete-segment': [segmentId: number];
  'add-constraint': [segmentId: number, data: { property: string; operator: ConstraintOperator; value: string }];
  'update-constraint': [segmentId: number, constraintId: number, data: { property: string; operator: ConstraintOperator; value: string }];
  'delete-constraint': [segmentId: number, constraintId: number];
  'save-distributions': [segmentId: number, distributions: Array<{ variantID: number; percent: number }>];
}>();

const localSegments = ref<Segment[]>([]);
const draggingIndex = ref<number | null>(null);
const dragOverIndex = ref<number | null>(null);

watch(
  () => props.segments,
  (newSegments) => {
    localSegments.value = [...newSegments].sort((a, b) => a.rank - b.rank);
  },
  { immediate: true }
);

const hasReorderChanges = computed(() => {
  const originalOrder = [...props.segments].sort((a, b) => a.rank - b.rank).map((s) => s.id);
  const currentOrder = localSegments.value.map((s) => s.id);
  return originalOrder.join(',') !== currentOrder.join(',');
});

const currentSegmentIds = computed(() => localSegments.value.map((s) => s.id));

function moveSegmentUp(index: number) {
  if (index <= 0) return;
  const newSegments = [...localSegments.value];
  const prev = newSegments[index - 1];
  const curr = newSegments[index];
  if (prev && curr) {
    newSegments[index - 1] = curr;
    newSegments[index] = prev;
  }
  localSegments.value = newSegments;
}

function moveSegmentDown(index: number) {
  if (index >= localSegments.value.length - 1) return;
  const newSegments = [...localSegments.value];
  const curr = newSegments[index];
  const next = newSegments[index + 1];
  if (curr && next) {
    newSegments[index] = next;
    newSegments[index + 1] = curr;
  }
  localSegments.value = newSegments;
}

function handleDragStart(index: number) {
  draggingIndex.value = index;
}

function handleDragOver(event: DragEvent, index: number) {
  event.preventDefault();
  if (draggingIndex.value !== null && draggingIndex.value !== index) {
    dragOverIndex.value = index;
  }
}

function handleDragLeave() {
  dragOverIndex.value = null;
}

function handleDrop(targetIndex: number) {
  if (draggingIndex.value === null || draggingIndex.value === targetIndex) {
    draggingIndex.value = null;
    dragOverIndex.value = null;
    return;
  }

  const newSegments = [...localSegments.value];
  const removed = newSegments.splice(draggingIndex.value, 1);
  const movedSegment = removed[0];
  if (movedSegment) {
    newSegments.splice(targetIndex, 0, movedSegment);
  }
  localSegments.value = newSegments;

  draggingIndex.value = null;
  dragOverIndex.value = null;
}

function handleDragEnd() {
  draggingIndex.value = null;
  dragOverIndex.value = null;
}

defineExpose({
  hasReorderChanges,
  currentSegmentIds,
});
</script>

<template>
  <div class="space-y-2">
    <div
      v-for="(segment, index) in localSegments"
      :key="segment.id"
    >
      <SegmentConnector v-if="index > 0" type="or" />

      <div
        draggable="true"
        :class="[
          'transition-transform',
          dragOverIndex === index && draggingIndex !== index && 'ring-2 ring-primary ring-offset-2',
        ]"
        @dragstart="handleDragStart(index)"
        @dragover="(e) => handleDragOver(e, index)"
        @dragleave="handleDragLeave"
        @drop="handleDrop(index)"
        @dragend="handleDragEnd"
      >
        <SegmentCard
          :segment="segment"
          :index="index"
          :total="localSegments.length"
          :variants="variants"
          :loading="loading"
          :saving-segment="savingSegmentId === segment.id"
          :is-dragging="draggingIndex === index"
          @move-up="moveSegmentUp(index)"
          @move-down="moveSegmentDown(index)"
          @save="(data) => emit('update-segment', segment.id, data)"
          @delete="emit('delete-segment', segment.id)"
          @add-constraint="(data) => emit('add-constraint', segment.id, data)"
          @update-constraint="(constraintId, data) => emit('update-constraint', segment.id, constraintId, data)"
          @delete-constraint="(constraintId) => emit('delete-constraint', segment.id, constraintId)"
          @save-distributions="(distributions) => emit('save-distributions', segment.id, distributions)"
        />
      </div>
    </div>

    <SegmentConnector v-if="localSegments.length > 0" type="or" />

    <div class="p-4 border rounded-lg bg-muted/50 text-center text-muted-foreground">
      <span class="text-sm">
        Default: No variant returned (or add a catch-all segment above)
      </span>
    </div>
  </div>
</template>
