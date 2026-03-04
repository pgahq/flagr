<script setup lang="ts">
defineProps<{
  type: 'or' | 'and';
}>();
</script>

<template>
  <div class="flex items-center justify-center py-2">
    <div class="flex-1 border-t border-dashed border-border"></div>
    <span
      :class="[
        'mx-4 px-2 py-0.5 text-xs font-medium rounded-full border',
        type === 'or'
          ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
          : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
      ]"
    >
      {{ type === 'or' ? 'OR' : 'AND' }}
    </span>
    <div class="flex-1 border-t border-dashed border-border"></div>
  </div>
</template>
