<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue';
import { Pencil, Check, X, ChevronsUpDown, Plus } from 'lucide-vue-next';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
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
import FlagNotesEditor from './FlagNotesEditor.vue';
import TagsEditor from './TagsEditor.vue';
import type { Flag } from '@/types';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { cn } from '@/lib/utils';

function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString();
}

const props = defineProps<{
  flag: Flag;
}>();

const store = useFlagDetailStore();

const editingField = ref<'description' | null>(null);
const editDescription = ref('');

const NONE_VALUE = '__none__';

const localDataRecordsEnabled = ref(props.flag.dataRecordsEnabled);
const localEntityType = ref(props.flag.entityType || NONE_VALUE);
const isEntityTypeOpen = ref(false);
const entityTypeSearchQuery = ref('');

onMounted(() => {
  store.fetchEntityTypes();
});

const displayEntityTypes = computed(() => {
  return store.entityTypes.map(type => ({
    label: type.label,
    value: type.value || NONE_VALUE,
  }));
});

const filteredEntityTypes = computed(() => {
  if (!entityTypeSearchQuery.value) return displayEntityTypes.value;
  const query = entityTypeSearchQuery.value.toLowerCase();
  return displayEntityTypes.value.filter(
    type => type.label.toLowerCase().includes(query) || type.value.toLowerCase().includes(query)
  );
});

const showCreateEntityTypeOption = computed(() => {
  if (!entityTypeSearchQuery.value.trim()) return false;
  const query = entityTypeSearchQuery.value.trim().toLowerCase();
  return !displayEntityTypes.value.some(
    type => type.value.toLowerCase() === query || type.label.toLowerCase() === query
  );
});

const entityTypeDisplayValue = computed(() => {
  if (localEntityType.value === NONE_VALUE) return 'None';
  const found = displayEntityTypes.value.find(t => t.value === localEntityType.value);
  return found ? found.label : localEntityType.value;
});

watch(
  () => props.flag,
  (newFlag) => {
    localDataRecordsEnabled.value = newFlag.dataRecordsEnabled;
    localEntityType.value = newFlag.entityType || NONE_VALUE;
  },
  { immediate: true }
);

watch(isEntityTypeOpen, (open) => {
  if (open) {
    entityTypeSearchQuery.value = '';
  }
});

function startEditDescription() {
  editingField.value = 'description';
  editDescription.value = props.flag.description;
}

function cancelEdit() {
  editingField.value = null;
  editDescription.value = '';
}

function saveEdit() {
  if (!editingField.value) return;

  store.updateFlagLocal({ description: editDescription.value });
  cancelEdit();
}

function handleDataRecordsChange(enabled: boolean) {
  localDataRecordsEnabled.value = enabled;
  store.updateFlagLocal({ dataRecordsEnabled: enabled });
}

function handleEntityTypeSelect(value: string) {
  localEntityType.value = value;
  entityTypeSearchQuery.value = '';
  isEntityTypeOpen.value = false;
  const actualValue = value === NONE_VALUE ? '' : value;
  store.updateFlagLocal({ entityType: actualValue });
}

function handleCreateCustomEntityType() {
  const customValue = entityTypeSearchQuery.value.trim();
  if (customValue) {
    handleEntityTypeSelect(customValue);
  }
}

function handleEntityTypeKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && entityTypeSearchQuery.value.trim()) {
    event.preventDefault();
    if (showCreateEntityTypeOption.value) {
      handleCreateCustomEntityType();
    } else if (filteredEntityTypes.value.length > 0) {
      handleEntityTypeSelect(filteredEntityTypes.value[0].value);
    }
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    saveEdit();
  } else if (event.key === 'Escape') {
    cancelEdit();
  }
}
</script>

