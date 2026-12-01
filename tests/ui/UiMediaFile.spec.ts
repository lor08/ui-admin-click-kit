import { DOMWrapper, flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiMediaFile from '../../src/ui/UiMediaFile.vue';

const src = '/files/7';

describe('UiMediaFile', () => {
    it('shows a picture in the page and opens it whole in a dialog, as Click', async () => {
        const wrapper = mount(UiMediaFile, { props: { src, contentType: 'image/jpeg', label: 'Photo 1' }, attachTo: document.body });
        const body = (): DOMWrapper<HTMLElement> => new DOMWrapper(document.body);

        const thumb = wrapper.get('[data-test="media-image"]');
        expect(thumb.element.tagName).toBe('BUTTON');
        expect(thumb.attributes('aria-label')).toBe('Open Photo 1');
        expect(thumb.get('img').attributes('src')).toBe(src);
        expect(thumb.get('img').attributes('alt')).toBe('Photo 1');
        expect(body().find('[data-test="media-image-whole"]').exists()).toBe(false);

        await thumb.trigger('click');
        await flushPromises();
        expect(body().get('[role="dialog"]').text()).toContain('Photo 1');
        expect(body().get('[data-test="media-image-whole"]').attributes('src')).toBe(src);

        await body().get('button[aria-label="Close"]').trigger('click');
        await flushPromises();
        expect(body().find('[data-test="media-image-whole"]').exists()).toBe(false);
        wrapper.unmount();
    });

    it('plays a video and a sound in place', () => {
        const video = mount(UiMediaFile, { props: { src, contentType: 'video/mp4', label: 'Clip' } });
        expect(video.get('video').attributes('src')).toBe(src);
        expect(video.get('video').attributes('aria-label')).toBe('Clip');
        expect(video.find('img').exists()).toBe(false);

        const sound = mount(UiMediaFile, { props: { src, contentType: 'Audio/AMR', label: 'Voice note' } });
        expect(sound.get('audio').attributes('src')).toBe(src);
        expect(sound.get('audio').attributes('aria-label')).toBe('Voice note');
    });

    it('downloads anything else, an SVG included, by the kit words', () => {
        for (const contentType of ['image/svg+xml', 'application/pdf', 'text/vcard']) {
            const wrapper = mount(UiMediaFile, { props: { src, contentType, label: 'file 2' } });

            expect(wrapper.find('img').exists()).toBe(false);
            const link = wrapper.get('a');
            expect(link.attributes('href')).toBe(src);
            expect(link.attributes('download')).toBe('');
            expect(link.text()).toBe('Download file 2');
        }
    });
});
