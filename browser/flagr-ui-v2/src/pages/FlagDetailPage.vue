<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { useFlagsStore } from '@/stores/flags';
import FlagHeader from '@/components/flag-detail/FlagHeader.vue';
import FlagTabs from '@/components/flag-detail/FlagTabs.vue';
import { LoadingState, ErrorBoundary } from '@/components/common';
import { toast } from 'vue-sonner';
import { api } from '@/services/api';

const route = useRoute();
const router = useRouter();
const store = useFlagDetailStore();
const flagsStore = useFlagsStore();

const flagId = computed(() => Number(route.params.flagId));
const activeTab = ref('overview');
const isSaving = ref(false);

async function loadFlag() {
  if (flagId.value) {
    await store.fetchFlag(flagId.value);
  }
}

async function handleSave() {
  if (!store.flag || !store.hasUnsavedChanges) return;

  isSaving.value = true;
  try {
    await store.saveFlag();
    toast.success('Flag saved successfully');
  } catch (error) {
    toast.error('Failed to save flag');
  } finally {
    isSaving.value = false;
  }
}

async function handleDuplicate() {
  if (!store.flag) return;

  try {
    const response = await api.post('/flags', {
      description: `${store.flag.description || store.flag.key} (copy)`,
    });
    const newFlag = response.data;

    for (const variant of store.flag.variants) {
      await api.post(`/flags/${newFlag.id}/variants`, {
        key: variant.key,
        attachment: variant.attachment,
      });
    }

    toast.success('Flag duplicated');
    await flagsStore.fetchFlags();
    router.push({ name: 'flag', params: { flagId: newFlag.id } });
  } catch (error) {
    toast.error('Failed to duplicate flag');
  }
}

function handleKeyboardShortcuts(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key === 's') {
    event.preventDefault();
    if (store.hasUnsavedChanges) {
      handleSave();
    }
  }
}

onBeforeRouteLeave((_to, _from, next) => {
  if (store.hasUnsavedChanges) {
    const confirmed = window.confirm(
      'You have unsaved changes. Are you sure you want to leave?'
    );
    if (!confirmed) {
      next(false);
      return;
    }
  }
  next();
});

onMounted(() => {
  loadFlag();
  window.addEventListener('keydown', handleKeyboardShortcuts);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyboardShortcuts);
  store.clearFlag();
});

watch(flagId, () => {
  loadFlag();
});

watch(
  () => store.hasUnsavedChanges,
  (hasChanges) => {
    if (hasChanges) {
      window.onbeforeunload = () => 'You have unsaved changes.';
    } else {
      window.onbeforeunload = null;
    }
  }
);

onUnmounted(() => {
  window.onbeforeunload = null;
});
</script>

<template>
  <div class="flex flex-col h-[calc(100vh-4rem)]">
    <ErrorBoundary>
      <div v-if="store.isLoading && !store.flag" class="flex-1 flex items-center justify-center">
        <LoadingState text="Loading flag details..." />
      </div>

      <div v-else-if="store.error" class="flex-1 flex items-center justify-center p-8">
        <div class="text-center space-y-4">
          <p class="text-destructive">{{ store.error.message }}</p>
          <button
            class="text-primary hover:underline"
            @click="loadFlag"
          >
            Try again
          </button>
        </div>
      </div>

      <template v-else-if="store.flag">
        <FlagHeader
          :flag="store.flag"
          :is-saving="isSaving"
          @save="handleSave"
          @duplicate="handleDuplicate"
        />
        <FlagTabs
          :flag="store.flag"
          v-model:active-tab="activeTab"
        />
      </template>

      <div v-else class="flex-1 flex items-center justify-center p-8">
        <div class="text-center space-y-4">
          <p class="text-muted-foreground">Flag not found</p>
          <RouterLink to="/" class="text-primary hover:underline">
            Back to flags
          </RouterLink>
        </div>
      </div>
    </ErrorBoundary>
  </div>
</template>
