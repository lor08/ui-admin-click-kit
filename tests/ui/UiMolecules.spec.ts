import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import UiAlert from '../../src/ui/UiAlert.vue';
import UiBreadcrumbs from '../../src/ui/UiBreadcrumbs.vue';
import UiCard from '../../src/ui/UiCard.vue';
import UiEmptyState from '../../src/ui/UiEmptyState.vue';
import UiPageHeader from '../../src/ui/UiPageHeader.vue';
import UiStatCard from '../../src/ui/UiStatCard.vue';
import UiTabPanel from '../../src/ui/UiTabPanel.vue';
import UiTabs from '../../src/ui/UiTabs.vue';

describe('UiCard', () => {
    it('shows the heading, the actions and the footer around the content', () => {
        const wrapper = mount(UiCard, { props: { title: 'Contacts', lead: 'How to reach them' }, slots: { default: '<p>body</p>', actions: '<button>Add</button>', footer: 'foot' } });

        expect(wrapper.get('h2').text()).toBe('Contacts');
        expect(wrapper.text()).toContain('How to reach them');
        expect(wrapper.get('header button').text()).toBe('Add');
        expect(wrapper.get('footer').text()).toBe('foot');
    });

    it('drops its padding for a table that fills it', () => {
        expect(mount(UiCard, { props: { padding: 'none' }, slots: { default: '<table />' } }).get('section > div').classes()).not.toContain('p-5');
        expect(mount(UiCard, { slots: { default: 'x' } }).get('section > div').classes()).toContain('p-5');
        expect(mount(UiCard, { props: { padding: 'sm' }, slots: { default: 'x' } }).get('section > div').classes()).toEqual(['p-3']);
    });

    it('colours its border with its tone and keeps the plain line by default', () => {
        const verdict = mount(UiCard, { props: { tone: 'success' }, slots: { default: 'Ready to send' } });
        expect(verdict.get('section').classes()).toContain('border-success');
        expect(verdict.get('section').classes()).not.toContain('border-line');
        expect(verdict.attributes('data-tone')).toBe('success');

        expect(mount(UiCard, { slots: { default: 'x' } }).get('section').classes()).toContain('border-line');
    });
});

describe('UiAlert', () => {
    it('is a status, or an alert when dangerous, with a title and a dismiss button on request', async () => {
        const wrapper = mount(UiAlert, { props: { variant: 'danger', title: 'Not found', dismissible: true }, slots: { default: 'No such project.' } });

        expect(wrapper.attributes('role')).toBe('alert');
        expect(wrapper.get('p').text()).toBe('Not found');
        expect(wrapper.text()).toContain('No such project.');

        await wrapper.get('button[aria-label="Dismiss"]').trigger('click');
        expect(wrapper.emitted('dismiss')).toHaveLength(1);

        expect(mount(UiAlert, { props: { variant: 'success' } }).attributes('role')).toBe('status');
        expect(mount(UiAlert).find('button').exists()).toBe(false);
    });

    it("is Click's grey note when neutral, a status with its icon", () => {
        const wrapper = mount(UiAlert, { props: { variant: 'neutral' }, slots: { default: 'The period is not the bulk send.' } });

        expect(wrapper.attributes('role')).toBe('status');
        expect(wrapper.attributes('data-variant')).toBe('neutral');
        expect(wrapper.classes()).toEqual(expect.arrayContaining(['bg-surface-muted', 'border-line', 'text-ink']));
        expect(wrapper.find('svg[aria-hidden="true"]').exists()).toBe(true);
    });
});

