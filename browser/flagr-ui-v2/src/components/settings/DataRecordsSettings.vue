<script setup lang="ts">
import { ref, watch } from 'vue';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { useToast } from '@/composables/useToast';
import type { Flag } from '@/types';

const props = defineProps<{
  flag: Flag;
}>();

const store = useFlagDetailStore();
const { success, error } = useToast();
const isUpdating = ref(false);

const localEnabled = ref(props.flag.dataRecordsEnabled);

watch(
  () => props.flag.dataRecordsEnabled,
  (newValue) => {
    localEnabled.value = newValue;
  }
);

async function toggleDataRecords(checked: boolean) {
  isUpdating.value = true;
  try {
    await store.updateFlag({ dataRecordsEnabled: checked });
    localEnabled.value = checked;
    success({
      title: 'Data records updated',
      description: checked ? 'Data records enabled' : 'Data records disabled',
    });
  } catch (e) {
    localEnabled.value = !checked;
    error({
      title: 'Failed to update',
      description: e instanceof Error ? e.message : 'Could not update data records setting',
    });
  } finally {
    isUpdating.value = false;
  }
}
</script>

<template>
  <div class="space-y-4">
    <div>
      <h3 class="text-lg font-medium">Data Records</h3>
      <p class="text-sm text-muted-foreground">
        Control whether flag evaluations are logged to the data pipeline (Kafka, Kinesis, Pubsub)
      </p>
    </div>

    <div class="flex items-center justify-between rounded-lg border p-4">
      <div class="space-y-0.5">
        <Label>Enable Data Records</Label>
        <p class="text-sm text-muted-foreground">
          When enabled, all evaluations will be logged
        </p>
      </div>
      <Switch
        :model-value="localEnabled"
        :disabled="isUpdating"
        @update:model-value="toggleDataRecords"
        aria-label="Toggle data records logging"
      />
    </div>
  </div>
</template>
