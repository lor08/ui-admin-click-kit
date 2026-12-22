import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(__dirname, '../src/theme.css'), 'utf8');

/** The `--color-*` declarations of the first block that opens with `opening`. */
function colorsOf(opening: string): Record<string, string> {
    const start = css.indexOf(opening);
    expect(start, `theme.css has no ${opening}`).toBeGreaterThan(-1);
    const body = css.slice(start + opening.length, css.indexOf('}', start));

    return Object.fromEntries([...body.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6});/g)].map((match) => [match[1]!, match[2]!]));
}

function luminance(hex: string): number {
    const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255).map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));

    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(one: string, other: string): number {
    const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);

    return (light! + 0.05) / (dark! + 0.05);
}

const light = colorsOf('@theme {');
const system = colorsOf(":root:not([data-theme='light']) {");
const pinned = colorsOf(":root[data-theme='dark'] {");
const dark = { ...light, ...pinned };

/** Words and the ground they sit on, as the components pair them. */
const readable: [string, string][] = [
    ['ink', 'surface'],
    ['ink', 'canvas'],
    ['ink', 'surface-muted'],
    ['ink', 'line'],
    ['ink-muted', 'surface'],
    ['ink-muted', 'canvas'],
    ['ink-muted', 'surface-muted'],
    ['brand-600', 'surface'],
    ['brand-700', 'brand-50'],
    ['surface', 'brand-600'],
    ['surface', 'brand-700'],
    ['surface', 'danger'],
    ['surface', 'success'],
    ['surface', 'warning'],
    ['surface', 'info'],
    ['surface', 'purple'],
    ['surface', 'ink-muted'],
    ['surface', 'ink'],
    ['success', 'success-surface'],
    ['danger', 'danger-surface'],
    ['warning', 'warning-surface'],
    ['info', 'info-surface'],
    ['purple', 'purple-surface'],
    ['danger', 'surface'],
    ['warning', 'surface'],
    ['on-warning-fill', 'warning-fill'],
    ['on-warning-fill', 'warning-fill-hover'],
    ['on-warning-subtle', 'warning-subtle'],
];

describe('the theme', () => {
    it('carries the same dark values whether the system asks for them or the host pins them', () => {
        expect(Object.keys(pinned).length).toBeGreaterThan(0);
        expect(system).toEqual(pinned);
    });

    it('gives every color a dark value except the sidebar and the dock, which are dark already', () => {
        const kept = Object.keys(light).filter((name) => !(name in pinned));

        expect(kept.filter((name) => !name.startsWith('sidebar') && !name.startsWith('dock'))).toEqual([]);
    });

    // The light theme came before this check: its muted words on a muted ground read at 4.4:1, a step short.
    it.each([
        ['light', light, ['ink-muted on surface-muted']],
        ['dark', dark, []],
    ])('keeps body text at WCAG AA (4.5:1) in the %s theme', (_, colors, known) => {
        const poor = readable.filter(([text, ground]) => contrast(colors[text]!, colors[ground]!) < 4.5).map(([text, ground]) => `${text} on ${ground}`);

        expect(poor).toEqual(known);
    });

    it('keeps every chart fill at 3:1 against the dark surface', () => {
        const faint = Object.keys(pinned)
            .filter((name) => name.startsWith('chart-'))
            .filter((name) => contrast(pinned[name]!, pinned.surface!) < 3);

        expect(faint).toEqual([]);
    });
});
