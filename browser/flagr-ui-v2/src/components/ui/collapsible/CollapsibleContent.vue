<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { CollapsibleContentProps } from "reka-ui"
import { CollapsibleContent } from "reka-ui"
import { cn } from "@/lib/utils"

const props = defineProps<CollapsibleContentProps & {
  class?: HTMLAttributes["class"]
}>()
</script>

<template>
  <CollapsibleContent
    data-slot="collapsible-content"
    :class="cn('overflow-hidden data-[state=closed]:animate-collapse-up data-[state=open]:animate-collapse-down', props.class)"
  >
    <slot />
  </CollapsibleContent>
</template>
