import { describe, it, expect } from 'vitest';

describe('Project Setup', () => {
  it('vitest is configured correctly', () => {
    expect(true).toBe(true);
  });

  it('can perform basic assertions', () => {
    expect(1 + 1).toBe(2);
    expect('flagr').toContain('flag');
  });
});
