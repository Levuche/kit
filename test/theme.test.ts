import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../src/theme.css', import.meta.url), 'utf8');

/** The --lv-* names a selector's block defines. */
function tokens(selector: string): string[] {
  const start = css.indexOf(selector);
  expect(start, `${selector} should be in theme.css`).toBeGreaterThan(-1);
  const block = css.slice(start, css.indexOf('}', start));
  return [...block.matchAll(/(--lv-[a-z0-9-]+):/g)]
    .map((m) => m[1] ?? '')
    .sort();
}

/** A mode's --lv-* values, by name. */
function values(selector: string): Map<string, string> {
  const start = css.indexOf(selector);
  const block = css.slice(start, css.indexOf('}', start));
  return new Map(
    [...block.matchAll(/(--lv-[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [
      m[1] ?? '',
      (m[2] ?? '').trim(),
    ])
  );
}

/** WCAG 2.2 contrast ratio of two #rrggbb colours. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (bl ?? 0);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

const modes = {
  light: "[data-lv='light'] {",
  dark: "[data-lv='dark'] {",
} as const;

/** [text, background, minimum] pairs the redesign uses (tokens v2.0). */
const pairs: [string, string, number][] = [
  ...['text', 'text-2', 'text-3', 'link', 'danger', 'success'].flatMap((fg) =>
    ['canvas', 'surface', 'surface-2'].map((bg): [string, string, number] => [
      fg,
      bg,
      4.5,
    ])
  ),
  ['text', 'surface-3', 4.5],
  ['accent-strong', 'surface', 4.5],
  ['accent-strong', 'canvas', 4.5],
  ['on-primary', 'primary', 4.5],
  ['on-primary', 'primary-hover', 4.5],
  ['on-primary', 'primary-active', 4.5],
  ['on-accent', 'accent', 4.5],
  ['on-brand', 'brand', 4.5],
  ['on-brand-soft', 'brand-soft', 4.5],
  ['on-accent-soft', 'accent-soft', 4.5],
  ['on-success-soft', 'success-soft', 4.5],
  ['on-danger', 'danger', 4.5],
  ['on-danger', 'danger-hover', 4.5],
  ['on-danger-soft', 'danger-soft', 4.5],
  ['on-tooltip', 'tooltip', 4.5],
  ['tooltip-ok', 'tooltip', 3],
  ['tooltip-err', 'tooltip', 3],
  ['line-strong', 'surface', 3],
  ['line-strong', 'canvas', 3],
  ['focus', 'surface', 3],
  ['focus', 'canvas', 3],
];

describe('theme.css', () => {
  it('defines the same tokens in light and dark', () => {
    const light = tokens("[data-lv='light'] {");
    const dark = tokens("[data-lv='dark'] {");
    expect(light.length).toBeGreaterThan(20);
    expect(dark).toEqual(light);
  });

  it('maps every token for Tailwind', () => {
    for (const name of tokens("[data-lv='light'] {")) {
      expect(css).toContain(`--color-${name.slice(2)}: var(${name});`);
    }
  });

  it.each(Object.entries(modes))(
    'keeps every redesign colour pair readable in %s',
    (_, selector) => {
      const v = values(selector);
      for (const [fg, bg, min] of pairs) {
        const a = v.get(`--lv-${fg}`) ?? '';
        const b = v.get(`--lv-${bg}`) ?? '';
        expect(a, `--lv-${fg}`).toMatch(/^#[0-9a-f]{6}$/);
        expect(b, `--lv-${bg}`).toMatch(/^#[0-9a-f]{6}$/);
        expect(
          contrast(a, b),
          `--lv-${fg} on --lv-${bg}`
        ).toBeGreaterThanOrEqual(min);
      }
    }
  );

  it('has no v1 names left, and maps shadcn onto v2.0', () => {
    for (const v1 of [
      'bg',
      'card',
      'border',
      'field-border',
      'brand-2',
      'success-bg',
      'danger-border',
      'shadow',
    ]) {
      expect(css).not.toContain(`--lv-${v1}:`);
      expect(css).not.toContain(`--color-lv-${v1}:`);
    }
    expect(css).not.toContain('--shadow-lv:');
    expect(css).toContain('--background: var(--lv-canvas);');
    expect(css).toContain('--card: var(--lv-surface);');
    expect(css).toContain('--popover: var(--lv-surface);');
    expect(css).toContain('--border: var(--lv-line);');
    expect(css).toContain('--input: var(--lv-line-strong);');
    // canvas is the page, surface the cards on it
    expect(values(modes.light).get('--lv-canvas')).toBe('#f6f7fd');
    expect(values(modes.light).get('--lv-surface')).toBe('#ffffff');
  });

  it('does not import Tailwind itself', () => {
    expect(css).not.toMatch(/^@import\s+['"]tailwindcss['"]/m);
  });
});

const app = readFileSync(new URL('../src/app.css', import.meta.url), 'utf8');

describe('app.css', () => {
  it('only adds app- names, so levuche.com and creator blocks keep theirs', () => {
    const names = [
      ...app.matchAll(
        /^\s*--(text|spacing|container|radius|shadow|ease|font)-([a-z0-9-]+):/gm
      ),
    ].map((m) => `${m[1]}-${m[2]}`);
    expect(names.length).toBeGreaterThan(20);
    for (const name of names) expect(name).toMatch(/^[a-z]+-app(-|$)/);
  });

  it('never changes the shared control sizes or fonts', () => {
    expect(app).not.toMatch(/--levuche-control(-md|-lg)?:/);
    expect(app).not.toMatch(/--font-sans:/);
  });

  it('keeps every control at 44 px on touch', () => {
    const touch = app.slice(app.indexOf('@media (pointer: coarse)'));
    const block = touch.slice(0, touch.indexOf('}\n}'));
    for (const size of ['-xs', '-sm', '', '-lg'])
      expect(block).toContain(`--levuche-app-control${size}: 2.75rem;`);
  });

  it('sets no text smaller than 12 px', () => {
    for (const m of app.matchAll(/--text-app-[a-z-]+:\s*([0-9.]+)rem;/g))
      expect(Number(m[1])).toBeGreaterThanOrEqual(0.75);
  });
});
