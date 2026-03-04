<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { X, Plus, Loader2 } from 'lucide-vue-next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { Flag } from '@/types';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { useTags } from '@/composables/useTags';
import { toast } from 'vue-sonner';

const props = defineProps<{
  flag: Flag;
}>();

const store = useFlagDetailStore();
const { allTags, isLoading: isLoadingTags, fetchTags, filterTags, tagExists, clearCache } = useTags();

const isOpen = ref(false);
const searchQuery = ref('');
const isAddingTag = ref(false);
const removingTagId = ref<number | null>(null);

const currentTagValues = computed(() => 
  new Set(props.flag.tags.map(t => t.value.toLowerCase()))
);

const filteredTags = computed(() => {
  return filterTags(searchQuery.value, currentTagValues.value);
});

const showCreateOption = computed(() => {
  if (!searchQuery.value.trim()) return false;
  const query = searchQuery.value.trim();
  const exists = tagExists(query);
  const alreadyAdded = currentTagValues.value.has(query.toLowerCase());
  return !exists && !alreadyAdded;
});

const debouncedRefreshTags = useDebounceFn(async () => {
  await fetchTags(true);
}, 300);

watch(searchQuery, (newQuery) => {
  if (newQuery.trim().length >= 2) {
    debouncedRefreshTags();
  }
});

watch(isOpen, async (open) => {
  if (open) {
    searchQuery.value = '';
    await fetchTags();
  }
});

async function addTag(tagValue: string) {
  if (!tagValue.trim()) return;
  if (currentTagValues.value.has(tagValue.toLowerCase())) {
    toast.error('Tag already added');
    return;
  }

  isAddingTag.value = true;
  try {
    await store.addTag(tagValue.trim());
    toast.success(`Tag "${tagValue}" added`);
    searchQuery.value = '';
    isOpen.value = false;
    clearCache();
    await fetchTags(true);
  } catch (error) {
    toast.error('Failed to add tag');
  } finally {
    isAddingTag.value = false;
  }
}

async function removeTag(tagId: number) {
  removingTagId.value = tagId;
  try {
    await store.removeTag(tagId);
    toast.success('Tag removed');
  } catch (error) {
    toast.error('Failed to remove tag');
  } finally {
    removingTagId.value = null;
  }
}

function handleSelect(tagValue: string) {
  addTag(tagValue);
}

function handleCreateNew() {
  addTag(searchQuery.value);
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && searchQuery.value.trim()) {
    event.preventDefault();
    if (showCreateOption.value) {
      handleCreateNew();
    } else if (filteredTags.value.length > 0) {
      handleSelect(filteredTags.value[0].value);
    }
  }
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <TransitionGroup
      name="tag"
      tag="div"
      class="flex flex-wrap gap-2"
    >
      <Badge
        v-for="tag in flag.tags"
        :key="tag.id"
        variant="secondary"
        class="flex items-center gap-1 pr-1"
      >
        {{ tag.value }}
        <button
          type="button"
          class="ml-1 rounded-full p-0.5 hover:bg-muted-foreground/20 transition-colors disabled:opacity-50"
          :disabled="removingTagId === tag.id"
          @click="removeTag(tag.id)"
        >
          <Loader2
            v-if="removingTagId === tag.id"
            class="h-3 w-3 animate-spin"
          />
          <X v-else class="h-3 w-3" />
          <span class="sr-only">Remove tag {{ tag.value }}</span>
        </button>
      </Badge>
    </TransitionGroup>

    <Popover v-model:open="isOpen">
      <PopoverTrigger as-child>
        <Button
          variant="outline"
          size="sm"
          class="h-7 border-dashed"
        >
          <Plus class="mr-1 h-3 w-3" />
          Add Tag
        </Button>
      </PopoverTrigger>
      <PopoverContent class="w-[250px] p-0" align="start">
        <Command>
          <CommandInput
            v-model="searchQuery"
            placeholder="Search or create tag..."
            @keydown="handleKeydown"
          />
          <CommandList>
            <CommandEmpty v-if="!showCreateOption && !isLoadingTags">
              No tags found
            </CommandEmpty>

            <CommandGroup v-if="isLoadingTags && allTags.length === 0">
              <div class="flex items-center justify-center py-4">
                <Loader2 class="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            </CommandGroup>

            <CommandGroup v-else-if="filteredTags.length > 0" heading="Existing Tags">
              <CommandItem
                v-for="tag in filteredTags"
                :key="tag.id"
                :value="tag.value"
                @select="handleSelect(tag.value)"
              >
                {{ tag.value }}
              </CommandItem>
            </CommandGroup>

            <CommandGroup v-if="showCreateOption">
              <CommandItem
                :value="`create-${searchQuery}`"
                :disabled="isAddingTag"
                class="text-primary"
                @select="handleCreateNew"
              >
                <Loader2 v-if="isAddingTag" class="mr-2 h-4 w-4 animate-spin" />
                <Plus v-else class="mr-2 h-4 w-4" />
                <span>Create "<span class="font-medium">{{ searchQuery }}</span>"</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  </div>
</template>

<style scoped>
.tag-enter-active,
.tag-leave-active {
  transition: all 0.2s ease;
}

.tag-enter-from,
.tag-leave-to {
  opacity: 0;
  transform: scale(0.8);
}
</style>
