<script setup lang="ts">
import { ref, onErrorCaptured } from 'vue';
import { AlertCircle } from 'lucide-vue-next';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

defineProps<{
  fallbackTitle?: string;
  fallbackDescription?: string;
}>();

const emit = defineEmits<{
  retry: [];
}>();

const error = ref<Error | null>(null);

onErrorCaptured((err) => {
  error.value = err instanceof Error ? err : new Error(String(err));
  return false;
});

function handleRetry() {
  error.value = null;
  emit('retry');
}
</script>

<template>
  <slot v-if="!error" />
  <div
    v-else
    class="p-4"
  >
    <Alert variant="destructive">
      <AlertCircle class="h-4 w-4" />
      <AlertTitle>{{ fallbackTitle ?? 'Something went wrong' }}</AlertTitle>
      <AlertDescription>
        {{ fallbackDescription ?? error.message }}
      </AlertDescription>
    </Alert>
    <div class="mt-4 flex justify-center">
      <Button
        variant="outline"
        @click="handleRetry"
      >
        Try again
      </Button>
    </div>
  </div>
</template>
