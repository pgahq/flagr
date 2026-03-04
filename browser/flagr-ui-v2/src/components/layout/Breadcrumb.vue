<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { ChevronRight, Home } from 'lucide-vue-next';
import { useFlagDetailStore } from '@/stores/flagDetail';

const route = useRoute();
const flagDetailStore = useFlagDetailStore();

interface BreadcrumbItem {
  label: string;
  to?: string;
}

const breadcrumbs = computed<BreadcrumbItem[]>(() => {
  const items: BreadcrumbItem[] = [
    { label: 'Flags', to: '/' },
  ];

  if (route.name === 'flag' && route.params.flagId) {
    const flagName = flagDetailStore.flag?.description || `Flag ${route.params.flagId}`;
    items.push({ label: flagName });
  }

  if (route.name === 'debug') {
    items.length = 0;
    items.push({ label: 'Debug Console' });
  }

  if (route.name === 'settings') {
    items.length = 0;
    items.push({ label: 'Settings' });
  }

  return items;
});

const showBreadcrumb = computed(() => {
  return breadcrumbs.value.length > 1 || route.name === 'flag';
});
</script>

<template>
  <nav
    v-if="showBreadcrumb"
    class="flex items-center text-sm text-muted-foreground"
    aria-label="Breadcrumb"
  >
    <ol class="flex items-center gap-1.5">
      <li class="flex items-center">
        <RouterLink
          to="/"
          class="flex items-center hover:text-foreground transition-colors"
        >
          <Home class="h-4 w-4" />
          <span class="sr-only">Home</span>
        </RouterLink>
      </li>
      <template v-for="(item, index) in breadcrumbs" :key="index">
        <li class="flex items-center text-muted-foreground/60">
          <ChevronRight class="h-3.5 w-3.5" />
        </li>
        <li>
          <RouterLink
            v-if="item.to && index < breadcrumbs.length - 1"
            :to="item.to"
            class="hover:text-foreground transition-colors"
          >
            {{ item.label }}
          </RouterLink>
          <span
            v-else
            class="text-muted-foreground max-w-[300px] truncate"
          >
            {{ item.label }}
          </span>
        </li>
      </template>
    </ol>
  </nav>
</template>
