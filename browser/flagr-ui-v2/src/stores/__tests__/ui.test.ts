import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useUiStore } from '../ui';

describe('UI Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('theme', () => {
    it('defaults to system theme', () => {
      const store = useUiStore();
      expect(store.theme).toBe('system');
    });

    it('loads theme from localStorage', () => {
      localStorage.setItem('flagr-ui-theme', 'dark');
      setActivePinia(createPinia());
      const store = useUiStore();
      expect(store.theme).toBe('dark');
    });

    it('sets theme and persists to localStorage', () => {
      const store = useUiStore();
      store.setTheme('dark');

      expect(store.theme).toBe('dark');
      expect(localStorage.setItem).toHaveBeenCalledWith('flagr-ui-theme', 'dark');
    });

    it('toggles between light and dark', () => {
      const store = useUiStore();
      store.setTheme('light');

      store.toggleTheme();
      expect(store.theme).toBe('dark');

      store.toggleTheme();
      expect(store.theme).toBe('light');
    });

    it('applies dark class to document', () => {
      const store = useUiStore();
      const root = document.documentElement;

      store.setTheme('dark');
      expect(root.classList.contains('dark')).toBe(true);

      store.setTheme('light');
      expect(root.classList.contains('dark')).toBe(false);
    });
  });

  describe('sidebar', () => {
    it('defaults to expanded on first visit', () => {
      const store = useUiStore();
      expect(store.sidebarCollapsed).toBe(false);
      expect(store.sidebarOpen).toBe(true);
    });

    it('toggles sidebar state', () => {
      const store = useUiStore();
      const initial = store.sidebarCollapsed;

      store.toggleSidebar();
      expect(store.sidebarCollapsed).toBe(!initial);

      store.toggleSidebar();
      expect(store.sidebarCollapsed).toBe(initial);
    });

    it('collapses sidebar', () => {
      const store = useUiStore();
      store.collapseSidebar();

      expect(store.sidebarCollapsed).toBe(true);
      expect(store.sidebarOpen).toBe(false);
      expect(localStorage.setItem).toHaveBeenCalledWith('flagr-ui-sidebar-collapsed', 'true');
    });

    it('expands sidebar', () => {
      const store = useUiStore();
      store.collapseSidebar();
      store.expandSidebar();

      expect(store.sidebarCollapsed).toBe(false);
      expect(store.sidebarOpen).toBe(true);
      expect(localStorage.setItem).toHaveBeenCalledWith('flagr-ui-sidebar-collapsed', 'false');
    });

    it('sets sidebar collapsed state directly', () => {
      const store = useUiStore();

      store.setSidebarCollapsed(true);
      expect(store.sidebarCollapsed).toBe(true);

      store.setSidebarCollapsed(false);
      expect(store.sidebarCollapsed).toBe(false);
    });

    it('persists sidebar state to localStorage', () => {
      const store = useUiStore();
      store.toggleSidebar();

      expect(localStorage.setItem).toHaveBeenCalledWith('flagr-ui-sidebar-collapsed', 'true');
    });
  });

  describe('command palette', () => {
    it('defaults to closed', () => {
      const store = useUiStore();
      expect(store.commandPaletteOpen).toBe(false);
    });

    it('opens command palette', () => {
      const store = useUiStore();
      store.openCommandPalette();
      expect(store.commandPaletteOpen).toBe(true);
    });

    it('closes command palette', () => {
      const store = useUiStore();
      store.openCommandPalette();
      store.closeCommandPalette();
      expect(store.commandPaletteOpen).toBe(false);
    });

    it('toggles command palette', () => {
      const store = useUiStore();

      store.toggleCommandPalette();
      expect(store.commandPaletteOpen).toBe(true);

      store.toggleCommandPalette();
      expect(store.commandPaletteOpen).toBe(false);
    });
  });

  describe('active tab', () => {
    it('defaults to overview', () => {
      const store = useUiStore();
      expect(store.activeTab).toBe('overview');
    });

    it('sets active tab', () => {
      const store = useUiStore();

      store.setActiveTab('targeting');
      expect(store.activeTab).toBe('targeting');

      store.setActiveTab('history');
      expect(store.activeTab).toBe('history');
    });
  });

  describe('initTheme', () => {
    it('initializes theme on startup', () => {
      const store = useUiStore();
      store.setTheme('dark');

      store.initTheme();

      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('responds to system theme when set to system', () => {
      const matchMediaMock = vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: matchMediaMock,
      });

      const store = useUiStore();
      store.setTheme('system');
      store.initTheme();

      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });
});
