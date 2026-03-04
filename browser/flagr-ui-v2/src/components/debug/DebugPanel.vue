<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import type { Flag } from '@/types';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Pin, ExternalLink } from 'lucide-vue-next';
import DebugConsole from './DebugConsole.vue';

const props = defineProps<{
  flag?: Flag;
}>();

const open = defineModel<boolean>('open');
const isPinned = ref(false);

const router = useRouter();

function pin() {
  isPinned.value = !isPinned.value;
}

function popOut() {
  const query: Record<string, string> = {};
  if (props.flag?.id) {
    query.flagId = String(props.flag.id);
  }
  const url = router.resolve({ name: 'debug', query });
  window.open(url.href, '_blank', 'width=1200,height=800');
  open.value = false;
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent side="right" class="w-[700px] sm:max-w-[700px] p-0 flex flex-col">
      <SheetHeader class="px-6 py-4 border-b shrink-0">
        <div class="flex items-center justify-between pr-8">
          <SheetTitle>Debug Console</SheetTitle>
          <SheetDescription class="sr-only">Test flag evaluations and view request history</SheetDescription>
          <div class="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon-sm"
              @click="pin"
              :class="{ 'bg-muted': isPinned }"
              title="Pin panel"
            >
              <Pin class="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              @click="popOut"
              title="Open in new window"
            >
              <ExternalLink class="w-4 h-4" />
            </Button>
          </div>
        </div>
      </SheetHeader>

      <div class="flex-1 overflow-hidden min-h-0">
        <DebugConsole :flag="flag" />
      </div>
    </SheetContent>
  </Sheet>
</template>
