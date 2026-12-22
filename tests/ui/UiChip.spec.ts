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

    it('wears its tone while not active, and the brand fill once active', () => {
        const warning = mount(UiChip, { props: { tone: 'warning' }, slots: { default: 'Held 3' } });
        expect(warning.classes()).toEqual(expect.arrayContaining(['bg-warning-surface', 'text-warning']));
        expect(warning.classes()).not.toContain('text-ink-muted');

        const active = mount(UiChip, { props: { tone: 'warning', active: true } });
        expect(active.classes()).toContain('bg-brand-600');
        expect(active.classes()).not.toContain('bg-warning-surface');

        expect(mount(UiChip).classes()).toContain('text-ink-muted');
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
