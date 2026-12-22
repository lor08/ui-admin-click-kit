import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import UiChip from '../../src/ui/UiChip.vue';

describe('UiChip', () => {
    it('is a button that reports a pick and shows whether it is the active one', async () => {
        const wrapper = mount(UiChip, { props: { active: true }, slots: { default: 'Draft' } });

        expect(wrapper.element.tagName).toBe('BUTTON');
        expect(wrapper.attributes('aria-pressed')).toBe('true');
        expect(wrapper.classes()).toContain('bg-brand-600');

        await wrapper.trigger('click');
        expect(wrapper.emitted('select')).toHaveLength(1);
    });

    it('wears its tone while not active, and the brand fill once active without a tone', () => {
        const warning = mount(UiChip, { props: { tone: 'warning' }, slots: { default: 'Held 3' } });
        expect(warning.classes()).toEqual(expect.arrayContaining(['bg-warning-surface', 'text-warning']));
        expect(warning.classes()).not.toContain('text-ink-muted');

        const active = mount(UiChip, { props: { active: true } });
        expect(active.classes()).toEqual(expect.arrayContaining(['bg-brand-600', 'text-surface']));

        expect(mount(UiChip).classes()).toContain('text-ink-muted');
    });

    it('fills a chosen chip in its own tone: grey with bold words for neutral, solid for a state', () => {
        const grain = mount(UiChip, { props: { tone: 'neutral', active: true }, slots: { default: 'Weeks' } });
        expect(grain.classes()).toEqual(expect.arrayContaining(['bg-line', 'text-ink', 'font-semibold']));
        expect(grain.classes()).not.toContain('bg-brand-600');
        expect(grain.classes()).not.toContain('text-ink-muted');
        expect(grain.attributes('aria-pressed')).toBe('true');

        const held = mount(UiChip, { props: { tone: 'warning', active: true } });
        expect(held.classes()).toEqual(expect.arrayContaining(['bg-warning', 'text-surface']));
        expect(held.classes()).not.toContain('bg-warning-surface');
        expect(held.classes()).not.toContain('bg-brand-600');

        expect(mount(UiChip, { props: { tone: 'neutral' } }).classes()).toEqual(expect.arrayContaining(['bg-surface', 'text-ink-muted']));
    });

    it("looks like its neighbours until active with warn, then a pale amber fill with dark amber bold words, as Click's is-warn", () => {
        const idle = mount(UiChip, { props: { tone: 'neutral', warn: true }, slots: { default: 'No property' } });
        expect(idle.classes()).toEqual(mount(UiChip, { props: { tone: 'neutral' } }).classes());

        const picked = mount(UiChip, { props: { tone: 'neutral', warn: true, active: true }, slots: { default: 'No property' } });
        expect(picked.classes()).toEqual(expect.arrayContaining(['bg-warning-subtle', 'border-warning-fill/50', 'text-on-warning-subtle', 'font-semibold']));
        expect(picked.classes()).not.toContain('bg-line');
        expect(picked.classes()).not.toContain('bg-warning');
        expect(picked.attributes('aria-pressed')).toBe('true');
    });

    it("is the app's link with an href and a plain anchor for a hash", () => {
        const link = mount(UiChip, { props: { href: '/ui-kit/buttons', active: true } });
        expect(link.element.tagName).toBe('A');
        expect(link.attributes('href')).toBe('/ui-kit/buttons');
        expect(link.attributes('aria-current')).toBe('page');

        const anchor = mount(UiChip, { props: { href: '#UiTable', mono: true } });
        expect(anchor.attributes('href')).toBe('#UiTable');
        expect(anchor.classes()).toContain('font-mono');
    });
});
