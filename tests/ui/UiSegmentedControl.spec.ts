import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiSegmentedControl from '../../src/ui/UiSegmentedControl.vue';

const options = [
    { value: 'board', label: 'Board' },
    { value: 'list', label: 'List' },
    { value: 'table', label: 'Table', disabled: true },
];

describe('UiSegmentedControl', () => {
    it('is one group of joined buttons, the chosen one filled and pressed', () => {
        const wrapper = mount(UiSegmentedControl, { props: { modelValue: 'board', options, label: 'View' } });

        const group = wrapper.get('[role="group"]');
        expect(group.attributes('aria-label')).toBe('View');
        const buttons = wrapper.findAll('button');
        expect(buttons.map((button) => button.text())).toEqual(['Board', 'List', 'Table']);
        expect(buttons.map((button) => button.attributes('aria-pressed'))).toEqual(['true', 'false', 'false']);
        expect(buttons[0]!.classes()).toEqual(expect.arrayContaining(['bg-brand-600', 'text-surface', 'first:rounded-l-control', 'last:rounded-r-control', '-ml-px']));
        expect(buttons[1]!.classes()).toEqual(expect.arrayContaining(['border-ink-muted', 'text-ink']));
        expect(buttons[1]!.classes()).not.toContain('bg-brand-600');
        expect(buttons[0]!.classes()).toContain('h-8');
    });

    it("draws Click's btn-outline-secondary group with tone neutral: grey words, the chosen one filled grey", () => {
        const wrapper = mount(UiSegmentedControl, { props: { modelValue: 'list', options, tone: 'neutral' } });

        const buttons = wrapper.findAll('button');
        expect(buttons[1]!.classes()).toEqual(expect.arrayContaining(['border-ink-muted', 'bg-ink-muted', 'text-surface']));
        expect(buttons[1]!.classes()).not.toContain('bg-brand-600');
        expect(buttons[0]!.classes()).toEqual(expect.arrayContaining(['border-ink-muted', 'bg-surface', 'text-ink-muted']));
        expect(buttons[0]!.classes()).not.toContain('text-ink');
        expect(buttons.map((button) => button.attributes('aria-pressed'))).toEqual(['false', 'true', 'false']);
    });

    it('reports another choice, not the chosen one again nor a disabled one', async () => {
        const wrapper = mount(UiSegmentedControl, { props: { modelValue: 'board', options } });

        await wrapper.get('[data-value="board"]').trigger('click');
        expect(wrapper.emitted('update:modelValue')).toBeUndefined();

        await wrapper.get('[data-value="list"]').trigger('click');
        expect(wrapper.emitted('update:modelValue')).toEqual([['list']]);

        expect(wrapper.get('[data-value="table"]').attributes('disabled')).toBeDefined();
    });

    it('disables every button at once and grows with size md', () => {
        const wrapper = mount(UiSegmentedControl, { props: { modelValue: 'list', options, disabled: true, size: 'md' } });

        expect(wrapper.findAll('button').every((button) => button.attributes('disabled') !== undefined)).toBe(true);
        expect(wrapper.get('[data-value="list"]').classes()).toEqual(expect.arrayContaining(['h-9', 'text-sm']));
    });
});
