import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiCheckbox from '../../src/ui/UiCheckbox.vue';

describe('UiCheckbox', () => {
    it('is a labelled checkbox with a description that emits its state', async () => {
        const wrapper = mount(UiCheckbox, { props: { modelValue: false, label: 'Primary', description: 'The number we call first' } });

        expect(wrapper.get('label').text()).toContain('Primary');
        expect(wrapper.get('label').text()).toContain('The number we call first');
        expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('input').attributes('id'));
        expect(wrapper.get('input').attributes('aria-describedby')).toBeDefined();

        await wrapper.get('input').setValue(true);

        expect(wrapper.emitted('update:modelValue')).toEqual([[true]]);
    });

    it('can stand for a group that is partly checked', () => {
        const wrapper = mount(UiCheckbox, { props: { modelValue: false, label: 'People', indeterminate: true } });
        const input = wrapper.get('input').element as HTMLInputElement;

        expect(input.indeterminate).toBe(true);
        expect(wrapper.get('input').attributes('aria-checked')).toBe('mixed');
        expect(mount(UiCheckbox, { props: { modelValue: true, label: 'projects.view', mono: true } }).find('.font-mono').exists()).toBe(true);
    });

    it('can be disabled and in error', () => {
        const wrapper = mount(UiCheckbox, { props: { modelValue: true, label: 'Terms', disabled: true, error: 'You must accept.' } });

        expect(wrapper.get('input').attributes('disabled')).toBeDefined();
        expect(wrapper.get('input').attributes('aria-invalid')).toBe('true');
        expect(wrapper.get('[data-test="error"]').text()).toBe('You must accept.');
    });

    it('is a bare box named for assistive tech when its label is hidden', () => {
        const wrapper = mount(UiCheckbox, { props: { modelValue: false, label: 'Select row 12', hideLabel: true } });

        expect(wrapper.get('[data-test="checkbox-label"]').classes()).toContain('sr-only');
        expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('input').attributes('id'));
        expect(wrapper.get('label').text()).toBe('Select row 12');
    });

    it('puts aria-label and data attributes on the input and class on the wrapper', () => {
        const wrapper = mount(UiCheckbox, { props: { modelValue: true, label: '', hideLabel: true }, attrs: { 'aria-label': 'Select call 7', 'data-row': '7', class: 'mx-auto' } });

        expect(wrapper.get('input').attributes('aria-label')).toBe('Select call 7');
        expect(wrapper.get('input').attributes('data-row')).toBe('7');
        expect(wrapper.attributes('aria-label')).toBeUndefined();
        expect(wrapper.classes()).toContain('mx-auto');
        expect(wrapper.get('input').classes()).not.toContain('mx-auto');
    });
});
