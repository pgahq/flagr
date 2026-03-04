<script setup lang="ts">
import { ref } from 'vue';
import { X, Power, PowerOff, Loader2 } from 'lucide-vue-next';
import { Button } from '@/components/ui/button';
import { useFlagsStore } from '@/stores/flags';
import { useToast } from '@/composables/useToast';

const flagsStore = useFlagsStore();
const { success, error } = useToast();

const isProcessing = ref(false);
const processingAction = ref<'enable' | 'disable' | null>(null);

async function bulkEnable() {
  if (isProcessing.value) return;
  
  isProcessing.value = true;
  processingAction.value = 'enable';
  
  try {
    const ids = Array.from(flagsStore.selectedFlagIds);
    await flagsStore.bulkToggleEnabled(ids, true);
    success({
      title: 'Flags Enabled',
      description: `${ids.length} flag(s) have been enabled`,
    });
    flagsStore.clearSelection();
  } catch (err) {
    error({
      title: 'Error',
      description: err instanceof Error ? err.message : 'Failed to enable flags',
    });
  } finally {
    isProcessing.value = false;
    processingAction.value = null;
  }
}

async function bulkDisable() {
  if (isProcessing.value) return;
  
  isProcessing.value = true;
  processingAction.value = 'disable';
  
  try {
    const ids = Array.from(flagsStore.selectedFlagIds);
    await flagsStore.bulkToggleEnabled(ids, false);
    success({
      title: 'Flags Disabled',
      description: `${ids.length} flag(s) have been disabled`,
    });
    flagsStore.clearSelection();
  } catch (err) {
    error({
      title: 'Error',
      description: err instanceof Error ? err.message : 'Failed to disable flags',
    });
  } finally {
    isProcessing.value = false;
    processingAction.value = null;
  }
}

function clearSelection() {
  flagsStore.clearSelection();
}
</script>

<template>
  <div
    v-if="flagsStore.selectedFlagIds.size > 0"
    class="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 rounded-lg border bg-background px-4 py-3 shadow-lg"
  >
    <span class="text-sm font-medium">
      {{ flagsStore.selectedFlagIds.size }} flag(s) selected
    </span>

    <div class="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        :disabled="isProcessing"
        @click="bulkEnable"
      >
        <Loader2 v-if="processingAction === 'enable'" class="mr-1 h-4 w-4 animate-spin" />
        <Power v-else class="mr-1 h-4 w-4" />
        Enable
      </Button>

      <Button
        variant="outline"
        size="sm"
        :disabled="isProcessing"
        @click="bulkDisable"
      >
        <Loader2 v-if="processingAction === 'disable'" class="mr-1 h-4 w-4 animate-spin" />
        <PowerOff v-else class="mr-1 h-4 w-4" />
        Disable
      </Button>

      <Button
        variant="ghost"
        size="sm"
        :disabled="isProcessing"
        @click="clearSelection"
      >
        <X class="mr-1 h-4 w-4" />
        Clear
      </Button>
    </div>
  </div>
</template>
