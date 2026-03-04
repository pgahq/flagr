<script setup lang="ts">
import type { ConstraintOperator } from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const modelValue = defineModel<ConstraintOperator>({ required: true });

const operators: Array<{ value: ConstraintOperator; label: string }> = [
  { value: 'EQ', label: '==' },
  { value: 'NEQ', label: '!=' },
  { value: 'LT', label: '<' },
  { value: 'LTE', label: '<=' },
  { value: 'GT', label: '>' },
  { value: 'GTE', label: '>=' },
  { value: 'EREG', label: '=~' },
  { value: 'NEREG', label: '!~' },
  { value: 'IN', label: 'IN' },
  { value: 'NOTIN', label: 'NOT IN' },
  { value: 'CONTAINS', label: 'CONTAINS' },
  { value: 'NOTCONTAINS', label: 'NOT CONTAINS' },
];
</script>

<template>
  <Select v-model="modelValue">
    <SelectTrigger class="w-36">
      <SelectValue placeholder="Operator" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem v-for="op in operators" :key="op.value" :value="op.value">
        <code class="text-xs">{{ op.label }}</code>
      </SelectItem>
    </SelectContent>
  </Select>
</template>
