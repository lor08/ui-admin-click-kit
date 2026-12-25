import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import UiButton from '../../src/ui/UiButton.vue';

describe('UiButton', () => {
    it('is a primary button by default', () => {
        const wrapper = mount(UiButton, { slots: { default: 'Save' } });

        expect(wrapper.element.tagName).toBe('BUTTON');
        expect(wrapper.attributes('type')).toBe('button');
        expect(wrapper.classes()).toContain('bg-brand-600');
        expect(wrapper.text()).toBe('Save');
    });

    it("is the app's link when given an href", () => {
        const wrapper = mount(UiButton, { props: { href: '/users', variant: 'secondary' } });

        expect(wrapper.element.tagName).toBe('A');
        expect(wrapper.attributes('href')).toBe('/users');
        expect(wrapper.classes()).toContain('border-line');
    });

    it("is a plain download link for a file, which the app's router must not fetch", () => {
        const wrapper = mount(UiButton, { props: { href: '/exports/tasks.csv', download: true }, slots: { default: 'Download' } });

        expect(wrapper.element.tagName).toBe('A');
        expect(wrapper.attributes('href')).toBe('/exports/tasks.csv');
        expect(wrapper.attributes('download')).toBeDefined();
        expect(wrapper.text()).toBe('Download');
    });

    it("opens a page in a new tab as a plain link, outside the app's router", () => {
        const wrapper = mount(UiButton, { props: { href: '/projects/01HX/tasks', newTab: true, variant: 'link' }, slots: { default: 'PRJ-0001' } });

        expect(wrapper.element.tagName).toBe('A');
        expect(wrapper.attributes('href')).toBe('/projects/01HX/tasks');
        expect(wrapper.attributes('target')).toBe('_blank');
        expect(wrapper.attributes('rel')).toBe('noopener');
        expect(wrapper.attributes('download')).toBeUndefined();
    });

    it('can be disabled, dangerous, small and full width', () => {
        const wrapper = mount(UiButton, { props: { disabled: true, variant: 'danger', size: 'sm', block: true } });

        expect(wrapper.attributes('disabled')).toBeDefined();
        expect(wrapper.classes()).toContain('bg-danger');
        expect(wrapper.classes()).toContain('text-xs');
        expect(wrapper.classes()).toContain('w-full');
    });

    it('shows a spinner instead of the icon and blocks clicks while loading', () => {
        const wrapper = mount(UiButton, { props: { loading: true }, slots: { icon: '<i data-test="icon" />', default: 'Send' } });

        expect(wrapper.attributes('disabled')).toBeDefined();
        expect(wrapper.attributes('aria-busy')).toBe('true');
        expect(wrapper.find('[role="status"]').exists()).toBe(true);
        expect(wrapper.find('[data-test="icon"]').exists()).toBe(false);
        expect(wrapper.text()).toBe('Send');
    });

    it("renders Click's warning buttons, Bootstrap's amber with black words, filled and outlined", () => {
        const filled = mount(UiButton, { props: { variant: 'warning' }, slots: { default: 'Send anyway' } });
        expect(filled.classes()).toEqual(expect.arrayContaining(['bg-warning-fill', 'text-on-warning-fill', 'hover:bg-warning-fill-hover']));
        expect(filled.classes()).not.toContain('text-surface');

        const outlined = mount(UiButton, { props: { variant: 'warning-outline' } });
        expect(outlined.classes()).toEqual(expect.arrayContaining(['border-warning-fill', 'text-warning-fill', 'bg-transparent', 'hover:bg-warning-fill', 'hover:text-on-warning-fill']));
        expect(outlined.classes()).not.toContain('bg-warning-fill');
    });

    it('renders ghost and link variants without a background', () => {
        expect(mount(UiButton, { props: { variant: 'ghost' } }).classes()).toContain('text-brand-600');
        expect(mount(UiButton, { props: { variant: 'link' } }).classes()).toContain('hover:underline');
    });

    it("keeps the size's box unless flush, then only its words' size", () => {
        const boxed = mount(UiButton, { props: { variant: 'link', size: 'sm' }, slots: { default: 'CA-1042' } });
        expect(boxed.classes()).toEqual(expect.arrayContaining(['h-8', 'px-3', 'text-xs']));

        const flush = mount(UiButton, { props: { variant: 'link', size: 'sm', flush: true }, slots: { default: 'CA-1042' } });
        expect(flush.classes()).toEqual(expect.arrayContaining(['text-xs', 'px-0', 'hover:underline']));
        expect(flush.classes()).not.toContain('px-3');
        expect(flush.classes()).not.toContain('h-8');
        expect(flush.text()).toBe('CA-1042');
    });

    it('writes its words in a 13px monospace face when mono, in place of the size\'s text', () => {
        const phone = mount(UiButton, { props: { variant: 'link', size: 'sm', flush: true, mono: true }, slots: { default: '(415) 555-0170' } });
        expect(phone.classes()).toEqual(expect.arrayContaining(['font-mono', 'text-[13px]', 'hover:underline']));
        expect(phone.classes()).not.toContain('text-xs');
        expect(phone.text()).toBe('(415) 555-0170');

        expect(mount(UiButton, { props: { variant: 'link', size: 'sm' } }).classes()).not.toContain('font-mono');
    });

    it("takes the colour and weight of the text around it with inherit, as Click's report cells, and only as a link", () => {
        const figure = mount(UiButton, { props: { variant: 'link', flush: true, inherit: true, href: '/leads?week=7' }, slots: { default: '42' } });
        expect(figure.classes()).toEqual(expect.arrayContaining(['text-inherit', '[font-weight:inherit]', 'px-0']));
        expect(figure.classes()).not.toContain('text-brand-600');
        expect(figure.classes()).not.toContain('hover:underline');
        expect(figure.classes()).not.toContain('font-medium');
        expect(figure.attributes('href')).toBe('/leads?week=7');

        const plain = mount(UiButton, { props: { variant: 'link' } });
        expect(plain.classes()).toEqual(expect.arrayContaining(['text-brand-600', 'hover:underline', 'font-medium']));
        expect(mount(UiButton, { props: { inherit: true } }).classes()).toEqual(expect.arrayContaining(['bg-brand-600', 'font-medium']));
    });

    it("writes its words at weight 600 when semibold, over the medium weight and over inherit, as Click's hypothesis id", () => {
        const id = mount(UiButton, { props: { variant: 'link', size: 'sm', flush: true, mono: true, semibold: true }, slots: { default: 'HYP-0042' } });
        expect(id.classes()).toEqual(expect.arrayContaining(['font-semibold', 'font-mono', 'text-brand-600']));
        expect(id.classes()).not.toContain('font-medium');

        const figure = mount(UiButton, { props: { variant: 'link', inherit: true, semibold: true } });
        expect(figure.classes()).toEqual(expect.arrayContaining(['font-semibold', 'text-inherit']));
        expect(figure.classes()).not.toContain('[font-weight:inherit]');
    });

    it("writes a link in the muted ink with muted and keeps the size's height with 4px sides with tight, as Click's btn-sm btn-link text-muted px-1", () => {
        const clear = mount(UiButton, { props: { variant: 'link', size: 'sm', muted: true, tight: true }, slots: { default: 'Clear' } });
        expect(clear.classes()).toEqual(expect.arrayContaining(['text-ink-muted', 'hover:text-ink', 'h-8', 'px-1', 'text-xs']));
        expect(clear.classes()).not.toContain('text-brand-600');
        expect(clear.classes()).not.toContain('px-0');
        expect(clear.classes()).not.toContain('px-3');
        expect(clear.classes()).not.toContain('h-auto');

        const number = mount(UiButton, { props: { variant: 'link', size: 'sm', flush: true, muted: true } });
        expect(number.classes()).toEqual(expect.arrayContaining(['text-ink-muted', 'px-0', 'h-auto']));
        expect(number.classes()).not.toContain('h-8');

        const tightLink = mount(UiButton, { props: { variant: 'link', size: 'sm', tight: true } });
        expect(tightLink.classes()).toEqual(expect.arrayContaining(['text-brand-600', 'px-1', 'h-8']));
        expect(tightLink.classes()).not.toContain('px-0');

        expect(mount(UiButton, { props: { muted: true } }).classes()).toEqual(expect.arrayContaining(['bg-brand-600', 'text-surface']));
        expect(mount(UiButton, { props: { variant: 'secondary', size: 'sm', tight: true } }).classes()).toEqual(expect.arrayContaining(['h-8', 'px-1', 'border-line']));
    });
});
