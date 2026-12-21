import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import UiBrandIcon from '../../src/ui/UiBrandIcon.vue';
import UiButton from '../../src/ui/UiButton.vue';

describe('UiBrandIcon', () => {
    it('draws the four coloured parts of the Google G, hidden from a screen reader', () => {
        const wrapper = mount(UiBrandIcon, { props: { name: 'google' } });

        expect(wrapper.element.tagName.toLowerCase()).toBe('svg');
        expect(wrapper.attributes('viewBox')).toBe('0 0 48 48');
        expect(wrapper.attributes('aria-hidden')).toBe('true');
        expect(wrapper.attributes('role')).toBeUndefined();
        expect(wrapper.findAll('path').map((path) => path.attributes('fill'))).toEqual(['#EA4335', '#4285F4', '#FBBC05', '#34A853']);
        wrapper.findAll('path').forEach((path) => expect(path.attributes('d')?.length).toBeGreaterThan(40));
    });

    it('is 20 pixels by default and takes a size', () => {
        expect(mount(UiBrandIcon, { props: { name: 'google' } }).classes()).toEqual(expect.arrayContaining(['h-5', 'w-5']));
        expect(mount(UiBrandIcon, { props: { name: 'google', size: 'sm' } }).classes()).toEqual(expect.arrayContaining(['h-4', 'w-4']));
        expect(mount(UiBrandIcon, { props: { name: 'google', size: 'lg' } }).classes()).toEqual(expect.arrayContaining(['h-8', 'w-8']));
    });

    it('sits in the icon slot of a button, before the word', () => {
        const wrapper = mount(UiButton, {
            props: { variant: 'secondary' },
            slots: { icon: () => h(UiBrandIcon, { name: 'google' }), default: () => 'Sign in with Google' },
        });

        expect(wrapper.element.firstElementChild?.getAttribute('viewBox')).toBe('0 0 48 48');
        expect(wrapper.text()).toBe('Sign in with Google');
    });
});
