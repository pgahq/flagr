<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  MoreHorizontal,
  Copy,
  Trash2,
  Save,
  Loader2,
  Power,
  PowerOff,
  Bug,
  Pencil,
  Check,
  X,
} from 'lucide-vue-next';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/common';
import { DebugPanel } from '@/components/debug';
import UnsavedChangesIndicator from './UnsavedChangesIndicator.vue';
import type { Flag } from '@/types';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { toast } from 'vue-sonner';

const props = defineProps<{
  flag: Flag | null;
  isSaving?: boolean;
}>();

const emit = defineEmits<{
  save: [];
  duplicate: [];
}>();

const router = useRouter();
const store = useFlagDetailStore();

const showDeleteDialog = ref(false);
const showDebugPanel = ref(false);
const isDeleting = ref(false);
const isTogglingEnabled = ref(false);
const isEditingKey = ref(false);
const editKeyValue = ref('');

const isEnabled = computed(() => props.flag?.enabled ?? false);

function startEditKey() {
  if (!props.flag) return;
  editKeyValue.value = props.flag.key;
  isEditingKey.value = true;
}

function cancelEditKey() {
  isEditingKey.value = false;
  editKeyValue.value = '';
}

function saveKey() {
  if (!editKeyValue.value.trim()) {
    toast.error('Key cannot be empty');
    return;
  }

  store.updateFlagLocal({ key: editKeyValue.value });
  cancelEditKey();
}

function handleKeyKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    saveKey();
  } else if (event.key === 'Escape') {
    cancelEditKey();
  }
}

async function handleToggleEnabled(enabled: boolean) {
  if (!props.flag) return;

  isTogglingEnabled.value = true;
  try {
    await store.toggleEnabled(enabled);
    toast.success(enabled ? 'Flag enabled' : 'Flag disabled');
  } catch (error) {
    toast.error('Failed to toggle flag status');
  } finally {
    isTogglingEnabled.value = false;
  }
}

async function handleDelete() {
  if (!props.flag) return;

  isDeleting.value = true;
  try {
    await api.delete(`/flags/${props.flag.id}`);
    toast.success('Flag deleted');
    router.push('/');
  } catch (error) {
    toast.error('Failed to delete flag');
  } finally {
    isDeleting.value = false;
    showDeleteDialog.value = false;
  }
}

async function handleDuplicate() {
  emit('duplicate');
}

import { api } from '@/services/api';
</script>

<template>
  <div
    class="sticky top-0 z-10 bg-background border-b border-border px-6 py-4"
  >
    <div class="flex items-center justify-between gap-4">
      <div class="flex items-center gap-2 min-w-0">
        <div v-if="isEditingKey" class="flex items-center gap-2">
          <Input
            v-model="editKeyValue"
            class="font-mono text-lg h-8 w-64"
            @keydown="handleKeyKeydown"
            autofocus
          />
          <Button
            size="icon"
            variant="ghost"
            class="h-8 w-8"
            @click="saveKey"
          >
            <Check class="h-4 w-4 text-green-600" />
          </Button>
          <Button size="icon" variant="ghost" class="h-8 w-8" @click="cancelEditKey">
            <X class="h-4 w-4 text-destructive" />
          </Button>
        </div>
        <div v-else class="flex items-center gap-2 group">
          <h1
            class="text-xl font-semibold text-foreground truncate cursor-pointer hover:text-muted-foreground transition-colors"
            @dblclick="startEditKey"
          >
            {{ flag?.key || 'Loading...' }}
          </h1>
          <Button
            v-if="flag"
            size="icon"
            variant="ghost"
            class="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
            @click="startEditKey"
          >
            <Pencil class="h-3 w-3" />
          </Button>
        </div>
        <Badge variant="outline" class="font-mono text-xs shrink-0">
          #{{ flag?.id }}
        </Badge>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <UnsavedChangesIndicator :has-changes="store.hasUnsavedChanges" />

        <button
          :disabled="isTogglingEnabled || !flag"
          :class="[
            'flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors border cursor-pointer',
            'hover:opacity-80 active:opacity-70 disabled:opacity-50 disabled:cursor-not-allowed',
            isEnabled
              ? 'bg-emerald-500/10 border-emerald-500/20 dark:bg-emerald-500/15 dark:border-emerald-500/25'
              : 'bg-muted/50 border-border',
          ]"
          @click="handleToggleEnabled(!isEnabled)"
        >
          <component
            :is="isEnabled ? Power : PowerOff"
            :class="[
              'h-4 w-4',
              isEnabled
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-muted-foreground',
            ]"
          />
          <span
            :class="[
              'text-sm font-medium',
              isEnabled
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-muted-foreground',
            ]"
          >
            {{ isEnabled ? 'Enabled' : 'Disabled' }}
          </span>
        </button>

        <Button
          @click="emit('save')"
          :disabled="isSaving || !store.hasUnsavedChanges"
        >
          <Loader2 v-if="isSaving" class="mr-2 h-4 w-4 animate-spin" />
          <Save v-else class="mr-2 h-4 w-4" />
          Save Flag
        </Button>

        <Button variant="outline" @click="showDebugPanel = true">
          <Bug class="mr-2 h-4 w-4" />
          Test Evaluation
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger as-child>
            <Button variant="outline" size="icon">
              <MoreHorizontal class="h-4 w-4" />
              <span class="sr-only">More options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem @click="handleDuplicate">
              <Copy class="mr-2 h-4 w-4" />
              Duplicate Flag
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              class="text-destructive focus:text-destructive"
              @click="showDeleteDialog = true"
            >
              <Trash2 class="mr-2 h-4 w-4" />
              Delete Flag
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>

    <ConfirmDialog
      v-model:open="showDeleteDialog"
      title="Delete Flag"
      :description="`Are you sure you want to delete flag '${flag?.key}'? This action cannot be undone.`"
      confirm-text="Delete"
      :loading="isDeleting"
      variant="destructive"
      @confirm="handleDelete"
    />

    <DebugPanel v-model:open="showDebugPanel" :flag="flag ?? undefined" />
  </div>
</template>
