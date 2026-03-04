<script setup lang="ts">
import { ref } from 'vue';
import { Switch } from '@/components/ui/switch';
import { useFlagsStore } from '@/stores/flags';
import { useToast } from '@/composables/useToast';

interface Props {
  flagId: number;
  enabled: boolean;
}

const props = defineProps<Props>();

const flagsStore = useFlagsStore();
const { success, error } = useToast();
const isToggling = ref(false);

async function handleToggle(newValue: boolean) {
  if (isToggling.value) return;
  
  isToggling.value = true;
  try {
    await flagsStore.toggleFlagEnabled(props.flagId, newValue);
    success({
      title: 'Flag Updated',
      description: `Flag has been ${newValue ? 'enabled' : 'disabled'}`,
    });
  } catch (err) {
    error({
      title: 'Error',
      description: err instanceof Error ? err.message : 'Failed to update flag',
    });
  } finally {
    isToggling.value = false;
  }
}
</script>

<template>
  <div
    class="flex items-center"
    @click.stop
  >
    <Switch
      :model-value="enabled"
      :disabled="isToggling"
      @update:model-value="handleToggle"
    />
  </div>
</template>
