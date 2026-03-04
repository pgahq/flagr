<script setup lang="ts">
import { Power, PowerOff } from 'lucide-vue-next';

interface Props {
  enabled: boolean;
}

defineProps<Props>();
</script>

<template>
  <div
    :class="[
      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium',
      enabled
        ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
        : 'bg-muted text-muted-foreground',
    ]"
  >
    <component
      :is="enabled ? Power : PowerOff"
      class="h-3 w-3"
    />
    {{ enabled ? 'Enabled' : 'Disabled' }}
  </div>
</template>