describe('UiBreadcrumbs and UiPageHeader', () => {
    it('links every crumb but the last, which is the current page', () => {
        const wrapper = mount(UiBreadcrumbs, { props: { items: [{ label: 'People', href: '/people' }, { label: 'Jane Doe', href: '/people/1' }, { label: 'Merge' }] } });

        expect(wrapper.attributes('aria-label')).toBe('You are here');
        expect(wrapper.findAll('a').map((a) => a.attributes('href'))).toEqual(['/people', '/people/1']);
        expect(wrapper.get('[aria-current="page"]').text()).toBe('Merge');
    });

    it('cuts a crumb at its maximum width and keeps the whole label on hover', () => {
        const long = 'Appl Repair Cities — Los Angeles, Orange County and Inland Empire';
        const wrapper = mount(UiBreadcrumbs, { props: { items: [{ label: 'Google Ads', href: '/google' }, { label: long, href: '/google/36', maxWidth: '280px' }, { label: 'Woodland Hills', maxWidth: '260px' }] } });

        const cabinet = wrapper.findAll('a')[1]!;
        expect(cabinet.classes()).toEqual(expect.arrayContaining(['truncate', 'rounded']));
        expect(cabinet.attributes('style')).toBe('max-width: 280px;');
        expect(cabinet.attributes('title')).toBe(long);
        expect(wrapper.get('[aria-current="page"]').attributes('style')).toBe('max-width: 260px;');
        expect(wrapper.get('[aria-current="page"]').classes()).toEqual(expect.arrayContaining(['truncate', 'text-ink']));

        const plain = wrapper.findAll('a')[0]!;
        expect(plain.classes()).not.toContain('truncate');
        expect(plain.attributes('style')).toBeUndefined();
        expect(plain.attributes('title')).toBeUndefined();
    });

    it('puts the page slot of a crumb key right after that crumb, in the header too', () => {
        const items = [{ label: 'Google Ads', href: '/google' }, { label: 'Appl Repair Cities', href: '/google/36', key: 'cabinet' }, { label: 'Woodland Hills', key: 'campaign' }];
        const crumbs = mount(UiBreadcrumbs, {
            props: { items },
            slots: { 'crumb-cabinet': '<template #crumb-cabinet="{ item, current }"><button data-test="picker">{{ item.label }} ▾ {{ current }}</button></template>' },
        });

        const cabinet = crumbs.findAll('li')[1]!;
        expect(cabinet.get('a').attributes('href')).toBe('/google/36');
        expect(cabinet.get('a').element.nextElementSibling).toBe(cabinet.get('[data-test="picker"]').element);
        expect(cabinet.get('[data-test="picker"]').text()).toBe('Appl Repair Cities ▾ false');
        expect(crumbs.findAll('[data-test="picker"]')).toHaveLength(1);
        expect(crumbs.get('[aria-current="page"]').text()).toBe('Woodland Hills');

        const header = mount(UiPageHeader, {
            props: { title: 'Woodland Hills', breadcrumbs: items },
            slots: { 'crumb-campaign': '<template #crumb-campaign="{ item, current }"><span data-test="campaign-picker">{{ item.label }} {{ current }}</span></template>' },
        });
        expect(header.get('[data-test="campaign-picker"]').text()).toBe('Woodland Hills true');
        expect(header.get('[data-test="campaign-picker"]').element.previousElementSibling?.getAttribute('aria-current')).toBe('page');
        expect(header.findAll('[data-test="breadcrumbs"] a').map((a) => a.attributes('href'))).toEqual(['/google', '/google/36']);
    });

    it('puts the title, the lead, the crumbs and the actions at the top of a page', () => {
        const wrapper = mount(UiPageHeader, {
            props: { title: 'Jane Doe', lead: 'Member since May', breadcrumbs: [{ label: 'People', href: '/people' }, { label: 'Jane Doe' }] },
            slots: { actions: '<button>Offer</button>', meta: '<span>id-1</span>' },
        });

        expect(wrapper.get('h1').text()).toBe('Jane Doe');
        expect(wrapper.text()).toContain('Member since May');
        expect(wrapper.get('[data-test="breadcrumbs"] a').attributes('href')).toBe('/people');
        expect(wrapper.get('[data-test="actions"] button').text()).toBe('Offer');
        expect(wrapper.text()).toContain('id-1');
    });
});

