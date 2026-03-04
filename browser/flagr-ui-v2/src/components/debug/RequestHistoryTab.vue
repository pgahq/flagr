<script setup lang="ts">
import { useDebugHistory } from '@/composables/useDebugHistory';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2 } from 'lucide-vue-next';

const emit = defineEmits<{
  loadRequest: [type: 'single' | 'batch'];
}>();

const { history, clearHistory, loadRequest } = useDebugHistory();

function formatTimestamp(ts: number) {
  return new Date(ts).toLocaleTimeString();
}

function handleLoadRequest(item: (typeof history.value)[0]) {
  loadRequest(item);
  emit('loadRequest', item.type);
}
</script>

<template>
  <div class="h-full flex flex-col p-4">
    <div class="flex items-center justify-between mb-4">
      <Label>Request History</Label>
      <Button
        variant="ghost"
        size="sm"
        @click="clearHistory"
        :disabled="!history.length"
      >
        <Trash2 class="w-4 h-4 mr-2" />
        Clear
      </Button>
    </div>

    <ScrollArea class="flex-1">
      <div
        v-if="!history.length"
        class="text-center text-muted-foreground py-8"
      >
        No requests yet. Evaluation requests will appear here.
      </div>

      <div v-else class="space-y-2">
        <Card
          v-for="(item, index) in history"
          :key="index"
          class="cursor-pointer hover:bg-muted/50 transition-colors"
          @click="handleLoadRequest(item)"
        >
          <CardContent class="p-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <Badge :variant="item.success ? 'default' : 'destructive'">
                  {{ item.type }}
                </Badge>
                <span class="text-sm text-muted-foreground">
                  {{ formatTimestamp(item.timestamp) }}
                </span>
              </div>
              <span class="text-sm font-mono">
                {{ item.flagKey || (item.flagId ? `Flag #${item.flagId}` : 'N/A') }}
              </span>
            </div>
            <div v-if="item.error" class="mt-2 text-xs text-destructive truncate">
              {{ item.error }}
            </div>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  </div>
</template>
