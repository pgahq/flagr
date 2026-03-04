import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export type Theme = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'flagr-ui-theme';
const SIDEBAR_STORAGE_KEY = 'flagr-ui-sidebar-collapsed';
const HAS_VISITED_KEY = 'flagr-ui-has-visited';

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getStoredTheme(): Theme {
  if (typeof localStorage === 'undefined') return 'system';
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
}

function getInitialSidebarCollapsed(): boolean {
  if (typeof localStorage === 'undefined') return false;
  
  const hasVisited = localStorage.getItem(HAS_VISITED_KEY) === 'true';
  if (!hasVisited) {
    localStorage.setItem(HAS_VISITED_KEY, 'true');
    return false;
  }
  
  return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
}

export const useUiStore = defineStore('ui', () => {
  const theme = ref<Theme>(getStoredTheme());
  const sidebarCollapsed = ref(getInitialSidebarCollapsed());
  const commandPaletteOpen = ref(false);
  const activeTab = ref('overview');
  
  const sidebarOpen = computed(() => !sidebarCollapsed.value);

  function applyTheme(newTheme: Theme) {
    const resolvedTheme = newTheme === 'system' ? getSystemTheme() : newTheme;
    const root = document.documentElement;

    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }

  function setTheme(newTheme: Theme) {
    theme.value = newTheme;
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    applyTheme(newTheme);
  }

  function toggleTheme() {
    const newTheme = theme.value === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value;
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed.value));
  }

  function setSidebarCollapsed(collapsed: boolean) {
    sidebarCollapsed.value = collapsed;
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
  }
  
  function collapseSidebar() {
    setSidebarCollapsed(true);
  }
  
  function expandSidebar() {
    setSidebarCollapsed(false);
  }

  function openCommandPalette() {
    commandPaletteOpen.value = true;
  }

  function closeCommandPalette() {
    commandPaletteOpen.value = false;
  }

  function toggleCommandPalette() {
    commandPaletteOpen.value = !commandPaletteOpen.value;
  }

  function setActiveTab(tab: string) {
    activeTab.value = tab;
  }

  function initTheme() {
    applyTheme(theme.value);

    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', () => {
        if (theme.value === 'system') {
          applyTheme('system');
        }
      });
    }
  }

  return {
    theme,
    sidebarOpen,
    sidebarCollapsed,
    commandPaletteOpen,
    activeTab,
    setTheme,
    toggleTheme,
    toggleSidebar,
    setSidebarCollapsed,
    collapseSidebar,
    expandSidebar,
    openCommandPalette,
    closeCommandPalette,
    toggleCommandPalette,
    setActiveTab,
    initTheme,
  };
});
