<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import {
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  Check,
  X,
  Loader2,
  FileJson,
} from 'lucide-vue-next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ConfirmDialog, JsonEditor } from '@/components/common';
import type { Variant } from '@/types';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { toast } from 'vue-sonner';

const props = defineProps<{
  variant: Variant;
  flagId: number;
}>();

const store = useFlagDetailStore();

const isExpanded = ref(false);
const isEditingKey = ref(false);
const editKey = ref('');
const isSavingKey = ref(false);
const isSavingAttachment = ref(false);
const isDeleting = ref(false);
const showDeleteDialog = ref(false);

const localAttachment = ref(
  JSON.stringify(props.variant.attachment || {}, null, 2)
);
const attachmentValid = ref(true);

const hasAttachment = computed(() => {
  const attachment = props.variant.attachment;
  return attachment && Object.keys(attachment).length > 0;
});

const attachmentHasChanges = computed(() => {
  try {
    const current = JSON.parse(localAttachment.value);
    const original = props.variant.attachment || {};
    return JSON.stringify(current) !== JSON.stringify(original);
  } catch {
    return false;
  }
});

watch(
  () => props.variant.attachment,
  (newAttachment) => {
    if (!isExpanded.value) {
      localAttachment.value = JSON.stringify(newAttachment || {}, null, 2);
    }
  }
);

function toggleExpanded() {
  isExpanded.value = !isExpanded.value;
}

function startEditKey() {
  isEditingKey.value = true;
  editKey.value = props.variant.key;
}

function cancelEditKey() {
  isEditingKey.value = false;
  editKey.value = '';
}

async function saveKey() {
  if (!editKey.value.trim()) {
    toast.error('Variant key cannot be empty');
    return;
  }

  if (editKey.value === props.variant.key) {
    cancelEditKey();
    return;
  }

  isSavingKey.value = true;
  try {
    await store.updateVariant(props.variant.id, { key: editKey.value.trim() });
    toast.success('Variant key updated');
    cancelEditKey();
  } catch (error) {
    toast.error('Failed to update variant key');
  } finally {
    isSavingKey.value = false;
  }
}

async function saveAttachment() {
  if (!attachmentValid.value) {
    toast.error('Please fix the JSON errors before saving');
    return;
  }

  if (!attachmentHasChanges.value) {
    return;
  }

  isSavingAttachment.value = true;
  try {
    const attachment = JSON.parse(localAttachment.value || '{}');
    await store.updateVariant(props.variant.id, { attachment });
    toast.success('Variant attachment updated');
  } catch (error) {
    toast.error('Failed to update variant attachment');
  } finally {
    isSavingAttachment.value = false;
  }
}

async function deleteVariant() {
  isDeleting.value = true;
  try {
    await store.deleteVariant(props.variant.id);
    toast.success('Variant deleted');
  } catch (error) {
    toast.error('Failed to delete variant');
  } finally {
    isDeleting.value = false;
    showDeleteDialog.value = false;
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    saveKey();
  } else if (event.key === 'Escape') {
    cancelEditKey();
  }
}
</script>

<template>
  <div class="border rounded-lg overflow-hidden">
    <div
      class="flex items-center justify-between px-4 py-3 bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors"
      @click="toggleExpanded"
    >
      <div class="flex items-center gap-3">
        <component
          :is="isExpanded ? ChevronDown : ChevronRight"
          class="h-4 w-4 text-muted-foreground"
        />
        <Badge variant="outline" class="font-mono text-xs">
          #{{ variant.id }}
        </Badge>
        
        <div v-if="isEditingKey" class="flex items-center gap-2" @click.stop>
          <Input
            v-model="editKey"
            class="h-7 w-40 font-mono text-sm"
            @keydown="handleKeyDown"
            autofocus
          />
          <Button
            size="icon"
            variant="ghost"
            class="h-7 w-7"
            :disabled="isSavingKey"
            @click="saveKey"
          >
            <Loader2 v-if="isSavingKey" class="h-3 w-3 animate-spin" />
            <Check v-else class="h-3 w-3 text-green-600" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            class="h-7 w-7"
            @click="cancelEditKey"
          >
            <X class="h-3 w-3 text-destructive" />
          </Button>
        </div>
        <div v-else class="flex items-center gap-2 group">
          <span class="font-medium font-mono">{{ variant.key }}</span>
          <Button
            size="icon"
            variant="ghost"
            class="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
            @click.stop="startEditKey"
          >
            <Pencil class="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <Badge v-if="hasAttachment" variant="secondary" class="text-xs">
          <FileJson class="mr-1 h-3 w-3" />
          Has Attachment
        </Badge>
        <Button
          size="icon"
          variant="ghost"
          class="h-7 w-7 text-destructive hover:text-destructive"
          @click.stop="showDeleteDialog = true"
        >
          <Trash2 class="h-4 w-4" />
          <span class="sr-only">Delete variant</span>
        </Button>
      </div>
    </div>

    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      leave-active-class="transition-all duration-150 ease-in"
      enter-from-class="opacity-0 max-h-0"
      leave-to-class="opacity-0 max-h-0"
      enter-to-class="opacity-100 max-h-[500px]"
      leave-from-class="opacity-100 max-h-[500px]"
    >
      <div v-if="isExpanded" class="border-t p-4 space-y-4 overflow-hidden">
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <Label class="text-muted-foreground">Attachment (JSON)</Label>
            <Button
              v-if="attachmentHasChanges"
              size="sm"
              :disabled="!attachmentValid || isSavingAttachment"
              @click="saveAttachment"
            >
              <Loader2 v-if="isSavingAttachment" class="mr-1 h-3 w-3 animate-spin" />
              Save Attachment
            </Button>
          </div>
          <JsonEditor
            v-model="localAttachment"
            :rows="6"
            placeholder='{"key": "value"}'
            @valid="attachmentValid = $event"
          />
          <p class="text-xs text-muted-foreground">
            Attach arbitrary JSON data to this variant. This data will be returned in evaluation responses.
          </p>
        </div>
      </div>
    </Transition>

    <ConfirmDialog
      v-model:open="showDeleteDialog"
      title="Delete Variant"
      :description="`Are you sure you want to delete variant '${variant.key}'? This may affect targeting rules that use this variant.`"
      confirm-text="Delete"
      :loading="isDeleting"
      variant="destructive"
      @confirm="deleteVariant"
    />
  </div>
</template>
