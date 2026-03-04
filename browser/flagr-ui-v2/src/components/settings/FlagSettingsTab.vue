<script setup lang="ts">
import { Separator } from '@/components/ui/separator';
import DataRecordsSettings from './DataRecordsSettings.vue';
import EntityTypeSettings from './EntityTypeSettings.vue';
import DangerZone from './DangerZone.vue';
import type { Flag } from '@/types';

defineProps<{
  flag: Flag;
}>();
</script>

<template>
  <div class="space-y-8 max-w-2xl p-6">
    <DataRecordsSettings :flag="flag" />
    <Separator />
    <EntityTypeSettings :flag="flag" />
    <Separator />
    <DangerZone :flag="flag" />
  </div>
</template>