describe('UiEmptyState and UiStatCard', () => {
    it('names what is missing and offers the one thing to do', () => {
        const wrapper = mount(UiEmptyState, { props: { title: 'No calls yet', description: 'They appear as they come in.' }, slots: { action: '<button>Add number</button>' } });

        expect(wrapper.text()).toContain('No calls yet');
        expect(wrapper.text()).toContain('They appear as they come in.');
        expect(wrapper.get('button').text()).toBe('Add number');
        expect(wrapper.find('svg').exists()).toBe(true);
    });

    it('is a card with a number, or a chip that links to the list behind it', () => {
        const card = mount(UiStatCard, { props: { label: 'Active members', value: 128, hint: 'as of today', tone: 'success' } });
        expect(card.element.tagName).toBe('DIV');
        expect(card.get('[data-test="value"]').text()).toBe('128');
        expect(card.get('[data-test="value"]').classes()).toContain('text-success');
        expect(card.text()).toContain('as of today');

        const chip = mount(UiStatCard, { props: { label: 'Missed', value: 3, tone: 'danger', compact: true, href: '/tasks?status=overdue' } });
        expect(chip.element.tagName).toBe('A');
        expect(chip.attributes('href')).toBe('/tasks?status=overdue');
        expect(chip.classes()).toContain('rounded-full');
        expect(chip.get('[data-test="value"]').text()).toBe('3');

        expect(mount(UiStatCard, { props: { label: 'x', value: null } }).get('[data-test="value"]').text()).toBe('—');
        expect(mount(UiStatCard, { props: { label: 'x', value: 1, loading: true } }).find('[data-test="skeleton"]').exists()).toBe(true);
    });

    it('keeps the lines of its default slot inside the card, under the figure', () => {
        const card = mount(UiStatCard, { props: { label: 'Spend', value: '$1,200' }, slots: { default: '<p>+$100 (+9%)</p><p>ROI 1.4</p>' } });
        const lines = card.get('[data-test="lines"]');
        expect(lines.findAll('p').map((line) => line.text())).toEqual(['+$100 (+9%)', 'ROI 1.4']);
        expect(card.element.lastElementChild).toBe(lines.element);

        expect(mount(UiStatCard, { props: { label: 'Spend', value: 1 } }).find('[data-test="lines"]').exists()).toBe(false);
    });
});

describe('UiTabs', () => {
    it('shows the active panel and switches on click', async () => {
        const wrapper = mount(
            {
                components: { UiTabs, UiTabPanel },
                data: () => ({ tab: 'contacts' }),
                template: `
                    <UiTabs v-model="tab" :tabs="[{ value: 'contacts', label: 'Contacts', count: 2 }, { value: 'addresses', label: 'Addresses' }]">
                        <UiTabPanel value="contacts">phones</UiTabPanel>
                        <UiTabPanel value="addresses">streets</UiTabPanel>
                    </UiTabs>`,
            },
            { attachTo: document.body },
        );

        expect(wrapper.findAll('[role="tab"]').map((tab) => tab.text())).toEqual(['Contacts 2', 'Addresses']);
        expect(wrapper.get('[role="tab"][aria-selected="true"]').text()).toContain('Contacts');
        expect(wrapper.text()).toContain('phones');
        expect(wrapper.text()).not.toContain('streets');

        await wrapper.findAll('[role="tab"]')[1]?.trigger('mousedown', { button: 0 });
        await wrapper.findAll('[role="tab"]')[1]?.trigger('click');
        await wrapper.vm.$nextTick();

        expect(wrapper.get('[role="tab"][aria-selected="true"]').text()).toBe('Addresses');
        expect(wrapper.text()).toContain('streets');
        wrapper.unmount();
    });

    it("writes a count in Click's neutral chip with chipCounts, in the quiet pill without", () => {
        const tabs = [
            { value: 'queue', label: 'Queue', count: 1234 },
            { value: 'closed', label: 'Closed', count: 0 },
            { value: 'candidates', label: 'Candidates', count: null },
        ];
        const chips = mount(UiTabs, { props: { tabs, modelValue: 'queue', chipCounts: true } });

        const counts = chips.findAll('[data-test="tab-count"]');
        expect(counts.map((count) => count.text())).toEqual(['1234', '0']);
        expect(counts[0]!.classes()).toEqual(expect.arrayContaining(['border', 'border-line', 'bg-surface-muted', 'font-semibold', 'text-ink', 'h-[22px]', 'rounded-full']));
        expect(counts[0]!.classes()).not.toContain('text-ink-muted');

        const pills = mount(UiTabs, { props: { tabs, modelValue: 'queue' } });
        expect(pills.get('[data-test="tab-count"]').classes()).toEqual(expect.arrayContaining(['bg-canvas', 'text-ink-muted', 'px-1.5']));
        expect(pills.get('[data-test="tab-count"]').classes()).not.toContain('border');
    });
});
