<script setup lang="ts">
import { Search, BookOpen, FileCode } from 'lucide-vue-next';
import { useUiStore } from '@/stores/ui';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import ThemeToggle from './ThemeToggle.vue';
import Breadcrumb from './Breadcrumb.vue';

const uiStore = useUiStore();
const version = import.meta.env.VITE_APP_VERSION || '2.0.0';
</script>

<template>
  <header class="flex h-14 items-center justify-between border-b border-border bg-card px-4">
    <div class="flex items-center gap-4">
      <Breadcrumb />
    </div>

    <div class="flex items-center gap-2">
      <Tooltip>
        <TooltipTrigger as-child>
          <Button
            variant="outline"
            size="sm"
            class="hidden sm:flex items-center gap-2 text-muted-foreground"
            @click="uiStore.openCommandPalette"
          >
            <Search class="h-4 w-4" />
            <span class="text-xs">Search...</span>
            <kbd class="pointer-events-none ml-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
              <span class="text-xs">⌘</span>K
            </kbd>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Command palette (⌘K)</p>
        </TooltipContent>
      </Tooltip>

      <Button
        variant="ghost"
        size="icon"
        class="sm:hidden"
        @click="uiStore.openCommandPalette"
      >
        <Search class="h-5 w-5" />
      </Button>

      <div class="hidden md:flex items-center gap-1 border-l border-border pl-2">
        <Tooltip>
          <TooltipTrigger as-child>
            <Button
              variant="ghost"
              size="icon"
              as="a"
              href="https://openflagr.github.io/flagr/api_docs"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FileCode class="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>API Docs</p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger as-child>
            <Button
              variant="ghost"
              size="icon"
              as="a"
              href="https://openflagr.github.io/flagr/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <BookOpen class="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Documentation</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div class="border-l border-border pl-2">
        <ThemeToggle />
      </div>

      <div class="hidden sm:flex items-center">
        <span class="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
          v{{ version }}
        </span>
      </div>
    </div>
  </header>
</template>
