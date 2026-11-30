import { describe, expect, it } from 'vitest';
import { cn } from '../cn';

describe('cn', () => {
  it('keeps custom type sizes alongside colours', () => {
    expect(cn('text-headline-xl text-ink')).toBe('text-headline-xl text-ink');
    expect(cn('eyebrow text-accent-text', 'text-ink-muted')).toBe('eyebrow text-ink-muted');
    expect(cn('text-headline-m', 'text-headline-l')).toBe('text-headline-l');
  });
});
