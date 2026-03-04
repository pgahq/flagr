<script setup lang="ts">
import { ref, watch } from 'vue';
import { Loader2, RotateCcw, Trash2 } from 'lucide-vue-next';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useFlagsStore } from '@/stores/flags';
import { useToast } from '@/composables/useToast';

interface Props {
  open: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
}>();

const flagsStore = useFlagsStore();
const { success, error } = useToast();

const hasLoaded = ref(false);
const restoringId = ref<number | null>(null);
const confirmRestoreId = ref<number | null>(null);

watch(() => props.open, async (open) => {
  if (open && !hasLoaded.value) {
    try {
      await flagsStore.fetchDeletedFlags();
      hasLoaded.value = true;
    } catch (err) {
      error({
        title: 'Error',
        description: 'Failed to load deleted flags',
      });
    }
  }
});

function formatDate(input: string): string {
  if (!input) return '-';
  return input.split('.')[0]?.replace('T', ' ') ?? '-';
}

function openRestoreConfirm(flagId: number) {
  confirmRestoreId.value = flagId;
}

function closeRestoreConfirm() {
  confirmRestoreId.value = null;
}

async function restoreFlag() {
  if (confirmRestoreId.value === null || restoringId.value !== null) return;

  const flagId = confirmRestoreId.value;
  restoringId.value = flagId;
  
  try {
    const flag = await flagsStore.restoreFlag(flagId);
    success({
      title: 'Flag Restored',
      description: `Flag "${flag.key}" has been restored`,
    });
    closeRestoreConfirm();
  } catch (err) {
    error({
      title: 'Error',
      description: err instanceof Error ? err.message : 'Failed to restore flag',
    });
  } finally {
    restoringId.value = null;
  }
}

function getFlagToRestoreDescription() {
  const flag = flagsStore.deletedFlags.find(f => f.id === confirmRestoreId.value);
  return flag?.description || flag?.key || 'this flag';
}
</script>

<template>
  <Sheet :open="props.open" @update:open="emit('update:open', $event)">
    <SheetContent side="right" class="w-full sm:max-w-2xl overflow-y-auto">
      <SheetHeader>
        <SheetTitle class="flex items-center gap-2">
          <Trash2 class="h-5 w-5" />
          Deleted Flags
        </SheetTitle>
        <SheetDescription>
          View and restore previously deleted flags.
        </SheetDescription>
      </SheetHeader>

      <div class="mt-6">
        <div v-if="flagsStore.isLoadingDeleted" class="flex items-center justify-center py-8">
          <Loader2 class="h-6 w-6 animate-spin text-muted-foreground" />
        </div>

        <div v-else-if="flagsStore.deletedFlags.length === 0" class="text-center py-8">
          <Trash2 class="mx-auto h-12 w-12 text-muted-foreground/50" />
          <p class="mt-2 text-muted-foreground">No deleted flags found</p>
        </div>

        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="w-[60px]">ID</TableHead>
              <TableHead>Description</TableHead>
              <TableHead class="w-[100px]">Tags</TableHead>
              <TableHead class="w-[140px]">Deleted At</TableHead>
              <TableHead class="w-[100px]">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="flag in flagsStore.deletedFlags" :key="flag.id">
              <TableCell class="font-mono text-sm">{{ flag.id }}</TableCell>
              <TableCell class="max-w-[200px] truncate">
                {{ flag.description || '-' }}
              </TableCell>
              <TableCell>
                <div class="flex flex-wrap gap-1">
                  <Badge
                    v-for="tag in flag.tags.slice(0, 2)"
                    :key="tag.id"
                    variant="outline"
                    class="text-xs"
                  >
                    {{ tag.value }}
                  </Badge>
                  <Badge
                    v-if="flag.tags.length > 2"
                    variant="outline"
                    class="text-xs"
                  >
                    +{{ flag.tags.length - 2 }}
                  </Badge>
                </div>
              </TableCell>
              <TableCell class="text-sm text-muted-foreground whitespace-nowrap">
                {{ formatDate(flag.updatedAt) }}
              </TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  :disabled="restoringId === flag.id"
                  @click="openRestoreConfirm(flag.id)"
                >
                  <Loader2 v-if="restoringId === flag.id" class="mr-1 h-3 w-3 animate-spin" />
                  <RotateCcw v-else class="mr-1 h-3 w-3" />
                  Restore
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </SheetContent>
  </Sheet>

  <Dialog :open="confirmRestoreId !== null" @update:open="(open: boolean) => !open && closeRestoreConfirm()">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Restore Flag?</DialogTitle>
        <DialogDescription>
          Are you sure you want to restore flag "{{ getFlagToRestoreDescription() }}"?
          The flag will be added back to your active flags.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="outline" @click="closeRestoreConfirm">Cancel</Button>
        <Button @click="restoreFlag" :disabled="restoringId !== null">
          <Loader2 v-if="restoringId !== null" class="mr-2 h-4 w-4 animate-spin" />
          Restore Flag
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
