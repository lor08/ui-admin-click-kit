import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import UiSelect from '../../src/ui/UiSelect.vue';

describe('UiSelect', () => {
    it('lists the options after the placeholder and emits the chosen value', async () => {
        const wrapper = mount(UiSelect, {
            props: {
                label: 'Zone',
                modelValue: '',
                placeholder: 'No team',
                options: [
                    { value: '1', label: 'North' },
                    { value: '2', label: 'South', disabled: true },
                ],
            },
        });

        expect(wrapper.findAll('option').map((option) => option.text())).toEqual(['No team', 'North', 'South']);
        expect(wrapper.findAll('option')[2]?.attributes('disabled')).toBeDefined();
        expect(wrapper.get('label').attributes('for')).toBe(wrapper.get('select').attributes('id'));

        await wrapper.get('select').setValue('1');

        expect(wrapper.emitted('update:modelValue')).toEqual([['1']]);
    });

    it('puts the options of a group under its caption, between plain options', async () => {
        const wrapper = mount(UiSelect, {
            props: {
                modelValue: 'spam',
                placeholder: 'Any outcome',
                options: [
                    { value: 'none', label: 'No outcome' },
                    { label: 'Billable', options: [{ value: 'booked', label: 'Booked' }, { value: 'quoted', label: 'Quoted' }] },
                    { label: 'Not billable', options: [{ value: 'spam', label: 'Spam' }, { value: 'wrong', label: 'Wrong number', disabled: true }] },
                ],
            },
        });

        expect(wrapper.findAll('select > option').map((option) => option.text())).toEqual(['Any outcome', 'No outcome']);
        const groups = wrapper.findAll('optgroup');
        expect(groups.map((group) => group.attributes('label'))).toEqual(['Billable', 'Not billable']);
        expect(groups.map((group) => group.findAll('option').map((option) => option.attributes('value')))).toEqual([['booked', 'quoted'], ['spam', 'wrong']]);
        expect(groups[1]?.findAll('option')[1]?.attributes('disabled')).toBeDefined();
        expect((wrapper.get('select').element as HTMLSelectElement).value).toBe('spam');

        await wrapper.get('select').setValue('quoted');
        expect(wrapper.emitted('update:modelValue')).toEqual([['quoted']]);
    });

    it('shows an error and marks the control invalid', () => {
        const wrapper = mount(UiSelect, { props: { label: 'Zone', modelValue: '', options: [], error: 'Pick one.' } });

        expect(wrapper.get('[data-test="error"]').text()).toBe('Pick one.');
        expect(wrapper.get('select').attributes('aria-invalid')).toBe('true');
    });
});
