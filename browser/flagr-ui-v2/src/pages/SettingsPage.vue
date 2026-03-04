<script setup lang="ts">
import { Separator } from '@/components/ui/separator';
import ThemeSettings from '@/components/settings/ThemeSettings.vue';
import SidebarSettings from '@/components/settings/SidebarSettings.vue';
import AppInfo from '@/components/settings/AppInfo.vue';
</script>

<template>
  <div class="max-w-2xl mx-auto py-8 px-6 space-y-8">
    <div>
      <h1 class="text-3xl font-bold">Settings</h1>
      <p class="text-muted-foreground mt-1">Manage your Flagr preferences</p>
    </div>

    <ThemeSettings />
    <Separator />
    <SidebarSettings />
    <Separator />
    <AppInfo />
  </div>
</template>
