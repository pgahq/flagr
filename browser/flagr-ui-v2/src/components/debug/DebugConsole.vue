<script setup lang="ts">
import { ref } from 'vue';
import type { Flag } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EvaluationTab from './EvaluationTab.vue';
import BatchEvaluationTab from './BatchEvaluationTab.vue';
import RequestHistoryTab from './RequestHistoryTab.vue';

defineProps<{
  flag?: Flag;
}>();

const activeTab = ref('single');

function handleLoadRequest(type: 'single' | 'batch') {
  activeTab.value = type;
}
</script>

<template>
  <div class="flex flex-col h-full">
    <Tabs v-model="activeTab" class="flex-1 flex flex-col h-full">
      <div class="px-6 pt-4 shrink-0">
        <TabsList>
          <TabsTrigger value="single" class="px-4">Single Evaluation</TabsTrigger>
          <TabsTrigger value="batch" class="px-4">Batch Evaluation</TabsTrigger>
          <TabsTrigger value="history" class="px-4">History</TabsTrigger>
        </TabsList>
      </div>

      <div class="flex-1 overflow-hidden min-h-0">
        <TabsContent value="single" class="h-full m-0">
          <EvaluationTab :flag="flag" />
        </TabsContent>
        <TabsContent value="batch" class="h-full m-0">
          <BatchEvaluationTab :flag="flag" />
        </TabsContent>
        <TabsContent value="history" class="h-full m-0">
          <RequestHistoryTab @load-request="handleLoadRequest" />
        </TabsContent>
      </div>
    </Tabs>
  </div>
</template>
