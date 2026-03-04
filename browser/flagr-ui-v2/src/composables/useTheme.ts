import { computed, onMounted } from 'vue';
import { useUiStore, type Theme } from '@/stores/ui';

export function useTheme() {
  const uiStore = useUiStore();

  const theme = computed(() => uiStore.theme);
  const isDark = computed(() => {
    if (uiStore.theme === 'system') {
      if (typeof window === 'undefined') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return uiStore.theme === 'dark';
  });
  
  const isSystem = computed(() => uiStore.theme === 'system');

  function setTheme(newTheme: Theme) {
    uiStore.setTheme(newTheme);
  }

  function toggleTheme() {
    uiStore.toggleTheme();
  }
  
  function cycleTheme() {
    const order: Theme[] = ['light', 'dark', 'system'];
    const currentIndex = order.indexOf(uiStore.theme);
    const nextIndex = (currentIndex + 1) % order.length;
    const nextTheme = order[nextIndex];
    if (nextTheme) {
      uiStore.setTheme(nextTheme);
    }
  }

  onMounted(() => {
    uiStore.initTheme();
  });

  return {
    theme,
    isDark,
    isSystem,
    setTheme,
    toggleTheme,
    cycleTheme,
  };
}
