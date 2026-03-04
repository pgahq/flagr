import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useTheme } from '../useTheme';
import { useUiStore } from '@/stores/ui';

vi.mock('vue', async () => {
  const actual = await vi.importActual('vue');
  return {
    ...actual,
    onMounted: vi.fn((fn: () => void) => fn()),
  };
});

describe('useTheme', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('returns theme from ui store', () => {
    const { theme } = useTheme();
    expect(theme.value).toBe('system');
  });

  it('sets theme through composable', () => {
    const { setTheme, theme } = useTheme();

    setTheme('dark');
    expect(theme.value).toBe('dark');

    setTheme('light');
    expect(theme.value).toBe('light');
  });

  it('toggles theme between light and dark', () => {
    const { toggleTheme, theme, setTheme } = useTheme();

    setTheme('light');
    toggleTheme();
    expect(theme.value).toBe('dark');

    toggleTheme();
    expect(theme.value).toBe('light');
  });

  it('cycles through themes', () => {
    const { cycleTheme, theme, setTheme } = useTheme();

    setTheme('light');
    cycleTheme();
    expect(theme.value).toBe('dark');

    cycleTheme();
    expect(theme.value).toBe('system');

    cycleTheme();
    expect(theme.value).toBe('light');
  });

  describe('isDark', () => {
    it('returns true when theme is dark', () => {
      const { isDark, setTheme } = useTheme();
      setTheme('dark');
      expect(isDark.value).toBe(true);
    });

    it('returns false when theme is light', () => {
      const { isDark, setTheme } = useTheme();
      setTheme('light');
      expect(isDark.value).toBe(false);
    });

    it('follows system preference when theme is system', () => {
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

      const { isDark, setTheme } = useTheme();
      setTheme('system');
      expect(isDark.value).toBe(true);
    });
  });

  describe('isSystem', () => {
    it('returns true when theme is system', () => {
      const { isSystem } = useTheme();
      expect(isSystem.value).toBe(true);
    });

    it('returns false when theme is not system', () => {
      const { isSystem, setTheme } = useTheme();

      setTheme('dark');
      expect(isSystem.value).toBe(false);

      setTheme('light');
      expect(isSystem.value).toBe(false);
    });
  });

  it('initializes theme on mount', () => {
    const uiStore = useUiStore();
    const initThemeSpy = vi.spyOn(uiStore, 'initTheme');

    useTheme();

    expect(initThemeSpy).toHaveBeenCalled();
  });
});
