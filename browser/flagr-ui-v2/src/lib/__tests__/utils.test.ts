import { describe, it, expect } from 'vitest';
import { cn } from '../utils';

describe('cn utility', () => {
  describe('basic class merging', () => {
    it('merges single class names', () => {
      expect(cn('foo', 'bar')).toBe('foo bar');
    });

    it('handles multiple classes', () => {
      expect(cn('a', 'b', 'c', 'd')).toBe('a b c d');
    });

    it('handles empty strings', () => {
      expect(cn('foo', '', 'bar')).toBe('foo bar');
    });

    it('handles undefined values', () => {
      expect(cn('foo', undefined, 'bar')).toBe('foo bar');
    });

    it('handles null values', () => {
      expect(cn('foo', null, 'bar')).toBe('foo bar');
    });
  });

  describe('conditional classes', () => {
    it('handles boolean conditions', () => {
      expect(cn('foo', true && 'bar', false && 'baz')).toBe('foo bar');
    });

    it('handles ternary expressions', () => {
      const condition = true;
      expect(cn('base', condition ? 'true-class' : 'false-class')).toBe('base true-class');
    });

    it('handles complex conditions', () => {
      const isActive = true;
      const isDisabled = false;
      expect(
        cn('btn', isActive && 'btn-active', isDisabled && 'btn-disabled')
      ).toBe('btn btn-active');
    });
  });

  describe('tailwind class conflicts', () => {
    it('resolves padding conflicts', () => {
      expect(cn('p-4', 'p-8')).toBe('p-8');
    });

    it('resolves margin conflicts', () => {
      expect(cn('m-2', 'm-4', 'm-8')).toBe('m-8');
    });

    it('resolves text size conflicts', () => {
      expect(cn('text-sm', 'text-lg')).toBe('text-lg');
    });

    it('resolves text color conflicts', () => {
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });

    it('resolves background color conflicts', () => {
      expect(cn('bg-white', 'bg-gray-100')).toBe('bg-gray-100');
    });

    it('preserves non-conflicting classes', () => {
      expect(cn('p-4', 'm-2', 'text-sm', 'font-bold')).toBe('p-4 m-2 text-sm font-bold');
    });

    it('handles flexbox conflicts', () => {
      expect(cn('flex', 'flex-col', 'flex-row')).toBe('flex flex-row');
    });

    it('handles display conflicts', () => {
      expect(cn('block', 'inline', 'flex')).toBe('flex');
    });

    it('handles border radius conflicts', () => {
      expect(cn('rounded-sm', 'rounded-lg')).toBe('rounded-lg');
    });

    it('resolves width conflicts', () => {
      expect(cn('w-4', 'w-full')).toBe('w-full');
    });

    it('resolves height conflicts', () => {
      expect(cn('h-auto', 'h-screen')).toBe('h-screen');
    });
  });

  describe('object syntax', () => {
    it('handles object with true values', () => {
      expect(cn({ foo: true, bar: false, baz: true })).toBe('foo baz');
    });

    it('handles mixed inputs', () => {
      expect(cn('base', { active: true, disabled: false }, 'extra')).toBe('base active extra');
    });
  });

  describe('array syntax', () => {
    it('handles arrays of classes', () => {
      expect(cn(['foo', 'bar'], 'baz')).toBe('foo bar baz');
    });

    it('handles nested arrays', () => {
      expect(cn(['a', ['b', 'c']], 'd')).toBe('a b c d');
    });
  });

  describe('edge cases', () => {
    it('returns empty string for no arguments', () => {
      expect(cn()).toBe('');
    });

    it('returns empty string for all falsy values', () => {
      expect(cn(null, undefined, false, '')).toBe('');
    });

    it('trims whitespace', () => {
      expect(cn(' foo ', ' bar ')).toBe('foo bar');
    });

    it('handles numeric zero (falsy)', () => {
      expect(cn('foo', 0 && 'bar', 'baz')).toBe('foo baz');
    });
  });

  describe('responsive prefixes', () => {
    it('preserves responsive prefix classes', () => {
      expect(cn('md:p-4', 'lg:p-8')).toBe('md:p-4 lg:p-8');
    });

    it('resolves conflicts within same breakpoint', () => {
      expect(cn('md:p-4', 'md:p-8')).toBe('md:p-8');
    });
  });

  describe('state variants', () => {
    it('preserves hover states', () => {
      expect(cn('hover:bg-blue-500', 'hover:bg-red-500')).toBe('hover:bg-red-500');
    });

    it('preserves focus states', () => {
      expect(cn('bg-white', 'focus:bg-gray-100')).toBe('bg-white focus:bg-gray-100');
    });
  });

  describe('dark mode', () => {
    it('preserves dark mode classes', () => {
      expect(cn('bg-white', 'dark:bg-gray-900')).toBe('bg-white dark:bg-gray-900');
    });

    it('resolves dark mode conflicts', () => {
      expect(cn('dark:bg-gray-800', 'dark:bg-gray-900')).toBe('dark:bg-gray-900');
    });
  });

  describe('arbitrary values', () => {
    it('handles arbitrary values', () => {
      expect(cn('w-[100px]', 'h-[50px]')).toBe('w-[100px] h-[50px]');
    });

    it('resolves conflicts with arbitrary values', () => {
      expect(cn('w-4', 'w-[100px]')).toBe('w-[100px]');
    });
  });
});
