<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { Plus, Trash2, Loader2 } from 'lucide-vue-next';
import { Button } from '@/components/ui/button';
import FlagsTable from '@/components/flags/FlagsTable.vue';
import FlagsFilters from '@/components/flags/FlagsFilters.vue';
import CreateFlagDialog from '@/components/flags/CreateFlagDialog.vue';
import DeletedFlagsSheet from '@/components/flags/DeletedFlagsSheet.vue';
import BulkActionsBar from '@/components/flags/BulkActionsBar.vue';
import FlagsEmptyState from '@/components/flags/FlagsEmptyState.vue';
import { useFlagsStore } from '@/stores/flags';
import { useKeyboardNavigation } from '@/composables/useFlags';

const flagsStore = useFlagsStore();

const showCreateDialog = ref(false);
const showDeletedSheet = ref(false);

const hasFilters = computed(() => {
  return !!(flagsStore.searchQuery || flagsStore.statusFilter !== 'all' || flagsStore.tagFilter.length > 0);
});

const showEmptyState = computed(() => {
  return !flagsStore.isLoading && flagsStore.sortedFlags.length === 0;
});

function openCreateDialog() {
  showCreateDialog.value = true;
}

function clearFilters() {
  flagsStore.clearFilters();
}

function isInputFocused(): boolean {
  const activeElement = document.activeElement;
  if (!activeElement) return false;
  return (
    activeElement.tagName === 'INPUT' ||
    activeElement.tagName === 'TEXTAREA' ||
    activeElement.getAttribute('contenteditable') === 'true'
  );
}

useKeyboardNavigation(openCreateDialog, isInputFocused);

onMounted(() => {
  flagsStore.fetchFlags();
});
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-3xl font-bold text-foreground">Feature Flags</h1>
        <p class="text-muted-foreground mt-1">
          Manage your feature flags and experiments
        </p>
      </div>
      <Button @click="openCreateDialog">
        <Plus class="mr-2 h-4 w-4" />
        Create Flag
      </Button>
    </div>

    <div v-if="flagsStore.isLoading && flagsStore.flags.length === 0" class="flex items-center justify-center py-16">
      <Loader2 class="h-8 w-8 animate-spin text-muted-foreground" />
    </div>

    <template v-else>
      <FlagsFilters class="mb-6" />

      <FlagsEmptyState
        v-if="showEmptyState"
        :has-filters="hasFilters"
        @create="openCreateDialog"
        @clear-filters="clearFilters"
      />

      <div v-else class="rounded-md border">
        <FlagsTable />
      </div>

      <div class="mt-6 flex justify-end">
        <Button variant="ghost" @click="showDeletedSheet = true">
          <Trash2 class="mr-2 h-4 w-4" />
          View Deleted Flags
        </Button>
      </div>
    </template>

    <CreateFlagDialog v-model:open="showCreateDialog" />
    <DeletedFlagsSheet v-model:open="showDeletedSheet" />
    <BulkActionsBar />
  </div>
</template>
