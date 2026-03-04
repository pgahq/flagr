<script setup lang="ts">
import { ref } from 'vue';
import { Plus, Loader2 } from 'lucide-vue-next';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useFlagDetailStore } from '@/stores/flagDetail';
import { toast } from 'vue-sonner';

defineProps<{
  flagId: number;
}>();

const store = useFlagDetailStore();

const variantKey = ref('');
const isCreating = ref(false);
const showForm = ref(false);

function toggleForm() {
  showForm.value = !showForm.value;
  if (!showForm.value) {
    variantKey.value = '';
  }
}

async function createVariant() {
  if (!variantKey.value.trim()) {
    toast.error('Variant key is required');
    return;
  }

  isCreating.value = true;
  try {
    await store.createVariant({ key: variantKey.value.trim() });
    toast.success(`Variant "${variantKey.value}" created`);
    variantKey.value = '';
    showForm.value = false;
  } catch (error) {
    toast.error('Failed to create variant');
  } finally {
    isCreating.value = false;
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    createVariant();
  } else if (event.key === 'Escape') {
    toggleForm();
  }
}
</script>

<template>
  <div>
    <Button
      v-if="!showForm"
      variant="outline"
      class="w-full border-dashed"
      @click="toggleForm"
    >
      <Plus class="mr-2 h-4 w-4" />
      Add Variant
    </Button>

    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      leave-active-class="transition-all duration-150 ease-in"
      enter-from-class="opacity-0 -translate-y-2"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="showForm"
        class="space-y-3 p-4 border rounded-lg bg-muted/30"
      >
        <div class="space-y-2">
          <Label for="variant-key">Variant Key</Label>
          <Input
            id="variant-key"
            v-model="variantKey"
            placeholder="e.g., control, treatment, variant_a"
            class="font-mono"
            @keydown="handleKeyDown"
            autofocus
          />
          <p class="text-xs text-muted-foreground">
            A unique identifier for this variant. Use lowercase letters, numbers, and underscores.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <Button
            @click="createVariant"
            :disabled="isCreating || !variantKey.trim()"
          >
            <Loader2 v-if="isCreating" class="mr-2 h-4 w-4 animate-spin" />
            <Plus v-else class="mr-2 h-4 w-4" />
            Create Variant
          </Button>
          <Button variant="ghost" @click="toggleForm">
            Cancel
          </Button>
        </div>
      </div>
    </Transition>
  </div>
</template>