<template>
  <Card>
    <CardContent class="pt-6 space-y-6">
      <div class="space-y-2">
        <Label class="text-muted-foreground">Description</Label>
        <div v-if="editingField === 'description'" class="flex items-center gap-2">
          <Input
            v-model="editDescription"
            placeholder="Add a description..."
            @keydown="handleKeyDown"
            autofocus
          />
          <Button
            size="icon"
            variant="ghost"
            @click="saveEdit"
          >
            <Check class="h-4 w-4 text-green-600" />
          </Button>
          <Button size="icon" variant="ghost" @click="cancelEdit">
            <X class="h-4 w-4 text-destructive" />
          </Button>
        </div>
        <div
          v-else
          class="flex items-center gap-2 group cursor-pointer"
          @dblclick="startEditDescription"
        >
          <span class="text-foreground">
            {{ flag.description || 'No description' }}
          </span>
          <Button
            size="icon"
            variant="ghost"
            class="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
            @click="startEditDescription"
          >
            <Pencil class="h-3 w-3" />
          </Button>
        </div>
      </div>
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div class="space-y-0.5">
            <Label>Data Records</Label>
            <p class="text-sm text-muted-foreground">
              Enable to track evaluation data for this flag
            </p>
          </div>
          <Switch
            :model-value="localDataRecordsEnabled"
            @update:model-value="handleDataRecordsChange"
          />
        </div>

        <Transition
          enter-active-class="transition-all duration-200"
          leave-active-class="transition-all duration-150"
          enter-from-class="opacity-0 max-h-0"
          leave-to-class="opacity-0 max-h-0"
          enter-to-class="opacity-100 max-h-24"
          leave-from-class="opacity-100 max-h-24"
        >
          <div v-if="localDataRecordsEnabled" class="space-y-2 overflow-hidden">
            <Label class="text-muted-foreground">Entity Type</Label>
            <Popover v-model:open="isEntityTypeOpen">
              <PopoverTrigger as-child>
                <Button
                  variant="outline"
                  role="combobox"
                  :aria-expanded="isEntityTypeOpen"
                  class="w-[200px] justify-between"
                >
                  {{ entityTypeDisplayValue }}
                  <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent class="w-[200px] p-0" align="start">
                <Command>
                  <CommandInput
                    v-model="entityTypeSearchQuery"
                    placeholder="Search or enter custom..."
                    @keydown="handleEntityTypeKeydown"
                  />
                  <CommandList>
                    <CommandEmpty v-if="!showCreateEntityTypeOption">
                      No entity types found
                    </CommandEmpty>

                    <CommandGroup v-if="filteredEntityTypes.length > 0">
                      <CommandItem
                        v-for="type in filteredEntityTypes"
                        :key="type.value"
                        :value="type.value"
                        @select="handleEntityTypeSelect(type.value)"
                      >
                        <Check
                          :class="cn(
                            'mr-2 h-4 w-4',
                            localEntityType === type.value ? 'opacity-100' : 'opacity-0'
                          )"
                        />
                        {{ type.label }}
                      </CommandItem>
                    </CommandGroup>

                    <CommandGroup v-if="showCreateEntityTypeOption" heading="Custom">
                      <CommandItem
                        :value="`create-${entityTypeSearchQuery}`"
                        @select="handleCreateCustomEntityType"
                      >
                        <Plus class="mr-2 h-4 w-4" />
                        Use "{{ entityTypeSearchQuery }}"
                      </CommandItem>
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </Transition>
      </div>

      <div class="space-y-2">
        <Label class="text-muted-foreground">Tags</Label>
        <TagsEditor :flag="flag" />
      </div>

      <div class="space-y-2">
        <Label class="text-muted-foreground">Notes</Label>
        <FlagNotesEditor :flag="flag" />
      </div>

      <div class="grid gap-4 md:grid-cols-2 pt-4 border-t">
        <div class="text-sm">
          <span class="text-muted-foreground">Created by: </span>
          <span class="text-foreground">{{ flag.createdBy || 'Unknown' }}</span>
          <span v-if="flag.createdAt" class="text-muted-foreground">
            &nbsp;&middot; {{ formatDate(flag.createdAt) }}
          </span>
        </div>
        <div class="text-sm">
          <span class="text-muted-foreground">Updated by: </span>
          <span class="text-foreground">{{ flag.updatedBy || 'Unknown' }}</span>
          <span v-if="flag.updatedAt" class="text-muted-foreground">
            &nbsp;&middot; {{ formatDate(flag.updatedAt) }}
          </span>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
