<script setup lang="ts">
import { Flag, Search, Plus } from 'lucide-vue-next';
import { Button } from '@/components/ui/button';

interface Props {
  hasFilters?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  hasFilters: false,
});

const emit = defineEmits<{
  (e: 'create'): void;
  (e: 'clearFilters'): void;
}>();
</script>

<template>
  <div class="flex flex-col items-center justify-center py-16 text-center">
    <div class="rounded-full bg-muted p-4 mb-4">
      <Search v-if="props.hasFilters" class="h-8 w-8 text-muted-foreground" />
      <Flag v-else class="h-8 w-8 text-muted-foreground" />
    </div>

    <template v-if="props.hasFilters">
      <h3 class="text-lg font-semibold">No flags found</h3>
      <p class="text-muted-foreground mt-1 max-w-sm">
        No flags match your current filters. Try adjusting your search or filter criteria.
      </p>
      <Button variant="outline" class="mt-4" @click="emit('clearFilters')">
        Clear Filters
      </Button>
    </template>

    <template v-else>
      <h3 class="text-lg font-semibold">No feature flags yet</h3>
      <p class="text-muted-foreground mt-1 max-w-sm">
        Create your first feature flag to start controlling feature rollouts and experiments.
      </p>
      <Button class="mt-4" @click="emit('create')">
        <Plus class="mr-2 h-4 w-4" />
        Create Flag
      </Button>
    </template>
  </div>
</template>
