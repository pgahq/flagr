import { onScopeDispose, computed } from 'vue';
import { useUiStore } from '@/stores/ui';
import { useRouter } from 'vue-router';

let isKeyboardListenerRegistered = false;
let keydownHandler: ((e: KeyboardEvent) => void) | null = null;
let routerInstance: ReturnType<typeof useRouter> | null = null;

function getUiStore() {
  return useUiStore();
}

function isInputFocused(): boolean {
  const activeElement = document.activeElement;
  if (!activeElement) return false;
  const tagName = activeElement.tagName.toLowerCase();
  return (
    tagName === 'input' ||
    tagName === 'textarea' ||
    tagName === 'select' ||
    (activeElement as HTMLElement).isContentEditable
  );
}

function createKeydownHandler() {
  return (e: KeyboardEvent) => {
    const uiStore = getUiStore();
    const key = e.key.toLowerCase();
    
    // Cmd/Ctrl+K - Toggle command palette (works even in inputs)
    if ((e.metaKey || e.ctrlKey) && key === 'k') {
      e.preventDefault();
      e.stopPropagation();
      uiStore.toggleCommandPalette();
      return;
    }
    
    // Cmd/Ctrl+\ - Toggle sidebar (works even in inputs)
    if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
      e.preventDefault();
      uiStore.toggleSidebar();
      return;
    }
    
    // Escape - Close command palette
    if (e.key === 'Escape' && uiStore.commandPaletteOpen) {
      e.preventDefault();
      uiStore.closeCommandPalette();
      return;
    }
    
    // Skip other shortcuts if command palette is open or input is focused
    if (uiStore.commandPaletteOpen || isInputFocused()) {
      return;
    }
    
    // Skip if modifier keys are pressed (except for Cmd/Ctrl shortcuts above)
    if (e.metaKey || e.ctrlKey || e.altKey) {
      return;
    }
    
    // "N" key - Create new flag
    if (key === 'n' && routerInstance) {
      e.preventDefault();
      routerInstance.push('/?create=true');
      return;
    }
  };
}

function registerKeyboardListener() {
  if (isKeyboardListenerRegistered) return;
  
  keydownHandler = createKeydownHandler();
  window.addEventListener('keydown', keydownHandler, true);
  isKeyboardListenerRegistered = true;
}

export function useCommandPalette() {
  const uiStore = useUiStore();
  
  // Store router instance for keyboard shortcuts
  try {
    routerInstance = useRouter();
  } catch {
    // Router not available yet, will be set later
  }

  // Register keyboard listener on first use
  registerKeyboardListener();

  const isOpen = computed({
    get: () => uiStore.commandPaletteOpen,
    set: (value: boolean) => {
      if (value) {
        uiStore.openCommandPalette();
      } else {
        uiStore.closeCommandPalette();
      }
    },
  });

  function open() {
    uiStore.openCommandPalette();
  }

  function close() {
    uiStore.closeCommandPalette();
  }

  function toggle() {
    uiStore.toggleCommandPalette();
  }

  return {
    isOpen,
    open,
    close,
    toggle,
  };
}
