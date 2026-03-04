<script setup lang="ts">
import type { Distribution } from '@/types';
import { Badge } from '@/components/ui/badge';

defineProps<{
  distribution: Distribution;
}>();

const colors = [
  'bg-primary',
  'bg-blue-500',
  'bg-green-500',
  'bg-amber-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-cyan-500',
  'bg-orange-500',
];

function getColorForVariant(index: number): string {
  return colors[index % colors.length] ?? 'bg-primary';
}
</script>

<template>
  <div class="flex items-center gap-3">
    <Badge variant="secondary" class="w-28 justify-center font-mono text-xs">
      {{ distribution.variantKey }}
    </Badge>
    <div class="flex-1 h-6 bg-muted rounded-full overflow-hidden">
      <div
        :class="[
          'h-full transition-all duration-300 rounded-full',
          getColorForVariant(distribution.variantID % colors.length),
        ]"
        :style="{ width: `${distribution.percent}%` }"
      ></div>
    </div>
    <span class="w-14 text-right text-sm font-mono tabular-nums">
      {{ distribution.percent.toFixed(0) }}%
    </span>
  </div>
</template>
