<script setup lang="ts">
import { computed } from 'vue';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useUiStore } from '@/stores/ui';

const uiStore = useUiStore();

const SIDEBAR_DEFAULT_KEY = 'flagr-ui-sidebar-default-collapsed';

const sidebarDefaultCollapsed = computed({
  get: () => localStorage.getItem(SIDEBAR_DEFAULT_KEY) === 'true',
  set: (value: boolean) => {
    localStorage.setItem(SIDEBAR_DEFAULT_KEY, String(value));
  },
});

function setSidebarDefault(value: boolean) {
  sidebarDefaultCollapsed.value = value;
  if (value) {
    uiStore.collapseSidebar();
  } else {
    uiStore.expandSidebar();
  }
}
</script>

<template>
  <div class="space-y-4">
    <div>
      <h3 class="text-lg font-medium">Sidebar</h3>
      <p class="text-sm text-muted-foreground">Configure sidebar behavior</p>
    </div>

    <div class="flex items-center justify-between rounded-lg border p-4">
      <div class="space-y-0.5">
        <Label>Collapse sidebar by default</Label>
        <p class="text-sm text-muted-foreground">
          Start with the sidebar collapsed when opening Flagr
        </p>
      </div>
      <Switch
        :model-value="sidebarDefaultCollapsed"
        @update:model-value="setSidebarDefault"
        aria-label="Toggle default sidebar state"
      />
    </div>
  </div>
</template>
