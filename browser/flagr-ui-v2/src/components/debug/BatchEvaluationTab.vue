<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Flag } from '@/types';
import { useEvaluation } from '@/composables/useEvaluation';
import { useDebugHistory } from '@/composables/useDebugHistory';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { JsonEditor } from '@/components/common';
import { Play, Copy, Check } from 'lucide-vue-next';

const props = defineProps<{
  flag?: Flag;
}>();

const { evaluateBatch, response, error, loading, reset } = useEvaluation();
const { selectedRequest, clearSelectedRequest } = useDebugHistory();

const copied = ref(false);

function getDefaultRequest(flag?: Flag) {
  return JSON.stringify(
    {
      entities: [
        {
          entityID: 'user-123',
          entityType: 'user',
          entityContext: { example: 'value' },
        },
        {
          entityID: 'user-456',
          entityType: 'user',
          entityContext: { example: 'other' },
        },
      ],
      enableDebug: true,
      flagIDs: flag ? [flag.id] : [],
      flagKeys: flag ? [flag.key] : [],
    },
    null,
    2
  );
}

const requestBody = ref(getDefaultRequest(props.flag));

watch(
  () => props.flag,
  (flag) => {
    if (flag) {
      try {
        const current = JSON.parse(requestBody.value);
        current.flagIDs = [flag.id];
        current.flagKeys = [flag.key];
        requestBody.value = JSON.stringify(current, null, 2);
      } catch {
        requestBody.value = getDefaultRequest(flag);
      }
    }
  },
  { immediate: true }
);

watch(selectedRequest, (item) => {
  if (item && item.type === 'batch') {
    requestBody.value = JSON.stringify(item.request, null, 2);
    if (item.response) {
      response.value = item.response;
    }
    if (item.error) {
      error.value = item.error;
    }
    clearSelectedRequest();
  }
});

const responseJson = computed(() => {
  if (error.value) return JSON.stringify({ error: error.value }, null, 2);
  if (response.value) return JSON.stringify(response.value, null, 2);
  return '';
});

async function evaluate() {
  try {
    const body = JSON.parse(requestBody.value);
    await evaluateBatch(body);
  } catch {
    error.value = 'Invalid JSON in request body';
  }
}

async function copyResponse() {
  await navigator.clipboard.writeText(responseJson.value);
  copied.value = true;
  setTimeout(() => {
    copied.value = false;
  }, 2000);
}

function clearResponse() {
  reset();
}
</script>

<template>
  <div class="h-full flex flex-col p-4 gap-4">
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium">Batch Request</span>
      <Button @click="evaluate" :disabled="loading" size="sm">
        <Play class="w-4 h-4 mr-2" />
        POST /api/v1/evaluation/batch
      </Button>
    </div>

    <div class="flex-1 grid grid-cols-2 gap-4 min-h-0">
      <div class="flex flex-col min-h-0">
        <Label class="mb-2">Request Body</Label>
        <div class="flex-1 min-h-0 overflow-auto">
          <JsonEditor
            v-model="requestBody"
            :rows="20"
            placeholder="Enter batch evaluation request..."
          />
        </div>
      </div>

      <div class="flex flex-col min-h-0">
        <div class="flex items-center justify-between mb-2">
          <Label>Response</Label>
          <div class="flex items-center gap-2">
            <Button
              v-if="response || error"
              variant="ghost"
              size="sm"
              @click="clearResponse"
            >
              Clear
            </Button>
            <Button
              v-if="responseJson"
              variant="ghost"
              size="icon-sm"
              @click="copyResponse"
            >
              <Check v-if="copied" class="w-4 h-4 text-green-500" />
              <Copy v-else class="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <JsonEditor
            :model-value="responseJson"
            :rows="20"
            disabled
            :class="{ 'border-destructive': !!error }"
            placeholder="Response will appear here..."
          />
        </div>
      </div>
    </div>
  </div>
</template>
