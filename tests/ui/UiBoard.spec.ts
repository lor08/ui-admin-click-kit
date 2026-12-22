import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiBoard from '../../src/ui/UiBoard.vue';

interface Hypothesis {
    id: number;
    title: string;
}

const columns = [
    { key: 'idea', label: 'Idea', items: [{ id: 1, title: 'Raise bids' }, { id: 2, title: 'New ZIPs' }] },
    { key: 'running', label: 'Running', tone: 'info' as const, items: [{ id: 3, title: 'Call ads' }] },
    { key: 'ended', label: 'Ended', tone: 'success' as const, items: [] as Hypothesis[] },
];

const card = '<template #card="{ item, column }"><span data-test="title">{{ item.title }} / {{ column.key }}</span></template>';

describe('UiBoard', () => {
    it('lays the columns out with a badge, a count and the cards, and says when a column is empty', async () => {
        const wrapper = mount(UiBoard, { props: { columns, itemKey: 'id', empty: 'Nothing here' }, slots: { card } });

        const sections = wrapper.findAll('[data-test="board-column"]');
        expect(sections.map((section) => section.attributes('aria-label'))).toEqual(['Idea', 'Running', 'Ended']);
        expect(wrapper.findAll('[data-test="board-count"]').map((count) => count.text())).toEqual(['2', '1', '0']);
        expect(sections[1]?.get('[data-tone]').attributes('data-tone')).toBe('info');
        expect(sections[0]?.findAll('[data-test="title"]').map((title) => title.text())).toEqual(['Raise bids / idea', 'New ZIPs / idea']);
        expect(sections[2]?.get('[data-test="board-empty"]').text()).toBe('Nothing here');
        expect(wrapper.get('[data-test="board-card"]').attributes('draggable')).toBeUndefined();

        await wrapper.findAll('[data-test="board-card"]')[2]?.trigger('click');
        expect(wrapper.emitted('open')).toEqual([[{ id: 3, title: 'Call ads' }]]);
    });

    it('moves a card into another column by drag and drop, never into its own', async () => {
        const wrapper = mount(UiBoard, { props: { columns, itemKey: 'id', movable: true }, slots: { card } });
        const sections = wrapper.findAll('[data-test="board-column"]');
        const first = wrapper.get('[data-card="1"]');
        expect(first.attributes('draggable')).toBe('true');

        await first.trigger('dragstart');
        await sections[0]?.trigger('dragover');
        await sections[0]?.trigger('drop');
        expect(wrapper.emitted('move')).toBeUndefined();

        await first.trigger('dragstart');
        await sections[2]?.trigger('dragover');
        expect(sections[2]?.attributes('data-over')).toBe('true');
        expect(sections[2]?.classes()).toContain('border-brand-600');
        await sections[2]?.trigger('drop');

        expect(wrapper.emitted('move')).toEqual([[{ id: 1, title: 'Raise bids' }, 'ended']]);
        expect(sections[2]?.attributes('data-over')).toBeUndefined();

        await sections[1]?.trigger('dragover');
        await sections[1]?.trigger('drop');
        expect(wrapper.emitted('move')).toHaveLength(1);
    });

    it('moves a card one column with the arrows, tells a screen reader how, and leaves a busy card alone', async () => {
        const wrapper = mount(UiBoard, {
            props: { columns, itemKey: 'id', movable: true, itemLabel: (item: object) => (item as Hypothesis).title, busy: (item: object) => (item as Hypothesis).id === 2 },
            slots: { card },
        });

        const running = wrapper.get('[data-card="3"]');
        expect(running.get('.sr-only').text()).toBe('Call ads is in Running: drag it to another column, or press the left and right arrows');
        await running.trigger('keydown', { key: 'ArrowRight' });
        await running.trigger('keydown', { key: 'ArrowLeft' });
        await wrapper.get('[data-card="1"]').trigger('keydown', { key: 'ArrowLeft' });

        const busy = wrapper.get('[data-card="2"]');
        expect(busy.attributes('disabled')).toBeDefined();
        expect(busy.attributes('draggable')).toBeUndefined();
        await busy.trigger('keydown', { key: 'ArrowRight' });

        expect(wrapper.emitted('move')).toEqual([
            [{ id: 3, title: 'Call ads' }, 'ended'],
            [{ id: 3, title: 'Call ads' }, 'idea'],
        ]);
    });

    it('says Empty in its own words without the page words', () => {
        const wrapper = mount(UiBoard, { props: { columns: [{ key: 'x', label: 'X', items: [] }], itemKey: 'id' }, slots: { card } });

        expect(wrapper.get('[data-test="board-empty"]').text()).toBe('Empty');
    });
});
