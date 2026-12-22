import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiText from '../../src/ui/UiText.vue';

describe('UiText', () => {
    it('is muted small text inline by default, subtle or mono or a line of its own on request', () => {
        const plain = mount(UiText, { slots: { default: 'never' } });
        expect(plain.element.tagName).toBe('SPAN');
        expect(plain.classes()).toEqual(expect.arrayContaining(['text-ink-muted', 'text-sm']));

        const code = mount(UiText, { props: { tone: 'subtle', mono: true, size: 'xs', block: true }, slots: { default: 'projects.view' } });
        expect(code.element.tagName).toBe('P');
        expect(code.classes()).toEqual(expect.arrayContaining(['text-ink-subtle', 'text-xs', 'font-mono', '[overflow-wrap:anywhere]']));
        expect(code.text()).toBe('projects.view');
    });

    it("writes at 13px on request, Click's size of a plain number in a table, and only at that size", () => {
        const phone = mount(UiText, { props: { size: '13', mono: true, nowrap: true }, slots: { default: '+1 415 555 0170' } });

        expect(phone.classes()).toEqual(expect.arrayContaining(['text-[13px]', 'font-mono', 'whitespace-nowrap']));
        expect(phone.classes()).not.toContain('text-sm');
        expect(phone.classes()).not.toContain('text-xs');
    });

    it.each([
        ['success', 'text-success'],
        ['warning', 'text-warning'],
        ['danger', 'text-danger'],
        ['info', 'text-info'],
    ] as const)('writes in the %s tone', (tone, colour) => {
        const wrapper = mount(UiText, { props: { tone }, slots: { default: '+9%' } });

        expect(wrapper.classes()).toContain(colour);
        expect(wrapper.classes()).not.toContain('text-ink-muted');
    });

    it('puts a sign before the words in their colour, and none by default', () => {
        const note = mount(UiText, { props: { block: true, icon: 'info' }, slots: { default: 'Applies at once.' } });
        const sign = note.get('svg[data-icon="info"]');
        expect(sign.attributes('aria-hidden')).toBe('true');
        expect(note.element.firstElementChild).toBe(sign.element);
        expect(note.classes()).toContain('text-ink-muted');
        expect(note.text()).toBe('Applies at once.');

        expect(mount(UiText, { props: { tone: 'warning', icon: 'warning' } }).find('svg[data-icon="warning"]').exists()).toBe(true);
        expect(mount(UiText, { slots: { default: 'never' } }).find('svg').exists()).toBe(false);
    });

    it('keeps a run on one line when nowrap, a mono one too, which otherwise breaks anywhere', () => {
        const phone = mount(UiText, { props: { mono: true, nowrap: true }, slots: { default: '+1 (415) 555-0170' } });
        expect(phone.classes()).toEqual(expect.arrayContaining(['font-mono', 'whitespace-nowrap']));
        expect(phone.classes()).not.toContain('[overflow-wrap:anywhere]');
        expect(phone.text()).toBe('+1 (415) 555-0170');

        expect(mount(UiText, { props: { mono: true } }).classes()).not.toContain('whitespace-nowrap');
        expect(mount(UiText, { props: { nowrap: true, lines: true } }).classes()).not.toContain('whitespace-pre-line');
    });
});
