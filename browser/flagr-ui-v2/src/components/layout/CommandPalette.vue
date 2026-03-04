<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Flag, Terminal, Settings, Plus, Sun, Moon, Monitor } from 'lucide-vue-next';
import { useTheme } from '@/composables/useTheme';
import { useCommandPalette } from '@/composables/useCommandPalette';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { VisuallyHidden } from 'reka-ui';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';

const router = useRouter();
const { theme, cycleTheme } = useTheme();
const { isOpen, close } = useCommandPalette();

const searchQuery = ref('');

interface CommandItem {
  id: string;
  label: string;
  icon: typeof Flag;
  shortcut?: string;
  action: () => void;
}

const navigationCommands: CommandItem[] = [
  {
    id: 'go-flags',
    label: 'Go to Flags',
    icon: Flag,
    action: () => {
      router.push('/');
      close();
    },
  },
  {
    id: 'go-debug',
    label: 'Go to Debug Console',
    icon: Terminal,
    action: () => {
      router.push('/debug');
      close();
    },
  },
  {
    id: 'go-settings',
    label: 'Go to Settings',
    icon: Settings,
    action: () => {
      router.push('/settings');
      close();
    },
  },
];

const actionCommands: CommandItem[] = [
  {
    id: 'create-flag',
    label: 'Create New Flag',
    icon: Plus,
    shortcut: 'N',
    action: () => {
      router.push('/?create=true');
      close();
    },
  },
];

const themeIcon = computed(() => {
  switch (theme.value) {
    case 'light':
      return Sun;
    case 'dark':
      return Moon;
    default:
      return Monitor;
  }
});

const themeLabel = computed(() => {
  switch (theme.value) {
    case 'light':
      return 'Switch to Dark Mode';
    case 'dark':
      return 'Switch to System Theme';
    default:
      return 'Switch to Light Mode';
  }
});

const settingsCommands = computed<CommandItem[]>(() => [
  {
    id: 'toggle-theme',
    label: themeLabel.value,
    icon: themeIcon.value,
    action: () => {
      cycleTheme();
    },
  },
]);

function handleSelect(value: unknown) {
  if (typeof value !== 'string') return;
  const allCommands = [...navigationCommands, ...actionCommands, ...settingsCommands.value];
  const command = allCommands.find((cmd) => cmd.id === value);
  if (command) {
    command.action();
  }
}

watch(isOpen, (open) => {
  if (!open) {
    searchQuery.value = '';
  }
});
</script>

<template>
  <Dialog :open="isOpen" @update:open="(val) => !val && close()">
    <DialogContent
      class="overflow-hidden p-0 max-w-lg"
      :hide-close="true"
      @interact-outside="close"
      @escape-key-down="close"
    >
      <VisuallyHidden>
        <DialogTitle>Command Palette</DialogTitle>
        <DialogDescription>Search for commands, navigate to pages, or change settings</DialogDescription>
      </VisuallyHidden>
      <Command
        v-model:search-term="searchQuery"
        @update:model-value="handleSelect"
      >
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          
          <CommandGroup heading="Navigation">
            <CommandItem
              v-for="cmd in navigationCommands"
              :key="cmd.id"
              :value="cmd.id"
              @select="cmd.action"
            >
              <component :is="cmd.icon" class="mr-2 h-4 w-4" />
              <span>{{ cmd.label }}</span>
              <CommandShortcut v-if="cmd.shortcut">{{ cmd.shortcut }}</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          
          <CommandSeparator />
          
          <CommandGroup heading="Actions">
            <CommandItem
              v-for="cmd in actionCommands"
              :key="cmd.id"
              :value="cmd.id"
              @select="cmd.action"
            >
              <component :is="cmd.icon" class="mr-2 h-4 w-4" />
              <span>{{ cmd.label }}</span>
              <CommandShortcut v-if="cmd.shortcut">{{ cmd.shortcut }}</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          
          <CommandSeparator />
          
          <CommandGroup heading="Settings">
            <CommandItem
              v-for="cmd in settingsCommands"
              :key="cmd.id"
              :value="cmd.id"
              @select="cmd.action"
            >
              <component :is="cmd.icon" class="mr-2 h-4 w-4" />
              <span>{{ cmd.label }}</span>
              <CommandShortcut v-if="cmd.shortcut">{{ cmd.shortcut }}</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </DialogContent>
  </Dialog>
</template>
