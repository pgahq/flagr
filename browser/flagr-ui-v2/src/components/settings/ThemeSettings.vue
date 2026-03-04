<script setup lang="ts">
import { Sun, Moon, Monitor } from 'lucide-vue-next';
import { Card, CardContent } from '@/components/ui/card';
import { useTheme } from '@/composables/useTheme';
import type { Theme } from '@/stores/ui';

const { theme, setTheme } = useTheme();

const themeOptions: Array<{ value: Theme; label: string; icon: typeof Sun }> = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];
</script>

<template>
  <div class="space-y-4">
    <div>
      <h3 class="text-lg font-medium">Appearance</h3>
      <p class="text-sm text-muted-foreground">
        Customize how Flagr looks on your device
      </p>
    </div>

    <div class="grid grid-cols-3 gap-4">
      <Card
        v-for="option in themeOptions"
        :key="option.value"
        class="cursor-pointer transition-all hover:border-primary/50"
        :class="{ 'ring-2 ring-primary': theme === option.value }"
        @click="setTheme(option.value)"
        role="button"
        :aria-pressed="theme === option.value"
        :aria-label="`Set theme to ${option.label}`"
        tabindex="0"
        @keydown.enter="setTheme(option.value)"
        @keydown.space.prevent="setTheme(option.value)"
      >
        <CardContent class="p-4 text-center">
          <component :is="option.icon" class="w-6 h-6 mx-auto mb-2" />
          <span class="text-sm font-medium">{{ option.label }}</span>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
