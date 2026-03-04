<script setup lang="ts">
import type { Component } from 'vue';
import { Button } from '@/components/ui/button';

defineProps<{
  icon?: Component;
  title: string;
  description?: string;
  actionLabel?: string;
}>();

const emit = defineEmits<{
  action: [];
}>();
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div
      v-if="icon"
      class="mb-4 rounded-full bg-muted p-3"
    >
      <component
        :is="icon"
        class="h-8 w-8 text-muted-foreground"
      />
    </div>
    <h3 class="text-lg font-semibold text-foreground">
      {{ title }}
    </h3>
    <p
      v-if="description"
      class="mt-2 max-w-sm text-sm text-muted-foreground"
    >
      {{ description }}
    </p>
    <Button
      v-if="actionLabel"
      class="mt-4"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </Button>
  </div>
</template>
