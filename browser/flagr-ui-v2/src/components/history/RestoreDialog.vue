<script setup lang="ts">
import { ref } from 'vue';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-vue-next';
import type { Snapshot } from '@/composables/useFlagHistory';

const props = defineProps<{
  snapshot: Snapshot;
}>();

const emit = defineEmits<{
  confirm: [];
}>();

const open = defineModel<boolean>('open');
const restoring = ref(false);

function formatTimestamp(ts: string): string {
  return new Date(ts).toLocaleString();
}

async function handleConfirm() {
  restoring.value = true;
  try {
    emit('confirm');
  } finally {
    restoring.value = false;
    open.value = false;
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Restore to Previous Version?</DialogTitle>
        <DialogDescription>
          This will restore the flag to its state from snapshot #{{ snapshot.id }}
          ({{ formatTimestamp(snapshot.updatedAt) }}).
        </DialogDescription>
      </DialogHeader>
      
      <Alert variant="destructive">
        <AlertTriangle class="h-4 w-4" />
        <AlertTitle>Warning</AlertTitle>
        <AlertDescription>
          This action will overwrite the current flag configuration. A new snapshot
          will be created with the restored state.
        </AlertDescription>
      </Alert>
      
      <DialogFooter>
        <Button variant="outline" @click="open = false">Cancel</Button>
        <Button @click="handleConfirm" :disabled="restoring">
          <span v-if="restoring">Restoring...</span>
          <span v-else>Restore</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
