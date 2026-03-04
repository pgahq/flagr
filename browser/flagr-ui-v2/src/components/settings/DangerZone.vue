<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { AlertTriangle, Trash2 } from 'lucide-vue-next';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { useFlagsStore } from '@/stores/flags';
import { useToast } from '@/composables/useToast';
import type { Flag } from '@/types';

const props = defineProps<{
  flag: Flag;
}>();

const router = useRouter();
const store = useFlagDetailStore();
const flagsStore = useFlagsStore();
const { success, error } = useToast();

const showDeleteDialog = ref(false);
const deleting = ref(false);

async function deleteFlag() {
  deleting.value = true;
  try {
    await store.deleteFlag();
    flagsStore.flags = flagsStore.flags.filter((f) => f.id !== props.flag.id);
    success({
      title: 'Flag deleted',
      description: `Flag "${props.flag.key}" has been moved to trash`,
    });
    showDeleteDialog.value = false;
    router.push('/');
  } catch (e) {
    error({
      title: 'Failed to delete',
      description: e instanceof Error ? e.message : 'Could not delete flag',
    });
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="space-y-4">
    <div>
      <h3 class="text-lg font-medium text-destructive">Danger Zone</h3>
      <p class="text-sm text-muted-foreground">
        Irreversible and destructive actions
      </p>
    </div>

    <Alert variant="destructive">
      <AlertTriangle class="h-4 w-4" />
      <AlertTitle>Delete this flag</AlertTitle>
      <AlertDescription>
        Once deleted, the flag will be moved to the trash. You can restore it
        later from the deleted flags list.
      </AlertDescription>
    </Alert>

    <Dialog v-model:open="showDeleteDialog">
      <DialogTrigger as-child>
        <Button variant="destructive">
          <Trash2 class="w-4 h-4 mr-2" />
          Delete Flag
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you sure?</DialogTitle>
          <DialogDescription>
            This will delete the flag "{{ flag.key }}". You can restore it from
            the deleted flags section.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" @click="showDeleteDialog = false">
            Cancel
          </Button>
          <Button variant="destructive" @click="deleteFlag" :disabled="deleting">
            {{ deleting ? 'Deleting...' : 'Delete Flag' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
