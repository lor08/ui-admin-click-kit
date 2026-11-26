import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiLineChart from '../../src/ui/UiLineChart.vue';
import { lineRuns, niceTicks, type UiLineChartPoint, type UiLineChartSeries } from '../../src/ui/chart';

const series: UiLineChartSeries[] = [
    { key: 'balance', label: 'Balance', tone: 'brand', area: true },
    { key: 'plan', label: 'Forecast', tone: 'brand', dashed: true },
];

// The history ends on the 3rd, the forecast starts there: both lines meet on today.
const days: UiLineChartPoint[] = [
    { key: 'd1', label: '1', hint: 'Nov 1', values: { balance: 10, plan: null } },
    { key: 'd2', label: '2', hint: 'Nov 2', values: { balance: 20, plan: null } },
    { key: 'd3', label: '3', hint: 'Nov 3', values: { balance: 30, plan: 30 } },
    { key: 'd4', label: '4', hint: 'Nov 4', values: { plan: 40 } },
    { key: 'd5', label: '5', hint: 'Nov 5', values: { balance: null, plan: 35 } },
];

const style = (element: Element): CSSStyleDeclaration => (element as HTMLElement).style;

describe('UiLineChart', () => {
    it('draws each series as a line over the shared points, on a round scale, with a legend and a tooltip per point', () => {
        const wrapper = mount(UiLineChart, { props: { series, points: days, label: 'Balance, November' } });

        expect(wrapper.findAll('[data-test="chart-legend"] li').map((li) => li.text())).toEqual(['Balance', 'Forecast']);
        expect(wrapper.findAll('[data-test="chart-legend"] li')[1]!.attributes('data-dashed')).toBe('true');
        expect(wrapper.findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['0', '10', '20', '30', '40']);

        const [balance, plan] = wrapper.findAll('g[data-series]');
        const balanceLine = balance!.get('[data-test="chart-line"]');
        expect(balanceLine.attributes('d')).toBe('M0 75L25 50L50 25');
        expect(balanceLine.classes()).toContain('stroke-chart-brand');
        expect(balanceLine.attributes('vector-effect')).toBe('non-scaling-stroke');
        expect(balanceLine.attributes('stroke-dasharray')).toBeUndefined();
        expect(balance!.get('[data-test="chart-area"]').attributes('d')).toBe('M0 100L0 75L25 50L50 25L50 100Z');

        const planLine = plan!.get('[data-test="chart-line"]');
        expect(planLine.attributes('d')).toBe('M50 25L75 0L100 12.5');
        expect(planLine.attributes('stroke-dasharray')).toBe('6 4');
        expect(plan!.find('[data-test="chart-area"]').exists()).toBe(false);

        const points = wrapper.findAll('[data-test="chart-point"]');
        expect(points.map((point) => point.attributes('title'))).toEqual([
            'Nov 1 · Balance: 10',
            'Nov 2 · Balance: 20',
            'Nov 3 · Balance: 30',
            'Nov 3 · Forecast: 30',
            'Nov 4 · Forecast: 40',
            'Nov 5 · Forecast: 35',
        ]);
        expect(style(points[1]!.element).left).toBe('25%');
        expect(style(points[1]!.element).bottom).toBe('50%');
    });

    it('breaks a line at a gap and keeps a lone value as a visible dot', () => {
        const points: UiLineChartPoint[] = [
            { key: 'a', label: 'a', values: { balance: 5 } },
            { key: 'b', label: 'b', values: { balance: 10 } },
            { key: 'c', label: 'c', values: { balance: null } },
            { key: 'd', label: 'd', values: { balance: 20 } },
            { key: 'e', label: 'e', values: {} },
        ];
        const wrapper = mount(UiLineChart, { props: { series: [series[0]!], points } });

        expect(wrapper.findAll('[data-test="chart-line"]').map((line) => line.attributes('d'))).toEqual(['M0 75L25 50']);
        const lone = wrapper.findAll('[data-test="chart-point"]').filter((point) => point.attributes('data-lone') === 'true');
        expect(lone.map((point) => point.attributes('title'))).toEqual(['d · Balance: 20']);
        expect(wrapper.find('[data-test="chart-legend"]').exists()).toBe(false);
        expect(lineRuns([1, 2, null, 3, null, null, 4, 5])).toEqual([[0, 1], [3], [6, 7]]);
    });

    it('stretches the scale below zero for a negative value, draws zero stronger and fills an area to zero', () => {
        const points: UiLineChartPoint[] = [
            { key: 'a', label: 'a', values: { balance: 30 } },
            { key: 'b', label: 'b', values: { balance: -10 } },
        ];
        const wrapper = mount(UiLineChart, { props: { series: [series[0]!], points } });

        expect(wrapper.findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['-10', '0', '10', '20', '30']);
        expect(wrapper.find('.border-line-strong').attributes('style')).toContain('bottom: 25%');
        expect(wrapper.get('[data-test="chart-line"]').attributes('d')).toBe('M0 0L100 100');
        expect(wrapper.get('[data-test="chart-area"]').attributes('d')).toBe('M0 75L0 0L100 100L100 75Z');
    });

    it('lays a reference line at its value, reaches it with the scale, and marks today with a vertical line', () => {
        const wrapper = mount(UiLineChart, {
            props: { series, points: days, references: [{ value: 80, label: 'Goal', tone: 'warning' }], marker: { key: 'd3', label: 'Today' } },
        });

        expect(wrapper.findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['0', '20', '40', '60', '80']);
        const reference = wrapper.get('[data-test="chart-reference"]');
        expect(reference.text()).toBe('Goal');
        expect(reference.classes()).toEqual(expect.arrayContaining(['border-dashed', 'border-chart-warning']));
        expect(style(reference.element).bottom).toBe('100%');

        const marker = wrapper.get('[data-test="chart-marker"]');
        expect(marker.text()).toBe('Today');
        expect(style(marker.element).left).toBe('50%');

        expect(mount(UiLineChart, { props: { series, points: days, marker: { key: 'missing', label: 'Today' } } }).find('[data-test="chart-marker"]').exists()).toBe(false);
    });

    it('reads its numbers through the format it is given', () => {
        const wrapper = mount(UiLineChart, { props: { series, points: days, format: (value: number) => `$${value}` } });

        expect(wrapper.findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['$0', '$10', '$20', '$30', '$40']);
        expect(wrapper.findAll('[data-test="chart-point"]')[0]!.attributes('title')).toBe('Nov 1 · Balance: $10');
    });

    it('thins the labels of a month: every sixth on a phone, every third from sm up, the edges kept inside the plot', () => {
        const month = Array.from({ length: 31 }, (_, index) => ({ key: `d${index}`, label: String(index + 1), values: { balance: index } }));
        const labels = mount(UiLineChart, { props: { series, points: month } }).findAll('[data-test="chart-label"]');

        expect(labels).toHaveLength(31);
        expect(labels[0]!.classes()).toContain('translate-x-0');
        expect(labels[0]!.classes()).not.toContain('hidden');
        expect(labels[1]!.classes()).toContain('hidden');
        expect(labels[1]!.classes()).not.toContain('sm:block');
        expect(labels[3]!.classes()).toEqual(expect.arrayContaining(['hidden', 'sm:block']));
        expect(labels[6]!.classes()).toEqual(expect.arrayContaining(['-translate-x-1/2']));
        expect(labels[6]!.classes()).not.toContain('hidden');
        expect(labels[30]!.classes()).toContain('-translate-x-full');

        // 30 days: every third from sm up, every sixth on a phone, never a label of one cadence alone.
        const days30 = mount(UiLineChart, { props: { series, points: month.slice(0, 30) } }).findAll('[data-test="chart-label"]');
        const phone = days30.flatMap((label, index) => (label.classes().includes('hidden') ? [] : [index]));
        expect(phone).toEqual([0, 6, 12, 18, 24]);
    });

    it('is one image to assistive tech, named by a summary, with every number in a hidden table', () => {
        const wrapper = mount(UiLineChart, {
            props: { series, points: days, label: 'Balance, November', references: [{ value: 25, label: 'Cushion' }], marker: { key: 'd3', label: 'today' } },
        });

        expect(wrapper.get('[role="img"]').attributes('aria-label')).toBe(
            'Balance, November. 5 points: Balance from 10 to 30, lowest 10, highest 30; Forecast from 30 to 35, lowest 30, highest 40. Reference lines: Cushion 25.',
        );
        expect(wrapper.get('[data-test="chart-legend"]').attributes('aria-hidden')).toBe('true');

        const table = wrapper.get('[data-test="chart-table"]');
        expect(table.element.parentElement?.classList).toContain('sr-only');
        expect(table.get('caption').text()).toBe('Balance, November');
        expect(table.findAll('thead th').map((th) => th.text())).toEqual(['Item', 'Balance', 'Forecast']);
        expect(table.findAll('tbody tr').map((tr) => tr.findAll('th, td').map((cell) => cell.text()))).toEqual([
            ['Nov 1', '10', 'no data'],
            ['Nov 2', '20', 'no data'],
            ['Nov 3 (today)', '30', '30'],
            ['Nov 4', 'no data', '40'],
            ['Nov 5', 'no data', '35'],
        ]);
    });

    it('says there is nothing to show when no line has a value, but draws a line of zeros', () => {
        const none = mount(UiLineChart, { props: { series, points: [], empty: 'No money moved.' } });
        expect(none.get('[data-test="chart-empty"]').text()).toBe('No money moved.');
        expect(none.find('[role="img"]').exists()).toBe(false);
        expect(none.find('[data-test="chart-table"]').exists()).toBe(false);

        const gaps = mount(UiLineChart, { props: { series, points: [{ key: 'a', label: 'a', values: { balance: null } }] } });
        expect(gaps.get('[data-test="chart-empty"]').text()).toBe('Nothing here yet.');

        const zeros = mount(UiLineChart, { props: { series: [series[0]!], points: [{ key: 'a', label: 'a', values: { balance: 0 } }, { key: 'b', label: 'b', values: { balance: 0 } }] } });
        expect(zeros.find('[data-test="chart-empty"]').exists()).toBe(false);
        expect(zeros.findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['0']);
        expect(zeros.get('[data-test="chart-line"]').attributes('d')).toBe('M0 100L100 100');
    });
});

describe('the chart scale below zero', () => {
    it('reaches the lowest value in the same round steps and always holds zero', () => {
        expect(niceTicks(30, 4, -10)).toEqual([-10, 0, 10, 20, 30]);
        expect(niceTicks(0, 4, -37)).toEqual([-40, -30, -20, -10, 0]);
        expect(niceTicks(250000, 4, -6400)).toEqual([-100000, 0, 100000, 200000, 300000]);
        expect(niceTicks(37, 4, 12)).toEqual([0, 10, 20, 30, 40]);
    });
});
