<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { Flag, Terminal, Settings, PanelLeftClose, PanelLeft } from 'lucide-vue-next';
import { useUiStore } from '@/stores/ui';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import SidebarItem from './SidebarItem.vue';

const uiStore = useUiStore();

const isCollapsed = computed(() => uiStore.sidebarCollapsed);

const navigationItems = [
  { to: '/', icon: Flag, label: 'Flags' },
  { to: '/debug', icon: Terminal, label: 'Debug Console' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const MOBILE_BREAKPOINT = 768;

function checkMobileCollapse() {
  if (typeof window !== 'undefined' && window.innerWidth < MOBILE_BREAKPOINT) {
    uiStore.collapseSidebar();
  }
}

onMounted(() => {
  checkMobileCollapse();
  window.addEventListener('resize', checkMobileCollapse);
});

onUnmounted(() => {
  window.removeEventListener('resize', checkMobileCollapse);
});
</script>

<template>
  <aside
    :class="cn(
      'flex h-full flex-col border-r border-border bg-card transition-[width] duration-200 motion-reduce:transition-none',
      isCollapsed ? 'w-16' : 'w-60'
    )"
  >
    <div
      :class="cn(
        'flex h-16 items-center border-b border-border px-4',
        isCollapsed && 'justify-center px-2'
      )"
    >
      <div v-if="!isCollapsed" class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-md bg-primary flex items-center justify-center shrink-0">
          <span class="text-primary-foreground font-bold text-sm">F</span>
        </div>
        <span class="font-semibold text-lg text-foreground">Flagr</span>
      </div>
      <div v-else class="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
        <span class="text-primary-foreground font-bold text-sm">F</span>
      </div>
    </div>

    <nav class="flex-1 p-3 space-y-1">
      <SidebarItem
        v-for="item in navigationItems"
        :key="item.to"
        :to="item.to"
        :icon="item.icon"
        :label="item.label"
        :collapsed="isCollapsed"
      />
    </nav>

    <div
      :class="cn(
        'border-t border-border p-3',
        isCollapsed && 'flex justify-center'
      )"
    >
      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            variant="ghost"
            :size="isCollapsed ? 'icon' : 'sm'"
            @click="uiStore.toggleSidebar"
            :class="cn(!isCollapsed && 'w-full justify-start gap-2')"
          >
            <PanelLeftClose v-if="!isCollapsed" class="h-4 w-4" />
            <PanelLeft v-else class="h-4 w-4" />
            <span v-if="!isCollapsed">Collapse</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent :side="isCollapsed ? 'right' : 'top'">
          <p>{{ isCollapsed ? 'Expand sidebar (⌘\\)' : 'Collapse sidebar (⌘\\)' }}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  </aside>
</template>
