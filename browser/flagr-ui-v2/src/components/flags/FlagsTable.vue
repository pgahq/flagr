<script setup lang="ts">
import { useRouter } from 'vue-router';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-vue-next';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import FlagStatusBadge from './FlagStatusBadge.vue';
import { useFlagsStore, type SortField } from '@/stores/flags';
import { cn } from '@/lib/utils';

const router = useRouter();
const flagsStore = useFlagsStore();

function formatDate(input: string): string {
  if (!input) return '-';
  return input.split('.')[0]?.replace('T', ' ') ?? '-';
}

function navigateToFlag(flagId: number) {
  router.push({ name: 'flag', params: { flagId } });
}

function handleSort(field: SortField) {
  flagsStore.setSort(field);
}

function getSortIcon(field: SortField) {
  if (flagsStore.sortField !== field) return ArrowUpDown;
  return flagsStore.sortDirection === 'asc' ? ArrowUp : ArrowDown;
}

function handleRowClick(flagId: number) {
  navigateToFlag(flagId);
}

function handleCheckboxChange(flagId: number) {
  flagsStore.toggleFlagSelection(flagId);
}

function handleSelectAll() {
  flagsStore.toggleSelectAll();
}
</script>

<template>
  <Table>
    <TableHeader>
      <TableRow class="hover:bg-transparent">
        <TableHead class="w-[40px]">
          <Checkbox
            :checked="flagsStore.isAllSelected"
            @update:checked="handleSelectAll"
          />
        </TableHead>
        <TableHead class="w-[80px]">
          <button
            class="flex items-center gap-1 font-medium hover:text-foreground"
            @click="handleSort('id')"
          >
            ID
            <component :is="getSortIcon('id')" class="h-4 w-4" />
          </button>
        </TableHead>
        <TableHead class="min-w-[150px]">
          <button
            class="flex items-center gap-1 font-medium hover:text-foreground"
            @click="handleSort('key')"
          >
            Key
            <component :is="getSortIcon('key')" class="h-4 w-4" />
          </button>
        </TableHead>
        <TableHead class="min-w-[200px]">Description</TableHead>
        <TableHead class="min-w-[150px]">Tags</TableHead>
        <TableHead class="w-[150px]">
          <button
            class="flex items-center gap-1 font-medium hover:text-foreground"
            @click="handleSort('updatedBy')"
          >
            Updated By
            <component :is="getSortIcon('updatedBy')" class="h-4 w-4" />
          </button>
        </TableHead>
        <TableHead class="w-[160px]">
          <button
            class="flex items-center gap-1 font-medium hover:text-foreground"
            @click="handleSort('updatedAt')"
          >
            Updated At
            <component :is="getSortIcon('updatedAt')" class="h-4 w-4" />
          </button>
        </TableHead>
        <TableHead class="w-[80px]">Status</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow
        v-for="(flag, index) in flagsStore.sortedFlags"
        :key="flag.id"
        :class="cn(
          'cursor-pointer',
          flagsStore.selectedFlagIds.has(flag.id) && 'bg-muted',
          flagsStore.focusedFlagIndex === index && 'ring-2 ring-primary ring-inset'
        )"
        @click="handleRowClick(flag.id)"
      >
        <TableCell @click.stop>
          <Checkbox
            :checked="flagsStore.selectedFlagIds.has(flag.id)"
            @update:checked="handleCheckboxChange(flag.id)"
          />
        </TableCell>
        <TableCell class="font-mono text-sm">{{ flag.id }}</TableCell>
        <TableCell class="font-medium">{{ flag.key }}</TableCell>
        <TableCell class="max-w-[300px] truncate text-muted-foreground">
          {{ flag.description || '-' }}
        </TableCell>
        <TableCell>
          <div class="flex flex-wrap gap-1">
            <Badge
              v-for="tag in flag.tags"
              :key="tag.id"
              variant="outline"
              class="text-xs"
            >
              {{ tag.value }}
            </Badge>
            <span v-if="flag.tags.length === 0" class="text-muted-foreground">-</span>
          </div>
        </TableCell>
        <TableCell class="text-sm text-muted-foreground">
          {{ flag.updatedBy || '-' }}
        </TableCell>
        <TableCell class="text-sm text-muted-foreground whitespace-nowrap">
          {{ formatDate(flag.updatedAt) }}
        </TableCell>
        <TableCell>
          <FlagStatusBadge :enabled="flag.enabled" />
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
