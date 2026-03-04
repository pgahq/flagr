<script setup lang="ts">
import { RouterView } from 'vue-router';
import { Toaster } from '@/components/ui/sonner';
import AppShell from '@/components/layout/AppShell.vue';
import CommandPalette from '@/components/layout/CommandPalette.vue';
import { useCommandPalette } from '@/composables/useCommandPalette';

// Initialize the command palette composable to register keyboard shortcuts
useCommandPalette();
</script>

<template>
  <AppShell>
    <RouterView />
  </AppShell>
  <CommandPalette />
  <Toaster rich-colors />
</template>
