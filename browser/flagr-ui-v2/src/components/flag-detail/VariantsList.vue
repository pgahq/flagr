<script setup lang="ts">
import { computed } from 'vue';
import { Layers, AlertCircle } from 'lucide-vue-next';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import VariantCard from './VariantCard.vue';
import CreateVariantForm from './CreateVariantForm.vue';
import type { Flag } from '@/types';

const props = defineProps<{
  flag: Flag;
}>();

const variants = computed(() => props.flag.variants || []);
const hasVariants = computed(() => variants.value.length > 0);
</script>

<template>
  <Card>
    <CardHeader>
      <div class="flex items-center justify-between">
        <div>
          <CardTitle class="flex items-center gap-2">
            <Layers class="h-5 w-5" />
            Variants
          </CardTitle>
          <CardDescription>
            Define the different values this flag can return
          </CardDescription>
        </div>
      </div>
    </CardHeader>
    <CardContent class="space-y-4">
      <Alert v-if="!hasVariants" variant="default" class="bg-muted/50">
        <AlertCircle class="h-4 w-4" />
        <AlertDescription>
          No variants defined. Create at least one variant to use this flag in targeting rules.
        </AlertDescription>
      </Alert>

      <TransitionGroup
        v-else
        name="variant"
        tag="div"
        class="space-y-3"
      >
        <VariantCard
          v-for="variant in variants"
          :key="variant.id"
          :variant="variant"
          :flag-id="flag.id"
        />
      </TransitionGroup>

      <div class="pt-4 border-t">
        <CreateVariantForm :flag-id="flag.id" />
      </div>
    </CardContent>
  </Card>
</template>

<style scoped>
.variant-enter-active,
.variant-leave-active {
  transition: all 0.2s ease;
}

.variant-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.variant-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}
</style>
