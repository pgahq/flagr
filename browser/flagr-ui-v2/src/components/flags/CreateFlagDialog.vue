<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ChevronDown, Loader2 } from 'lucide-vue-next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { useFlagsStore } from '@/stores/flags';
import { useToast } from '@/composables/useToast';

interface Props {
  open: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void;
}>();

const router = useRouter();
const flagsStore = useFlagsStore();
const { success, error } = useToast();

const description = ref('');
const isCreating = ref(false);
const descriptionInput = ref<InstanceType<typeof Input> | null>(null);

watch(() => props.open, (open) => {
  if (open) {
    description.value = '';
    setTimeout(() => {
      // Access the underlying input element from the component instance
      const inputEl = descriptionInput.value?.$el as HTMLInputElement | undefined;
      inputEl?.focus();
    }, 100);
  }
});

async function createFlag(template?: string) {
  if (!description.value.trim() || isCreating.value) return;

  isCreating.value = true;
  try {
    const flag = await flagsStore.createFlag(description.value.trim(), template);
    success({
      title: 'Flag Created',
      description: `Flag "${flag.key}" has been created`,
    });
    emit('update:open', false);
    router.push({ name: 'flag', params: { flagId: flag.id } });
  } catch (err) {
    error({
      title: 'Error',
      description: err instanceof Error ? err.message : 'Failed to create flag',
    });
  } finally {
    isCreating.value = false;
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    createFlag();
  }
}

function closeDialog() {
  emit('update:open', false);
}
</script>

<template>
  <Dialog :open="props.open" @update:open="emit('update:open', $event)">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Create New Flag</DialogTitle>
        <DialogDescription>
          Enter a description for your new feature flag. The flag key will be auto-generated.
        </DialogDescription>
      </DialogHeader>

      <div class="grid gap-4 py-4">
        <div class="grid gap-2">
          <label for="description" class="text-sm font-medium">
            Description <span class="text-destructive">*</span>
          </label>
          <Input
            id="description"
            ref="descriptionInput"
            v-model="description"
            placeholder="e.g., Enable new checkout flow"
            :disabled="isCreating"
            @keydown="handleKeydown"
          />
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" :disabled="isCreating" @click="closeDialog">
          Cancel
        </Button>
        <div class="flex">
          <Button
            :disabled="!description.trim() || isCreating"
            class="rounded-r-none"
            @click="createFlag()"
          >
            <Loader2 v-if="isCreating" class="mr-2 h-4 w-4 animate-spin" />
            Create Flag
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button
                :disabled="!description.trim() || isCreating"
                class="rounded-l-none border-l border-l-primary-foreground/20 px-2"
              >
                <ChevronDown class="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem @click="createFlag('simple_boolean_flag')">
                Create Simple Boolean Flag
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
