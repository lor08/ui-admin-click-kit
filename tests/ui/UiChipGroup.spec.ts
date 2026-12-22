import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiChipGroup from '../../src/ui/UiChipGroup.vue';

const options = [
    { value: '1', label: 'Washer' },
    { value: '2', label: 'Dryer' },
    { value: '3', label: 'TV', disabled: true },
];

describe('UiChipGroup', () => {
    it('marks the chosen chip, picks another and greys out a disabled one', async () => {
        const wrapper = mount(UiChipGroup, { props: { modelValue: '1', label: 'Priority', options } });

        expect(wrapper.get('legend').text()).toBe('Priority');
        const chips = wrapper.findAll('button');
        expect(chips.map((chip) => chip.attributes('aria-pressed'))).toEqual(['true', 'false', 'false']);
        expect(chips[2]?.attributes('disabled')).toBeDefined();

        await chips[1]?.trigger('click');
        expect(wrapper.emitted('update:modelValue')).toEqual([['2']]);
    });

    it("clears the choice when the chosen chip is picked again, unless it is mandatory", async () => {
        const wrapper = mount(UiChipGroup, { props: { modelValue: '1', options } });
        await wrapper.findAll('button')[0]?.trigger('click');
        expect(wrapper.emitted('update:modelValue')).toEqual([[null]]);

        const mandatory = mount(UiChipGroup, { props: { modelValue: '1', options, mandatory: true } });
        await mandatory.findAll('button')[0]?.trigger('click');
        expect(mandatory.emitted('update:modelValue')).toBeUndefined();
    });

    it('shows one error for the whole row instead of the hint', () => {
        const wrapper = mount(UiChipGroup, { props: { modelValue: null, options, hint: 'Pick one.', error: 'The type is gone.' } });

        expect(wrapper.get('fieldset').attributes('aria-invalid')).toBe('true');
        expect(wrapper.text()).toContain('The type is gone.');
        expect(wrapper.text()).not.toContain('Pick one.');
    });

    it('paints every chip in the tone of the group, the chosen one filled in it', () => {
        const wrapper = mount(UiChipGroup, { props: { modelValue: '2', options, tone: 'neutral' } });
        const chips = wrapper.findAll('button');

        expect(chips[1]?.classes()).toEqual(expect.arrayContaining(['bg-line', 'font-semibold', 'text-ink']));
        expect(chips[0]?.classes()).toEqual(expect.arrayContaining(['bg-surface', 'text-ink-muted']));
        expect(chips[1]?.classes()).not.toContain('bg-brand-600');
    });

    it('fills the chosen chip in brand when the group has no tone', () => {
        const wrapper = mount(UiChipGroup, { props: { modelValue: '1', options } });

        expect(wrapper.findAll('button')[0]?.classes()).toContain('bg-brand-600');
    });

    it("paints an option in its own tone over the group's", () => {
        const properties = [
            { value: 'all', label: 'All' },
            { value: '12', label: 'Seattle' },
            { value: 'unmapped', label: 'No property', tone: 'warning' as const },
        ];
        const wrapper = mount(UiChipGroup, { props: { modelValue: 'unmapped', options: properties, tone: 'neutral' } });
        const chips = wrapper.findAll('button');

        expect(chips[2]?.text()).toBe('No property');
        expect(chips[2]?.classes()).toEqual(expect.arrayContaining(['bg-warning', 'border-warning']));
        expect(chips[2]?.classes()).not.toContain('bg-line');
        expect(chips[1]?.classes()).toEqual(expect.arrayContaining(['bg-surface', 'text-ink-muted']));
    });

    it('keeps a warn option like its neighbours until it is chosen, then fills it pale amber', async () => {
        const properties = [
            { value: 'all', label: 'All' },
            { value: '12', label: 'Seattle' },
            { value: 'unmapped', label: 'No property', warn: true },
        ];
        const wrapper = mount(UiChipGroup, { props: { modelValue: 'all', options: properties, tone: 'neutral', mandatory: true } });
        const chips = () => wrapper.findAll('button');

        expect(chips()[2]?.classes()).toEqual(chips()[1]?.classes());

        await chips()[2]?.trigger('click');
        expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['unmapped']);
        await wrapper.setProps({ modelValue: 'unmapped' });
        expect(chips()[2]?.classes()).toEqual(expect.arrayContaining(['bg-warning-subtle', 'text-on-warning-subtle', 'font-semibold']));
        expect(chips()[0]?.classes()).toEqual(expect.arrayContaining(['bg-surface', 'text-ink-muted']));
    });

    it("draws a flat row as Click's Overview segments: borderless 13px chips set close, the chosen one filled", async () => {
        const properties = [
            { value: 'all', label: 'All' },
            { value: 'unmapped', label: 'No property', warn: true },
        ];
        const wrapper = mount(UiChipGroup, { props: { modelValue: 'all', options: properties, tone: 'neutral', flat: true, mandatory: true } });
        const chips = wrapper.findAll('button');

        expect(chips[0]?.element.parentElement?.classList).toContain('gap-[0.15rem]');
        expect(chips[0]?.classes()).toEqual(expect.arrayContaining(['text-[13px]', 'rounded', 'bg-line', 'font-semibold', 'text-ink']));
        expect(chips[0]?.classes()).not.toContain('border');
        expect(chips[0]?.classes()).not.toContain('rounded-full');
        expect(chips[1]?.classes()).toEqual(expect.arrayContaining(['text-ink-muted', 'hover:bg-ink/5']));
        expect(chips[1]?.classes()).not.toContain('font-medium');
        expect(chips[1]?.classes()).not.toContain('bg-surface');

        await wrapper.setProps({ modelValue: 'unmapped' });
        expect(wrapper.findAll('button')[1]?.classes()).toEqual(expect.arrayContaining(['bg-warning-subtle', 'text-on-warning-subtle', 'font-semibold']));
        expect(wrapper.findAll('button')[1]?.classes()).not.toContain('border-warning-fill/50');
    });

    it('keeps the bordered chips and their gap without flat', () => {
        const wrapper = mount(UiChipGroup, { props: { modelValue: null, options: [{ value: 'a', label: 'A' }] } });

        expect(wrapper.get('button').classes()).toEqual(expect.arrayContaining(['rounded-full', 'border', 'text-xs', 'font-medium']));
        expect(wrapper.get('button').element.parentElement?.classList).toContain('gap-2');
    });
});
