<script setup lang="ts">
import { cn } from '@/lib/utils';

defineProps<{
  hasChanges: boolean;
  class?: string;
}>();
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-200"
    leave-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    leave-to-class="opacity-0"
  >
    <div
      v-if="hasChanges"
      :class="cn(
        'flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400',
        $props.class
      )"
    >
      <span class="relative flex h-2 w-2">
        <span
          class="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-75"
        />
        <span class="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
      </span>
      <span class="font-medium">Unsaved changes</span>
    </div>
  </Transition>
</template>
