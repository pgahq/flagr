<script setup lang="ts">
import { computed, type Component } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface Props {
  to: string;
  icon: Component;
  label: string;
  collapsed?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  collapsed: false,
});

const route = useRoute();

const isActive = computed(() => {
  if (props.to === '/') {
    return route.path === '/' || route.path.startsWith('/flags');
  }
  return route.path.startsWith(props.to);
});
</script>

<template>
  <Tooltip :disabled="!collapsed">
    <TooltipTrigger as-child>
      <RouterLink
        :to="to"
        :class="cn(
          'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none',
          'hover:bg-accent hover:text-accent-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isActive
            ? 'bg-primary/10 text-primary'
            : 'text-muted-foreground',
          collapsed && 'justify-center px-2'
        )"
      >
        <component
          :is="icon"
          :class="cn(
            'h-5 w-5 shrink-0',
            isActive ? 'text-primary' : 'text-muted-foreground'
          )"
        />
        <span
          v-if="!collapsed"
          :class="cn(
            'truncate transition-opacity duration-150 motion-reduce:transition-none',
            collapsed ? 'opacity-0 w-0' : 'opacity-100'
          )"
        >
          {{ label }}
        </span>
      </RouterLink>
    </TooltipTrigger>
    <TooltipContent v-if="collapsed" side="right">
      <p>{{ label }}</p>
    </TooltipContent>
  </Tooltip>
</template>
