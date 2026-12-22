import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiBadge from '../../src/ui/UiBadge.vue';

describe('UiBadge', () => {
    it('is neutral by default and colored by tone', () => {
        expect(mount(UiBadge, { slots: { default: 'draft' } }).attributes('data-tone')).toBe('neutral');
        expect(mount(UiBadge, { props: { tone: 'success' } }).classes()).toContain('text-success');
        expect(mount(UiBadge, { props: { tone: 'warning' } }).classes()).toContain('text-warning');
        expect(mount(UiBadge, { props: { tone: 'info' } }).classes()).toContain('text-info');
    });

    it("wears Click's purple for what a record inherits", () => {
        const wrapper = mount(UiBadge, { props: { tone: 'purple' }, slots: { default: 'inherited' } });

        expect(wrapper.attributes('data-tone')).toBe('purple');
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['bg-purple-surface', 'text-purple']));
    });

    it('draws a dot, an outline and a small size on request', () => {
        const wrapper = mount(UiBadge, { props: { tone: 'danger', dot: true, outline: true, size: 'sm' }, slots: { default: 'missed' } });

        expect(wrapper.find('span[aria-hidden="true"]').classes()).toContain('bg-danger');
        expect(wrapper.classes()).toContain('border-danger');
        expect(wrapper.classes()).not.toContain('bg-danger-surface');
        expect(wrapper.classes()).toContain('text-[11px]');
    });

    it('fills itself with its tone when solid, its words and dot in the colour of the surface', () => {
        const wrapper = mount(UiBadge, { props: { tone: 'warning', solid: true, dot: true }, slots: { default: '3' } });

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['bg-warning', 'text-surface']));
        expect(wrapper.classes()).not.toContain('bg-warning-surface');
        expect(wrapper.find('span[aria-hidden="true"]').classes()).toContain('bg-surface');
        expect(mount(UiBadge, { props: { tone: 'danger', solid: true, outline: true } }).classes()).toContain('bg-danger');
    });
});
