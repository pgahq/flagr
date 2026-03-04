<script setup lang="ts">
import { computed } from 'vue';
import { Sun, Moon, Monitor } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const { theme, cycleTheme } = useTheme();

const icon = computed(() => {
  switch (theme.value) {
    case 'light':
      return Sun;
    case 'dark':
      return Moon;
    case 'system':
    default:
      return Monitor;
  }
});

const label = computed(() => {
  switch (theme.value) {
    case 'light':
      return 'Light mode (click for dark)';
    case 'dark':
      return 'Dark mode (click for system)';
    case 'system':
    default:
      return 'System theme (click for light)';
  }
});
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button
        variant="ghost"
        size="icon"
        @click="cycleTheme"
        :aria-label="label"
      >
        <component :is="icon" class="h-5 w-5 text-foreground" />
      </Button>
    </TooltipTrigger>
    <TooltipContent side="bottom">
      <p>{{ label }}</p>
    </TooltipContent>
  </Tooltip>
</template>
