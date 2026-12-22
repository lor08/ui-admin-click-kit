import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import UiModal from '../../src/ui/UiModal.vue';

describe('UiModal', () => {
    it('renders nothing while closed and a labelled dialog with a footer while open', async () => {
        const wrapper = mount(UiModal, { props: { open: false, title: 'Block?', description: 'The user signs out everywhere.' }, slots: { default: 'Sure?', footer: '<button>Yes</button>' }, attachTo: document.body });

        expect(document.querySelector('[role="dialog"]')).toBeNull();

        await wrapper.setProps({ open: true });
        await new Promise((resolve) => setTimeout(resolve, 0));

        const dialog = document.querySelector('[role="dialog"]');
        expect(dialog?.getAttribute('aria-modal')).toBe('true');
        expect(document.getElementById(dialog?.getAttribute('aria-labelledby') ?? '')?.textContent).toBe('Block?');
        expect(document.getElementById(dialog?.getAttribute('aria-describedby') ?? '')?.textContent).toBe('The user signs out everywhere.');
        expect(document.body.textContent).toContain('Sure?');
        expect(document.querySelector('footer button')?.textContent).toBe('Yes');

        wrapper.unmount();
    });

    it('says it has no description when it has none, so the dialog does not point at a missing one', async () => {
        const wrapper = mount(UiModal, { props: { open: true, title: 'Rename' }, slots: { default: 'Body' }, attachTo: document.body });
        await new Promise((resolve) => setTimeout(resolve, 0));

        const describedBy = document.querySelector('[role="dialog"]')?.hasAttribute('aria-describedby');
        wrapper.unmount();

        expect(describedBy).toBe(false);
    });

    it('asks to close on Escape and on the close button', async () => {
        const wrapper = mount(UiModal, { props: { open: true, title: 'T' }, attachTo: document.body });
        await new Promise((resolve) => setTimeout(resolve, 0));

        document.querySelector('[role="dialog"]')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
        (document.querySelector('[role="dialog"] button[aria-label="Close"]') as HTMLButtonElement).click();
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(wrapper.emitted('close')).toHaveLength(2);

        wrapper.unmount();
    });

    it('puts a sign before the title in the tone it names, badges above it, and opens 1280px wide', async () => {
        const wrapper = mount(UiModal, { props: { open: true, title: 'Remove ZIP?', icon: 'warning', size: '2xl' }, slots: { meta: '<span class="badge">Campaign</span>' }, attachTo: document.body });
        await new Promise((resolve) => setTimeout(resolve, 0));

        const dialog = document.querySelector('[role="dialog"]') as HTMLElement;
        const title = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '') as HTMLElement;
        expect(title.textContent?.trim()).toBe('Remove ZIP?');
        const sign = title.querySelector('svg[data-icon="warning"]');
        expect(sign?.getAttribute('aria-hidden')).toBe('true');
        expect(sign?.getAttribute('class')).toContain('text-warning');
        expect(dialog.querySelector('[data-test="modal-meta"] .badge')?.textContent).toBe('Campaign');
        expect(dialog.className).toContain('max-w-[80rem]');

        wrapper.unmount();
    });

    it('draws no sign and no badge row unless asked', async () => {
        const wrapper = mount(UiModal, { props: { open: true, title: 'Rename' }, attachTo: document.body });
        await new Promise((resolve) => setTimeout(resolve, 0));

        const dialog = document.querySelector('[role="dialog"]') as HTMLElement;
        const title = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '') as HTMLElement;
        const found = [title.querySelector('svg'), dialog.querySelector('[data-test="modal-meta"]')];
        const width = dialog.className.includes('max-w-lg');
        wrapper.unmount();

        expect(found).toEqual([null, null]);
        expect(width).toBe(true);
    });
});
