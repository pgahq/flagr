<script setup lang="ts">
import { ref } from 'vue';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ChevronRight, History } from 'lucide-vue-next';
import DiffViewer from './DiffViewer.vue';
import RestoreDialog from './RestoreDialog.vue';
import type { Snapshot } from '@/composables/useFlagHistory';

export interface HistoryEntryData {
  newSnapshot: Snapshot;
  oldSnapshot: Snapshot | null;
  timestamp: string;
  updatedBy: string;
}

const props = defineProps<{
  entry: HistoryEntryData;
  isLatest: boolean;
}>();

const emit = defineEmits<{
  restore: [snapshotId: number];
}>();

const expanded = ref(false);
const showRestoreDialog = ref(false);

function formatTimestamp(ts: string): string {
  return new Date(ts).toLocaleString();
}

function handleRestore() {
  emit('restore', props.entry.newSnapshot.id);
}
</script>

<template>
  <div class="relative pl-10">
    <div
      class="absolute left-2.5 w-3 h-3 rounded-full border-2 border-background"
      :class="isLatest ? 'bg-primary' : 'bg-muted-foreground'"
    ></div>
    
    <Card>
      <CardHeader class="py-3 px-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-2 flex-wrap">
              <Badge variant="outline">Snapshot #{{ entry.newSnapshot.id }}</Badge>
              <template v-if="entry.oldSnapshot">
                <span class="text-muted-foreground">←</span>
                <Badge variant="outline" class="opacity-50">
                  #{{ entry.oldSnapshot.id }}
                </Badge>
              </template>
              <Badge v-else variant="secondary">Initial</Badge>
            </div>
          </div>
          <div class="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{{ formatTimestamp(entry.timestamp) }}</span>
            <span v-if="entry.updatedBy">by {{ entry.updatedBy }}</span>
          </div>
        </div>
      </CardHeader>
      
      <Collapsible v-model:open="expanded">
        <CollapsibleTrigger as-child>
          <Button variant="ghost" class="w-full justify-start px-4 py-2 h-auto rounded-none border-t">
            <ChevronRight
              class="w-4 h-4 mr-2 transition-transform"
              :class="{ 'rotate-90': expanded }"
            />
            {{ expanded ? 'Hide changes' : 'View changes' }}
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent class="pt-4">
            <DiffViewer
              :old-flag="(entry.oldSnapshot?.flag as unknown as Record<string, unknown>) ?? {}"
              :new-flag="(entry.newSnapshot.flag as unknown as Record<string, unknown>)"
            />
            
            <div class="mt-4 flex justify-end">
              <Button
                v-if="entry.oldSnapshot"
                variant="outline"
                size="sm"
                @click="showRestoreDialog = true"
              >
                <History class="w-4 h-4 mr-2" />
                Restore to this version
              </Button>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
    
    <RestoreDialog
      v-if="entry.newSnapshot"
      v-model:open="showRestoreDialog"
      :snapshot="entry.newSnapshot"
      @confirm="handleRestore"
    />
  </div>
</template>
