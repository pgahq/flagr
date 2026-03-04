<script setup lang="ts">
import { onMounted, toRef } from 'vue';
import { Button } from '@/components/ui/button';
import { LoadingState, EmptyState } from '@/components/common';
import { RefreshCw, Clock } from 'lucide-vue-next';
import HistoryTimeline from './HistoryTimeline.vue';
import { useFlagHistory } from '@/composables/useFlagHistory';

const props = defineProps<{
  flagId: number;
}>();

const { snapshots, loading, fetchSnapshots, restoreSnapshot } = useFlagHistory(toRef(props, 'flagId'));

onMounted(() => {
  fetchSnapshots();
});

async function handleRestore(snapshotId: number) {
  await restoreSnapshot(snapshotId);
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h3 class="text-lg font-medium">Change History</h3>
      <Button variant="outline" @click="fetchSnapshots" :disabled="loading">
        <RefreshCw class="w-4 h-4 mr-2" :class="{ 'animate-spin': loading }" />
        Refresh
      </Button>
    </div>
    
    <LoadingState v-if="loading && !snapshots.length" text="Loading history..." />
    
    <EmptyState
      v-else-if="!snapshots.length"
      :icon="Clock"
      title="No history yet"
      description="Changes to this flag will appear here"
    />
    
    <HistoryTimeline v-else :snapshots="snapshots" @restore="handleRestore" />
  </div>
</template>
