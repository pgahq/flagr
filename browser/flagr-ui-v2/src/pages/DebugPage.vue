<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { DebugConsole } from '@/components/debug';
import { ChevronLeft } from 'lucide-vue-next';

const route = useRoute();
const flagStore = useFlagDetailStore();

const selectedFlag = computed(() => {
  const flagId = route.query.flagId;
  if (flagId && flagStore.flag?.id === Number(flagId)) {
    return flagStore.flag;
  }
  return undefined;
});

const flagId = computed(() => route.query.flagId as string | undefined);

onMounted(() => {
  const id = route.query.flagId;
  if (id) {
    flagStore.fetchFlag(Number(id));
  }
});
</script>

<template>
  <div class="h-full flex flex-col">
    <div class="border-b px-6 py-4 shrink-0">
      <div class="flex items-center gap-4 mb-2">
        <RouterLink
          to="/"
          class="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft class="w-5 h-5" />
        </RouterLink>
        <h1 class="text-2xl font-semibold">Debug Console</h1>
      </div>
      <p class="text-sm text-muted-foreground">
        Test flag evaluations with custom entity contexts
        <template v-if="flagId">
          <span class="mx-2">•</span>
          <span class="font-mono">
            Flag #{{ flagId }}
            <template v-if="selectedFlag?.key">
              ({{ selectedFlag.key }})
            </template>
          </span>
        </template>
      </p>
    </div>

    <div class="flex-1 overflow-hidden min-h-0">
      <DebugConsole :flag="selectedFlag" />
    </div>
  </div>
</template>
