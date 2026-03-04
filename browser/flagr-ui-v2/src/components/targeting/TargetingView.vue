<script setup lang="ts">
import { ref, computed } from 'vue';
import type { ConstraintOperator } from '@/types';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { useToast } from '@/composables/useToast';
import { Button } from '@/components/ui/button';
import { Plus, Info, Save, Loader2 } from 'lucide-vue-next';
import { Alert, AlertDescription } from '@/components/ui/alert';
import SegmentsList from './SegmentsList.vue';
import CreateSegmentDialog from './CreateSegmentDialog.vue';

const store = useFlagDetailStore();
const { success, error } = useToast();

const showCreateDialog = ref(false);
const isLoading = ref(false);
const savingSegmentId = ref<number | null>(null);
const isReordering = ref(false);
const segmentsListRef = ref<InstanceType<typeof SegmentsList> | null>(null);

const segments = computed(() => store.segments);
const variants = computed(() => store.variants);
const hasReorderChanges = computed(() => segmentsListRef.value?.hasReorderChanges ?? false);

async function handleCreateSegment(data: { description: string; rolloutPercent: number }) {
  if (!store.flag) return;

  isLoading.value = true;
  try {
    await store.createSegment(data);
    showCreateDialog.value = false;
    success({ title: 'Segment created', description: 'The segment has been created successfully.' });
  } catch (e) {
    error({ title: 'Failed to create segment', description: (e as Error).message });
  } finally {
    isLoading.value = false;
  }
}

async function handleSaveReorder() {
  if (!store.flag || !segmentsListRef.value) return;

  const segmentIds = segmentsListRef.value.currentSegmentIds;
  if (!segmentIds || segmentIds.length === 0) return;

  isReordering.value = true;
  try {
    await store.reorderSegments(segmentIds);
    success({ title: 'Segments reordered', description: 'The segment order has been saved.' });
  } catch (e) {
    error({ title: 'Failed to reorder segments', description: (e as Error).message });
  } finally {
    isReordering.value = false;
  }
}

async function handleUpdateSegment(segmentId: number, data: { description: string; rolloutPercent: number }) {
  if (!store.flag) return;

  savingSegmentId.value = segmentId;
  try {
    await store.updateSegment(segmentId, data);
    success({ title: 'Segment saved', description: 'Segment settings have been saved successfully.' });
  } catch (e) {
    error({ title: 'Failed to save segment', description: (e as Error).message });
  } finally {
    savingSegmentId.value = null;
  }
}

async function handleDeleteSegment(segmentId: number) {
  if (!store.flag) return;

  isLoading.value = true;
  try {
    await store.deleteSegment(segmentId);
    success({ title: 'Segment deleted', description: 'The segment has been deleted successfully.' });
  } catch (e) {
    error({ title: 'Failed to delete segment', description: (e as Error).message });
  } finally {
    isLoading.value = false;
  }
}

async function handleAddConstraint(
  segmentId: number,
  data: { property: string; operator: ConstraintOperator; value: string }
) {
  if (!store.flag) return;

  isLoading.value = true;
  try {
    await store.createConstraint(segmentId, data);
    success({ title: 'Constraint added', description: 'The constraint has been added successfully.' });
  } catch (e) {
    error({ title: 'Failed to add constraint', description: (e as Error).message });
  } finally {
    isLoading.value = false;
  }
}

async function handleUpdateConstraint(
  segmentId: number,
  constraintId: number,
  data: { property: string; operator: ConstraintOperator; value: string }
) {
  if (!store.flag) return;

  isLoading.value = true;
  try {
    await store.updateConstraint(segmentId, constraintId, data);
    success({ title: 'Constraint updated', description: 'The constraint has been updated successfully.' });
  } catch (e) {
    error({ title: 'Failed to update constraint', description: (e as Error).message });
  } finally {
    isLoading.value = false;
  }
}

async function handleDeleteConstraint(segmentId: number, constraintId: number) {
  if (!store.flag) return;

  isLoading.value = true;
  try {
    await store.deleteConstraint(segmentId, constraintId);
    success({ title: 'Constraint deleted', description: 'The constraint has been deleted successfully.' });
  } catch (e) {
    error({ title: 'Failed to delete constraint', description: (e as Error).message });
  } finally {
    isLoading.value = false;
  }
}

async function handleSaveDistributions(
  segmentId: number,
  distributions: Array<{ variantID: number; percent: number }>
) {
  if (!store.flag) return;

  isLoading.value = true;
  try {
    await store.updateDistributions(segmentId, { distributions });
    success({ title: 'Distribution saved', description: 'The distribution has been saved successfully.' });
  } catch (e) {
    error({ title: 'Failed to save distribution', description: (e as Error).message });
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h3 class="text-lg font-semibold">Targeting Rules</h3>
        <p class="text-sm text-muted-foreground mt-1">
          Define which users receive which variants.
        </p>
      </div>
      <div class="flex gap-2">
        <Button
          v-if="hasReorderChanges"
          variant="secondary"
          :disabled="isReordering"
          @click="handleSaveReorder"
        >
          <Loader2 v-if="isReordering" class="w-4 h-4 mr-2 animate-spin" />
          <Save v-else class="w-4 h-4 mr-2" />
          Save Order
        </Button>
        <Button 
          :disabled="variants.length === 0"
          @click="showCreateDialog = true"
        >
          <Plus class="w-4 h-4 mr-2" />
          New Segment
        </Button>
      </div>
    </div>

    <Alert>
      <Info class="h-4 w-4" />
      <AlertDescription>
        Users are evaluated against segments in order (top to bottom). The first matching segment
        determines the variant distribution. Within each segment, <strong>all constraints must match</strong> (AND logic).
        <span v-if="segments.length > 1" class="block mt-1 text-xs">
          Drag and drop segments to reorder them.
        </span>
      </AlertDescription>
    </Alert>

    <div
      v-if="variants.length === 0"
      class="p-8 border rounded-lg bg-muted/30 text-center"
    >
      <p class="text-muted-foreground mb-4">
        No variants defined. Create at least one variant before setting up targeting rules.
      </p>
      <Button variant="outline" disabled>
        Create a variant first
      </Button>
    </div>

    <template v-else>
      <SegmentsList
        ref="segmentsListRef"
        :segments="segments"
        :variants="variants"
        :loading="isLoading"
        :saving-segment-id="savingSegmentId"
        @update-segment="handleUpdateSegment"
        @delete-segment="handleDeleteSegment"
        @add-constraint="handleAddConstraint"
        @update-constraint="handleUpdateConstraint"
        @delete-constraint="handleDeleteConstraint"
        @save-distributions="handleSaveDistributions"
      />
    </template>

    <CreateSegmentDialog
      v-model:open="showCreateDialog"
      :loading="isLoading"
      @create="handleCreateSegment"
    />
  </div>
</template>
