<script setup lang="ts">
import { ref } from 'vue';
import { ChevronDown, ChevronUp } from 'lucide-vue-next';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const comment = defineModel<string>('comment', { default: '' });

const isExpanded = ref(false);

function toggle() {
  isExpanded.value = !isExpanded.value;
  if (!isExpanded.value) {
    comment.value = '';
  }
}
</script>

<template>
  <div class="space-y-2">
    <button
      type="button"
      class="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
      @click="toggle"
    >
      <component :is="isExpanded ? ChevronUp : ChevronDown" class="h-4 w-4" />
      <span>{{ isExpanded ? 'Hide comment' : 'Add a note about this change' }}</span>
    </button>
    
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      leave-active-class="transition-all duration-150 ease-in"
      enter-from-class="opacity-0 max-h-0"
      leave-to-class="opacity-0 max-h-0"
      enter-to-class="opacity-100 max-h-32"
      leave-from-class="opacity-100 max-h-32"
    >
      <div v-if="isExpanded" class="overflow-hidden">
        <Label for="change-comment" class="sr-only">Change comment</Label>
        <Textarea
          id="change-comment"
          v-model="comment"
          placeholder="Describe what you changed and why..."
          :rows="2"
          class="resize-none"
        />
      </div>
    </Transition>
  </div>
</template>
