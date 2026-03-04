<script setup lang="ts">
import { ref, computed } from 'vue';
import { diffJson } from 'diff';
import { Button } from '@/components/ui/button';

const props = defineProps<{
  oldFlag: Record<string, unknown>;
  newFlag: Record<string, unknown>;
}>();

const viewMode = ref<'inline' | 'split'>('inline');

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const diffHtml = computed(() => {
  const changes = diffJson(props.oldFlag, props.newFlag);
  
  if (changes.length === 1 && !changes[0]?.added && !changes[0]?.removed) {
    return 'No changes';
  }
  
  return changes.map(part => {
    const cssClass = part.added ? 'diff-added' : part.removed ? 'diff-removed' : 'diff-unchanged';
    const prefix = part.added ? '+' : part.removed ? '-' : ' ';
    const lines = part.value.split('\n').filter(l => l.length > 0);
    return lines.map(line => `<span class="${cssClass}">${prefix} ${escapeHtml(line)}</span>`).join('\n');
  }).join('\n');
});
</script>

<template>
  <div class="rounded border bg-muted/30 overflow-hidden">
    <div class="p-2 bg-muted border-b flex justify-between items-center">
      <span class="text-sm font-medium">Changes</span>
      <div class="flex gap-1">
        <Button
          variant="ghost"
          size="sm"
          @click="viewMode = 'inline'"
          :class="{ 'bg-background': viewMode === 'inline' }"
        >
          Inline
        </Button>
        <Button
          variant="ghost"
          size="sm"
          @click="viewMode = 'split'"
          :class="{ 'bg-background': viewMode === 'split' }"
        >
          Split
        </Button>
      </div>
    </div>
    
    <div class="p-4 overflow-auto max-h-96">
      <pre v-if="diffHtml === 'No changes'" class="text-muted-foreground text-sm">No changes</pre>
      <pre v-else v-html="diffHtml" class="text-sm font-mono whitespace-pre-wrap"></pre>
    </div>
  </div>
</template>

<style scoped>
:deep(.diff-added) {
  display: block;
  background-color: rgba(34, 197, 94, 0.15);
  color: rgb(34, 197, 94);
}
:deep(.diff-removed) {
  display: block;
  background-color: rgba(239, 68, 68, 0.15);
  color: rgb(239, 68, 68);
}
:deep(.diff-unchanged) {
  display: block;
  color: var(--muted-foreground);
}
</style>
