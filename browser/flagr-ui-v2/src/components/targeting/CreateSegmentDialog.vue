<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';

defineProps<{
  loading?: boolean;
}>();

const emit = defineEmits<{
  create: [data: { description: string; rolloutPercent: number }];
}>();

const open = defineModel<boolean>('open', { default: false });

const description = ref('');
const rolloutPercent = ref(100);

const rolloutArray = computed({
  get: () => [rolloutPercent.value],
  set: (val: number[]) => {
    rolloutPercent.value = val[0] ?? 100;
  },
});

const canCreate = computed(() => description.value.trim() !== '');

watch(open, (isOpen) => {
  if (isOpen) {
    description.value = '';
    rolloutPercent.value = 100;
  }
});

function handleCreate() {
  if (!canCreate.value) return;

  emit('create', {
    description: description.value.trim(),
    rolloutPercent: rolloutPercent.value,
  });
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && canCreate.value) {
    handleCreate();
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Create Segment</DialogTitle>
        <DialogDescription>
          Create a new targeting segment. Users are evaluated against segments in order.
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4 py-4">
        <div class="space-y-2">
          <Label for="segment-description">Description</Label>
          <Input
            id="segment-description"
            v-model="description"
            placeholder="e.g., Beta users, Internal team, Premium customers"
            @keydown="handleKeydown"
          />
        </div>

        <div class="space-y-2">
          <Label>Rollout Percentage</Label>
          <div class="flex items-center gap-4">
            <Slider
              v-model="rolloutArray"
              :max="100"
              :step="1"
              class="flex-1"
            />
            <span class="w-12 text-right text-sm font-mono tabular-nums">
              {{ rolloutPercent }}%
            </span>
          </div>
          <p class="text-xs text-muted-foreground">
            Percentage of users matching the constraints who will receive the distribution.
          </p>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="open = false">Cancel</Button>
        <Button :disabled="!canCreate || loading" @click="handleCreate">
          Create Segment
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
