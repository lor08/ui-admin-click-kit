import { DOMWrapper, flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import UiCombobox from '../../src/ui/UiCombobox.vue';

const options = [
    { key: 'create', name: 'Create "ann"' },
    { key: 'ann', name: 'Jane Doe' },
    { key: 'hint', name: '12 Elm Street', heading: 'Address suggestions' },
];

/** The list floats in a popover outside the component. */
const body = (): DOMWrapper<HTMLElement> => new DOMWrapper(document.body);
const shownOptions = (): string[] => body().findAll('[data-test="combobox-option"]').map((option) => option.text());

describe('UiCombobox', () => {
    afterEach(() => {
        document.body.replaceChildren();
    });

    it('lists the options under the box with a caption where a group starts, and picks one by keyboard or click', async () => {
        const wrapper = mount(UiCombobox, {
            props: { modelValue: '', options, label: 'Find a person', message: null },
            slots: { option: '<template #option="{ option }">{{ option.name }}</template>' },
            attrs: { 'data-test': 'person' },
            attachTo: document.body,
        });
        const input = wrapper.get('[data-test="person"] input');
        expect(input.attributes('aria-expanded')).toBe('false');
        expect(body().find('[data-test="combobox-list"]').exists()).toBe(false);

        await wrapper.setProps({ modelValue: 'ann' });
        await flushPromises();
        expect(input.attributes('aria-expanded')).toBe('true');
        expect(shownOptions()).toEqual(['Create "ann"', 'Jane Doe', '12 Elm Street']);
        expect(body().get('[role="presentation"]').text()).toBe('Address suggestions');
        expect(body().get('[role="listbox"]').attributes('id')).toBe(input.attributes('aria-controls'));

        await input.trigger('keydown', { key: 'ArrowDown' });
        await input.trigger('keydown', { key: 'Enter' });
        expect(wrapper.emitted('select')?.[0]).toEqual([options[1]]);

        await wrapper.setProps({ modelValue: 'anna' });
        await flushPromises();
        await body().findAll('[data-test="combobox-option"]')[2]?.trigger('click');
        expect(wrapper.emitted('select')?.[1]).toEqual([options[2]]);
        await flushPromises();
        expect(body().find('[data-test="combobox-list"]').exists()).toBe(false);
        wrapper.unmount();
    });

    it('makes the first option `prefer` passes the one Enter takes, and waits while loading', async () => {
        const wrapper = mount(UiCombobox, {
            props: { modelValue: 'ann', options: [], prefer: (option: { key: string }) => option.key === 'ann' },
            slots: { option: '<template #option="{ option }">{{ option.name }}</template>' },
            attachTo: document.body,
        });
        const input = wrapper.get('input');
        await input.trigger('focusin');

        await wrapper.setProps({ options, loading: true });
        await input.trigger('keydown', { key: 'Enter' });
        expect(wrapper.emitted('select')).toBeUndefined();

        await wrapper.setProps({ loading: false });
        await flushPromises();
        expect(body().findAll('[data-test="combobox-option"]')[1]?.attributes('aria-selected')).toBe('true');
        await input.trigger('keydown', { key: 'Enter' });
        expect(wrapper.emitted('select')?.[0]).toEqual([options[1]]);

        await wrapper.setProps({ options: options.filter((option) => option.key !== 'ann') });
        await input.trigger('focusin');
        await input.trigger('keydown', { key: 'Enter' });
        expect(wrapper.emitted('select')?.[1]).toEqual([options[0]]);
        wrapper.unmount();
    });

    it('greys out its box and keeps the list shut while disabled', async () => {
        const wrapper = mount(UiCombobox, {
            props: { modelValue: '', options, label: 'Channel', disabled: true },
            slots: { option: '<template #option="{ option }">{{ option.name }}</template>' },
            attachTo: document.body,
        });
        const input = wrapper.get('input');
        expect(input.attributes('disabled')).toBeDefined();

        await wrapper.setProps({ modelValue: 'ann' });
        await flushPromises();
        expect(input.attributes('aria-expanded')).toBe('false');
        expect(body().find('[data-test="combobox-list"]').exists()).toBe(false);
        expect(wrapper.find('[data-test="clear"]').exists()).toBe(false);

        await wrapper.setProps({ disabled: false });
        await flushPromises();
        expect(input.attributes('disabled')).toBeUndefined();
        expect(shownOptions()).toEqual(['Create "ann"', 'Jane Doe', '12 Elm Street']);
        wrapper.unmount();
    });

    it('shows its message above the options', async () => {
        const wrapper = mount(UiCombobox, { props: { modelValue: 'an', options: [], label: 'Find a person', message: 'Type at least three characters.' }, attachTo: document.body });
        await wrapper.setProps({ modelValue: 'an ' });
        await flushPromises();

        expect(body().get('[data-test="combobox-message"]').text()).toBe('Type at least three characters.');
        expect(shownOptions()).toEqual([]);
        wrapper.unmount();
    });
});
