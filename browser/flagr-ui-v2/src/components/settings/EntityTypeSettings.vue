<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { Check, ChevronsUpDown, Plus } from 'lucide-vue-next';
import { Label } from '@/components/ui/label';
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
import { useFlagDetailStore } from '@/stores/flagDetail';
import { useToast } from '@/composables/useToast';
import { cn } from '@/lib/utils';
import type { Flag } from '@/types';

const props = defineProps<{
  flag: Flag;
}>();

const NONE_VALUE = '__none__';

const store = useFlagDetailStore();
const { success, error } = useToast();
const entityType = ref(props.flag.entityType || NONE_VALUE);
const isSaving = ref(false);
const isOpen = ref(false);
const searchQuery = ref('');

watch(
  () => props.flag.entityType,
  (newValue) => {
    entityType.value = newValue || NONE_VALUE;
  }
);

const hasChanges = computed(() => {
  const currentValue = entityType.value === NONE_VALUE ? '' : entityType.value;
  return currentValue !== (props.flag.entityType || '');
});

onMounted(() => {
  store.fetchEntityTypes();
});

async function saveEntityType() {
  if (!hasChanges.value) return;

  isSaving.value = true;
  const actualValue = entityType.value === NONE_VALUE ? '' : entityType.value;
  try {
    await store.updateFlag({ entityType: actualValue });
    success({
      title: 'Entity type updated',
      description: actualValue
        ? `Entity type set to "${actualValue}"`
        : 'Entity type cleared',
    });
  } catch (e) {
    error({
      title: 'Failed to update',
      description: e instanceof Error ? e.message : 'Could not update entity type',
    });
  } finally {
    isSaving.value = false;
  }
}

const displayEntityTypes = computed(() => {
  return store.entityTypes.map(type => ({
    label: type.label,
    value: type.value || NONE_VALUE,
  }));
});

const filteredEntityTypes = computed(() => {
  if (!searchQuery.value) return displayEntityTypes.value;
  const query = searchQuery.value.toLowerCase();
  return displayEntityTypes.value.filter(
    type => type.label.toLowerCase().includes(query) || type.value.toLowerCase().includes(query)
  );
});

const showCreateOption = computed(() => {
  if (!searchQuery.value.trim()) return false;
  const query = searchQuery.value.trim().toLowerCase();
  return !displayEntityTypes.value.some(
    type => type.value.toLowerCase() === query || type.label.toLowerCase() === query
  );
});

const displayValue = computed(() => {
  if (entityType.value === NONE_VALUE) return 'None';
  const found = displayEntityTypes.value.find(t => t.value === entityType.value);
  return found ? found.label : entityType.value;
});

function handleSelect(value: string) {
  entityType.value = value;
  searchQuery.value = '';
  isOpen.value = false;
}

function handleCreateCustom() {
  const customValue = searchQuery.value.trim();
  if (customValue) {
    entityType.value = customValue;
    searchQuery.value = '';
    isOpen.value = false;
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && searchQuery.value.trim()) {
    event.preventDefault();
    if (showCreateOption.value) {
      handleCreateCustom();
    } else if (filteredEntityTypes.value.length > 0) {
      handleSelect(filteredEntityTypes.value[0].value);
    }
  }
}

watch(isOpen, (open) => {
  if (open) {
    searchQuery.value = '';
  }
});
</script>

<template>
  <div class="space-y-4">
    <div>
      <h3 class="text-lg font-medium">Entity Type</h3>
      <p class="text-sm text-muted-foreground">
        Override the entity type in data records logging
      </p>
    </div>

    <div class="flex items-center gap-4">
      <Label class="w-24 shrink-0">Entity Type</Label>
      <Popover v-model:open="isOpen">
        <PopoverTrigger as-child>
          <Button
            variant="outline"
            role="combobox"
            :aria-expanded="isOpen"
            class="flex-1 justify-between"
          >
            {{ displayValue }}
            <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent class="w-[300px] p-0" align="start">
          <Command>
            <CommandInput
              v-model="searchQuery"
              placeholder="Search or enter custom type..."
              @keydown="handleKeydown"
            />
            <CommandList>
              <CommandEmpty v-if="!showCreateOption">
                No entity types found
              </CommandEmpty>

              <CommandGroup v-if="filteredEntityTypes.length > 0" heading="Entity Types">
                <CommandItem
                  v-for="type in filteredEntityTypes"
                  :key="type.value"
                  :value="type.value"
                  @select="handleSelect(type.value)"
                >
                  <Check
                    :class="cn(
                      'mr-2 h-4 w-4',
                      entityType === type.value ? 'opacity-100' : 'opacity-0'
                    )"
                  />
                  {{ type.label }}
                </CommandItem>
              </CommandGroup>

              <CommandGroup v-if="showCreateOption" heading="Custom">
                <CommandItem
                  :value="`create-${searchQuery}`"
                  @select="handleCreateCustom"
                >
                  <Plus class="mr-2 h-4 w-4" />
                  Use "{{ searchQuery }}"
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Button
        @click="saveEntityType"
        :disabled="!hasChanges || isSaving"
      >
        {{ isSaving ? 'Saving...' : 'Save' }}
      </Button>
    </div>
  </div>
</template>
