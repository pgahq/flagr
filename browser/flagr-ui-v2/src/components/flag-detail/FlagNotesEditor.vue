<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { Pencil } from 'lucide-vue-next';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import type { Flag } from '@/types';
import { useFlagDetailStore } from '@/stores/flagDetail';

const props = defineProps<{
  flag: Flag;
}>();

const store = useFlagDetailStore();

const isEditing = ref(false);
const localNotes = ref(props.flag.notes || '');

watch(
  () => props.flag.notes,
  (newNotes) => {
    if (!isEditing.value) {
      localNotes.value = newNotes || '';
    }
  }
);

const hasLocalChanges = computed(() => localNotes.value !== (props.flag.notes || ''));

const renderedMarkdown = computed(() => {
  if (!localNotes.value) return '<p class="text-muted-foreground italic">No notes</p>';
  return renderMarkdown(localNotes.value);
});

function renderMarkdown(text: string): string {
  let html = escapeHtml(text);

  html = html.replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold mt-4 mb-2">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>');

  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/`(.+?)`/g, '<code class="px-1 py-0.5 bg-muted rounded text-sm font-mono">$1</code>');

  html = html.replace(/^\- (.+)$/gm, '<li class="ml-4">$1</li>');
  html = html.replace(/(<li.*<\/li>\n?)+/g, '<ul class="list-disc my-2">$&</ul>');

  html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-primary hover:underline" target="_blank" rel="noopener noreferrer">$1</a>');

  html = html.replace(/\n\n/g, '</p><p class="my-2">');
  html = html.replace(/\n/g, '<br>');

  if (!html.startsWith('<h') && !html.startsWith('<ul')) {
    html = '<p class="my-2">' + html + '</p>';
  }

  return html;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function startEditing() {
  isEditing.value = true;
}

function cancelEditing() {
  isEditing.value = false;
  localNotes.value = props.flag.notes || '';
}

function applyNotes() {
  store.updateFlagLocal({ notes: localNotes.value });
  isEditing.value = false;
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    cancelEditing();
  }
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault();
    applyNotes();
  }
}
</script>

<template>
  <div class="border rounded-lg">
    <div class="flex items-center justify-between border-b px-3 py-2 bg-muted/50">
      <span class="text-sm font-medium">
        {{ isEditing ? 'Edit Notes' : 'Preview' }}
      </span>
      <div class="flex items-center gap-2">
        <Button
          v-if="!isEditing"
          size="sm"
          variant="ghost"
          @click="startEditing"
        >
          <Pencil class="mr-1 h-3 w-3" />
          Edit
        </Button>
        <template v-else>
          <Button size="sm" variant="ghost" @click="cancelEditing">
            Cancel
          </Button>
          <Button
            size="sm"
            @click="applyNotes"
            :disabled="!hasLocalChanges"
          >
            Done
          </Button>
        </template>
      </div>
    </div>

    <div class="p-3">
      <Textarea
        v-if="isEditing"
        v-model="localNotes"
        placeholder="Add notes about this flag (supports Markdown)..."
        :rows="8"
        class="font-mono text-sm resize-y"
        @keydown="handleKeyDown"
      />
      <div
        v-else
        class="prose prose-sm dark:prose-invert max-w-none min-h-[100px]"
        v-html="renderedMarkdown"
      />
    </div>

    <div v-if="isEditing" class="border-t px-3 py-2 text-xs text-muted-foreground">
      Supports Markdown: **bold**, *italic*, `code`, [links](url), # headers, - lists
    </div>
  </div>
</template>
