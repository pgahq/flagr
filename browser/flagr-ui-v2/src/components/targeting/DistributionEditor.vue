<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Segment, Variant } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-vue-next';

const props = defineProps<{
  segment: Segment;
  variants: Variant[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  save: [distributions: Array<{ variantID: number; percent: number }>];
}>();

const open = defineModel<boolean>('open', { default: false });

interface LocalDistribution {
  variantID: number;
  variantKey: string;
  percent: number;
  selected: boolean;
}

const localDistributions = ref<LocalDistribution[]>([]);

watch(
  () => [open.value, props.segment, props.variants] as const,
  ([isOpen]) => {
    if (isOpen) {
      initializeDistributions();
    }
  },
  { immediate: true }
);

function initializeDistributions() {
  const existingMap = new Map(
    props.segment.distributions.map((d) => [d.variantID, d])
  );

  localDistributions.value = props.variants.map((variant) => {
    const existing = existingMap.get(variant.id);
    return {
      variantID: variant.id,
      variantKey: variant.key,
      percent: existing?.percent ?? 0,
      selected: !!existing,
    };
  });
}

function toggleVariant(variantID: number, checked: boolean) {
  const dist = localDistributions.value.find((d) => d.variantID === variantID);
  if (dist) {
    dist.selected = checked;
    if (!checked) {
      dist.percent = 0;
    }
  }
}

function setVariantPercent(variantID: number, percent: number) {
  const dist = localDistributions.value.find((d) => d.variantID === variantID);
  if (dist) {
    dist.percent = Math.min(100, Math.max(0, percent));
  }
}

const totalPercent = computed(() =>
  localDistributions.value
    .filter((d) => d.selected)
    .reduce((sum, d) => sum + d.percent, 0)
);

const isValid = computed(() => {
  const selectedDists = localDistributions.value.filter((d) => d.selected);
  if (selectedDists.length === 0) return true;
  return Math.abs(totalPercent.value - 100) < 0.01;
});

const selectedCount = computed(
  () => localDistributions.value.filter((d) => d.selected).length
);

function distributeEvenly() {
  const selected = localDistributions.value.filter((d) => d.selected);
  if (selected.length === 0) return;

  const evenPercent = Math.floor(100 / selected.length);
  const remainder = 100 - evenPercent * selected.length;

  selected.forEach((d, i) => {
    d.percent = evenPercent + (i < remainder ? 1 : 0);
  });
}

function handleSave() {
  const distributions = localDistributions.value
    .filter((d) => d.selected && d.percent > 0)
    .map((d) => ({
      variantID: d.variantID,
      percent: d.percent,
    }));

  emit('save', distributions);
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="max-w-2xl">
      <DialogHeader>
        <DialogTitle>Edit Distribution</DialogTitle>
        <DialogDescription>
          Allocate traffic percentages to variants. Total must equal 100%.
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4 py-4">
        <div
          v-if="variants.length === 0"
          class="p-4 border rounded-lg bg-muted/50 text-center text-muted-foreground"
        >
          No variants available. Create variants first.
        </div>

        <div v-else class="space-y-4">
          <div class="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              :disabled="selectedCount === 0"
              @click="distributeEvenly"
            >
              Distribute Evenly
            </Button>
          </div>

          <div
            v-for="variant in variants"
            :key="variant.id"
            class="space-y-2 p-3 rounded-lg border"
          >
            <div class="flex items-center gap-3">
              <Checkbox
                :checked="
                  localDistributions.find((d) => d.variantID === variant.id)
                    ?.selected ?? false
                "
                @update:checked="(checked: boolean | 'indeterminate') => toggleVariant(variant.id, checked === true)"
              />
              <Badge variant="outline">{{ variant.key }}</Badge>
            </div>

            <div
              v-if="
                localDistributions.find((d) => d.variantID === variant.id)
                  ?.selected
              "
              class="flex items-center gap-4 pl-7"
            >
              <Slider
                :model-value="[
                  localDistributions.find((d) => d.variantID === variant.id)
                    ?.percent ?? 0,
                ]"
                @update:model-value="
                  (v) => setVariantPercent(variant.id, v?.[0] ?? 0)
                "
                :max="100"
                :step="1"
                class="flex-1"
              />
              <Input
                type="number"
                :model-value="
                  localDistributions.find((d) => d.variantID === variant.id)
                    ?.percent ?? 0
                "
                @change="
                  (e: Event) =>
                    setVariantPercent(
                      variant.id,
                      Number((e.target as HTMLInputElement).value)
                    )
                "
                class="w-20 text-center"
                min="0"
                max="100"
              />
              <span class="text-sm text-muted-foreground">%</span>
            </div>
          </div>
        </div>

        <div
          class="flex items-center justify-between p-3 rounded-lg bg-muted/50"
        >
          <span class="text-sm font-medium">Total</span>
          <span
            :class="[
              'text-lg font-mono tabular-nums',
              isValid || selectedCount === 0
                ? 'text-foreground'
                : 'text-destructive',
            ]"
          >
            {{ totalPercent.toFixed(0) }}%
          </span>
        </div>

        <Alert v-if="!isValid && selectedCount > 0" variant="destructive">
          <AlertTriangle class="h-4 w-4" />
          <AlertTitle>Invalid Distribution</AlertTitle>
          <AlertDescription>
            Percentages must add up to 100% (currently {{ totalPercent }}%)
          </AlertDescription>
        </Alert>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="open = false">Cancel</Button>
        <Button :disabled="!isValid || loading" @click="handleSave">
          Save Distribution
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
