<script setup lang="ts">
import { TooltipProvider } from '@/components/ui/tooltip';
import AppSidebar from './AppSidebar.vue';
import AppHeader from './AppHeader.vue';
</script>

<template>
  <TooltipProvider :delay-duration="200">
    <div class="flex h-screen bg-background">
      <AppSidebar />
      <div class="flex flex-1 flex-col overflow-hidden">
        <AppHeader />
        <main class="flex-1 overflow-auto p-6">
          <slot />
        </main>
      </div>
    </div>
  </TooltipProvider>
</template>
