<script setup lang="ts">
import { ref, watch } from 'vue';
import { Search, X, Filter } from 'lucide-vue-next';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFlagsStore, type FlagStatusFilter } from '@/stores/flags';

const flagsStore = useFlagsStore();

const localSearchQuery = ref(flagsStore.searchQuery);
let debounceTimeout: ReturnType<typeof setTimeout> | null = null;

watch(localSearchQuery, (newValue) => {
  if (debounceTimeout) {
    clearTimeout(debounceTimeout);
  }
  debounceTimeout = setTimeout(() => {
    flagsStore.setSearchQuery(newValue);
  }, 300);
});

watch(() => flagsStore.searchQuery, (newValue) => {
  if (localSearchQuery.value !== newValue) {
    localSearchQuery.value = newValue;
  }
});

function handleStatusChange(value: unknown) {
  if (typeof value === 'string' && value) {
    flagsStore.setStatusFilter(value as FlagStatusFilter);
  }
}

function toggleTag(tag: string) {
  const currentTags = [...flagsStore.tagFilter];
  const index = currentTags.indexOf(tag);
  if (index === -1) {
    currentTags.push(tag);
  } else {
    currentTags.splice(index, 1);
  }
  flagsStore.setTagFilter(currentTags);
}

function clearFilters() {
  localSearchQuery.value = '';
  flagsStore.clearFilters();
}

function hasActiveFilters() {
  return flagsStore.searchQuery || flagsStore.statusFilter !== 'all' || flagsStore.tagFilter.length > 0;
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div class="relative flex-1">
        <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          v-model="localSearchQuery"
          placeholder="Search by ID, key, description, or tags (comma-separated for AND)"
          class="pl-9 pr-9"
        />
        <button
          v-if="localSearchQuery"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          @click="localSearchQuery = ''"
        >
          <X class="h-4 w-4" />
        </button>
      </div>

      <div class="flex items-center gap-2">
        <Select :model-value="flagsStore.statusFilter" @update:model-value="handleStatusChange">
          <SelectTrigger class="w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="enabled">Enabled</SelectItem>
            <SelectItem value="disabled">Disabled</SelectItem>
          </SelectContent>
        </Select>

        <Button
          v-if="hasActiveFilters()"
          variant="ghost"
          size="sm"
          @click="clearFilters"
        >
          <X class="mr-1 h-4 w-4" />
          Clear
        </Button>
      </div>
    </div>

    <div v-if="flagsStore.allTags.length > 0" class="flex flex-wrap items-center gap-2">
      <Filter class="h-4 w-4 text-muted-foreground" />
      <span class="text-sm text-muted-foreground">Tags:</span>
      <Badge
        v-for="tag in flagsStore.allTags"
        :key="tag"
        :variant="flagsStore.tagFilter.includes(tag) ? 'default' : 'outline'"
        class="cursor-pointer transition-colors"
        @click="toggleTag(tag)"
      >
        {{ tag }}
      </Badge>
    </div>

    <div class="flex items-center justify-between text-sm text-muted-foreground">
      <span>
        Showing {{ flagsStore.sortedFlags.length }} of {{ flagsStore.stats.total }} flags
        <template v-if="flagsStore.selectedFlagIds.size > 0">
          ({{ flagsStore.selectedFlagIds.size }} selected)
        </template>
      </span>
      <span>
        {{ flagsStore.stats.enabled }} enabled, {{ flagsStore.stats.disabled }} disabled
      </span>
    </div>
  </div>
</template>
