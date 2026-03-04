<script setup lang="ts">
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Settings, History, Target, FileText } from 'lucide-vue-next';
import FlagOverview from './FlagOverview.vue';
import TargetingView from '@/components/targeting/TargetingView.vue';
import HistoryView from '@/components/history/HistoryView.vue';
import FlagSettingsTab from '@/components/settings/FlagSettingsTab.vue';
import type { Flag } from '@/types';

defineProps<{
  flag: Flag | null;
}>();

const activeTab = defineModel<string>('activeTab', { default: 'overview' });
</script>

<template>
  <div class="flex-1 overflow-hidden">
    <Tabs v-model="activeTab" class="h-full flex flex-col">
      <div class="border-b border-border px-6">
        <TabsList class="h-12 bg-transparent p-0 gap-0">
          <TabsTrigger
            value="overview"
            class="relative h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4"
          >
            <FileText class="mr-2 h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="targeting"
            class="relative h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4"
          >
            <Target class="mr-2 h-4 w-4" />
            Targeting
          </TabsTrigger>
          <TabsTrigger
            value="history"
            class="relative h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4"
          >
            <History class="mr-2 h-4 w-4" />
            History
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            class="relative h-12 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4"
          >
            <Settings class="mr-2 h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>
      </div>

      <div class="flex-1 overflow-auto">
        <TabsContent value="overview" class="m-0 h-full">
          <FlagOverview :flag="flag" />
        </TabsContent>

        <TabsContent value="targeting" class="m-0 h-full">
          <div class="p-6">
            <TargetingView />
          </div>
        </TabsContent>

        <TabsContent value="history" class="m-0 h-full">
          <div class="p-6">
            <HistoryView v-if="flag" :flag-id="flag.id" />
          </div>
        </TabsContent>

        <TabsContent value="settings" class="m-0 h-full">
          <FlagSettingsTab v-if="flag" :flag="flag" />
        </TabsContent>
      </div>
    </Tabs>
  </div>
</template>
