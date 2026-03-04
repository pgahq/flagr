<script setup lang="ts">
import { ExternalLink } from 'lucide-vue-next';
import { Separator } from '@/components/ui/separator';

const version = import.meta.env.VITE_APP_VERSION || '1.0.0';
const apiUrl = import.meta.env.VITE_API_URL || '/api/v1';

const links = [
  {
    label: 'Documentation',
    href: 'https://openflagr.github.io/flagr',
  },
  {
    label: 'API Reference',
    href: 'https://openflagr.github.io/flagr/api_docs',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/openflagr/flagr',
  },
];
</script>

<template>
  <div class="space-y-4">
    <div>
      <h3 class="text-lg font-medium">About</h3>
    </div>

    <div class="rounded-lg border p-4 space-y-3">
      <div class="flex justify-between items-center">
        <span class="text-muted-foreground">Version</span>
        <span class="font-medium">{{ version }}</span>
      </div>
      <div class="flex justify-between items-center">
        <span class="text-muted-foreground">API Endpoint</span>
        <span class="text-sm font-mono bg-muted px-2 py-1 rounded">{{
          apiUrl
        }}</span>
      </div>
      <Separator class="my-3" />
      <div class="flex flex-wrap gap-4">
        <a
          v-for="link in links"
          :key="link.href"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex items-center gap-1 text-sm text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded"
        >
          {{ link.label }}
          <ExternalLink class="w-3 h-3" />
        </a>
      </div>
    </div>
  </div>
</template>
