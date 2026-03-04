<script setup lang="ts">
import { computed } from 'vue';
import HistoryEntry, { type HistoryEntryData } from './HistoryEntry.vue';
import type { Snapshot } from '@/composables/useFlagHistory';

const props = defineProps<{
  snapshots: Snapshot[];
}>();

const emit = defineEmits<{
  restore: [snapshotId: number];
}>();

const entries = computed<HistoryEntryData[]>(() => {
  const result: HistoryEntryData[] = [];
  for (let i = 0; i < props.snapshots.length; i++) {
    const snapshot = props.snapshots[i];
    if (!snapshot) continue;
    result.push({
      newSnapshot: snapshot,
      oldSnapshot: props.snapshots[i + 1] ?? null,
      timestamp: snapshot.updatedAt,
      updatedBy: snapshot.updatedBy || 'Unknown',
    });
  }
  return result;
});

function handleRestore(snapshotId: number) {
  emit('restore', snapshotId);
}
</script>

<template>
  <div class="relative">
    <div class="absolute left-4 top-0 bottom-0 w-0.5 bg-border"></div>
    
    <div class="space-y-6">
      <HistoryEntry
        v-for="(entry, index) in entries"
        :key="entry.newSnapshot.id"
        :entry="entry"
        :is-latest="index === 0"
        @restore="handleRestore"
      />
    </div>
  </div>
</template>
