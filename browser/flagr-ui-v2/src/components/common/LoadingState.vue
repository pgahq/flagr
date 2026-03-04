<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-vue-next';

defineProps<{
  variant?: 'spinner' | 'skeleton';
  skeletonCount?: number;
  skeletonHeight?: string;
  text?: string;
}>();
</script>

<template>
  <div
    v-if="variant === 'skeleton'"
    class="space-y-3"
  >
    <Skeleton
      v-for="i in (skeletonCount ?? 3)"
      :key="i"
      class="w-full"
      :style="{ height: skeletonHeight ?? '1.5rem' }"
    />
  </div>
  <div
    v-else
    class="flex flex-col items-center justify-center py-12"
  >
    <Loader2 class="h-8 w-8 animate-spin text-primary" />
    <p
      v-if="text"
      class="mt-3 text-sm text-muted-foreground"
    >
      {{ text }}
    </p>
  </div>
</template>
