import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiComboChart from '../../src/ui/UiComboChart.vue';
import { chartPath, type UiComboChartPoint, type UiComboChartSeries } from '../../src/ui/chart';

// Click's Google Ads timeseries: spend and cost per CA on the money scale, the CA counts as bars on the right.
const series: UiComboChartSeries[] = [
    { key: 'spend', label: 'Spend', kind: 'line', color: 1, smooth: true },
    { key: 'cpa', label: 'Cost/CA', kind: 'line', color: 2, dashed: true },
    { key: 'quality', label: 'CA quality', kind: 'bar', axis: 'right', color: 5, stack: 'google' },
    { key: 'anyway', label: 'Qualified anyway', kind: 'bar', axis: 'right', color: 2, stack: 'google' },
    { key: 'converted', label: 'Converted', kind: 'bar', axis: 'right', tone: 'success' },
];

const days: UiComboChartPoint[] = [
    { key: 'd1', label: '11-01', hint: 'Nov 1', values: { spend: 100, cpa: 50, quality: 2, anyway: 1, converted: 1 } },
    { key: 'd2', label: '11-02', hint: 'Nov 2', values: { spend: 200, cpa: 40, quality: 4, anyway: 0, converted: 2 } },
    { key: 'd3', label: '11-03', hint: 'Nov 3', values: { spend: 300, cpa: null, quality: 3, anyway: 3, converted: 0 } },
    { key: 'd4', label: '11-04', hint: 'Nov 4', partial: true, values: { spend: 150, cpa: 75, quality: 2, anyway: 0, converted: 1 } },
];

const money = (value: number): string => `$${Math.round(value)}`;
const style = (element: Element): CSSStyleDeclaration => (element as HTMLElement).style;

describe('UiComboChart', () => {
    it('reads lines against the left scale and bars against the right one, each with its name', () => {
        const wrapper = mount(UiComboChart, { props: { series, points: days, axes: { left: { label: 'Spend $', format: money }, right: { label: 'CA' } }, label: 'Spend and CA' } });

        expect(wrapper.get('[data-test="chart-axis-left"]').text()).toBe('Spend $');
        expect(wrapper.get('[data-test="chart-axis-right"]').text()).toBe('CA');
        expect(wrapper.get('[data-test="chart-scale-left"]').findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['$0', '$100', '$200', '$300']);
        // The google stack reaches 6 on the 3rd: the right scale holds the pile, not its parts.
        expect(wrapper.get('[data-test="chart-scale-right"]').findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['0', '2', '4', '6']);
        // Cost/CA has a gap on the 3rd: one stretch of line, and the 4th alone as a dot.
        expect(wrapper.findAll('[data-test="chart-line"]')).toHaveLength(2);
        expect(wrapper.findAll('[data-test="chart-point"]').map((dot) => dot.attributes('data-series'))).toEqual(['cpa']);
        expect(wrapper.get('g[data-series="cpa"] path').attributes('stroke-dasharray')).toBe('6 4');
        expect(wrapper.get('g[data-series="spend"] path').attributes('class')).toContain('stroke-chart-series-1');
    });

    it('reads a third measure against an outer scale right of the right one, as Click offsets a third axis', () => {
        const three: UiComboChartSeries[] = [...series.slice(0, 3), { key: 'roi', label: 'ROI', kind: 'line', axis: 'outer', color: 5 }];
        const points = days.map((day, index) => ({ ...day, values: { ...day.values, roi: [0.5, -0.25, 1.5, null][index] ?? null } }));
        const percent = (value: number): string => `${Math.round(value * 100)}%`;
        const wrapper = mount(UiComboChart, { props: { series: three, points, axes: { left: { label: 'Cost/CA $', format: money }, right: { label: 'CA' }, outer: { label: 'ROI', format: percent } } } });

        expect(wrapper.get('[data-test="chart-axis-outer"]').text()).toBe('ROI');
        expect(wrapper.get('[data-test="chart-scale-outer"]').findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['-100%', '0%', '100%', '200%']);
        expect(wrapper.get('[data-test="chart-scale-right"]').findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['0', '1', '2', '3', '4']);
        expect(wrapper.get('[data-test="chart-table"]').text()).toContain('150%');

        wrapper.unmount();
        const two = mount(UiComboChart, { props: { series, points: days, axes: { left: { format: money }, right: { label: 'CA' } } } });
        expect(two.find('[data-test="chart-scale-outer"]').exists()).toBe(false);
        expect(two.find('[data-test="chart-axis-outer"]').exists()).toBe(false);
    });

    it('piles the bars of a stack and stands the other bars beside them, fading the partial bucket', () => {
        const wrapper = mount(UiComboChart, { props: { series, points: days } });
        const bar = (name: string, day: string): HTMLElement => wrapper.findAll(`[data-series="${name}"][data-test="chart-bar"]`)[Number(day.slice(1)) - 1]!.element as HTMLElement;

        // Bucket 3 of 4: 25% wide, centred at 62.5%; two slots of 8.75%.
        expect(style(bar('quality', 'd3'))).toMatchObject({ left: '53.75%', width: '8.75%', bottom: '0%', height: '50%' });
        expect(style(bar('anyway', 'd3'))).toMatchObject({ left: '53.75%', bottom: '50%', height: '50%' });
        expect(style(bar('converted', 'd3')).left).toBe('62.5%');
        expect(bar('quality', 'd3').className).toContain('bg-chart-series-5');
        expect(bar('converted', 'd1').className).toContain('bg-chart-success');

        const partial = wrapper.findAll('[data-partial="true"]');
        expect(partial.map((each) => each.attributes('data-series'))).toEqual(['quality', 'anyway', 'converted']);
        expect(partial[0]!.classes()).toEqual(expect.arrayContaining(['border-dashed', 'opacity-45']));
    });

    it('shades bands and draws markers at their buckets, and names them in the table', () => {
        const wrapper = mount(UiComboChart, {
            props: {
                series,
                points: days,
                bands: [
                    { from: 'd4', to: 'd4', label: 'today' },
                    { from: 'd2', to: 'd3', tone: 'info' },
                ],
                markers: [
                    { key: 'd2', label: 'H-12 start', tone: 'brand', dashed: true },
                    { key: 'd3', label: 'end', tone: 'success' },
                    { key: 'missing', label: 'never' },
                ],
            },
        });

        const bands = wrapper.findAll('[data-test="chart-band"]');
        expect(bands.map((band) => [style(band.element).left, style(band.element).width, band.text()])).toEqual([
            ['75%', '25%', 'today'],
            ['25%', '50%', ''],
        ]);
        expect(bands[1]!.classes()).toContain('bg-chart-info/15');
        const markers = wrapper.findAll('[data-test="chart-marker"]');
        expect(markers.map((marker) => [style(marker.element).left, marker.text()])).toEqual([
            ['37.5%', 'H-12 start'],
            ['62.5%', 'end'],
        ]);
        expect(markers[0]!.classes()).toEqual(expect.arrayContaining(['border-dashed', 'border-chart-brand']));
        expect(wrapper.findAll('[data-test="chart-table"] tbody th').map((th) => th.text())).toEqual(['Nov 1', 'Nov 2 (H-12 start)', 'Nov 3 (end)', 'Nov 4 (today)']);
    });

    it('shows every series of the bucket under the pointer in one tooltip', async () => {
        const wrapper = mount(UiComboChart, { props: { series, points: days, axes: { left: { format: money } } } });
        expect(wrapper.find('[data-test="chart-tooltip"]').exists()).toBe(false);

        await wrapper.findAll('[data-test="chart-bucket"]')[2]!.trigger('mouseenter');
        const tooltip = wrapper.get('[data-test="chart-tooltip"]');
        expect(tooltip.get('p').text()).toBe('Nov 3');
        expect(tooltip.findAll('[data-series]').map((line) => line.text())).toEqual(['Spend$300', 'Cost/CAno data', 'CA quality3', 'Qualified anyway3', 'Converted0']);
        expect(style(tooltip.element).right).toBe('50%');

        await wrapper.findAll('[data-test="chart-bucket"]')[0]!.trigger('mouseenter');
        expect(style(wrapper.get('[data-test="chart-tooltip"]').element).left).toBe('25%');

        await wrapper.get('[data-test="chart-bucket"]').element.parentElement!.parentElement!.dispatchEvent(new MouseEvent('mouseleave'));
        await wrapper.vm.$nextTick();
        expect(wrapper.find('[data-test="chart-tooltip"]').exists()).toBe(false);
    });

    it('hides and shows a series from its legend, which rescales the chart and reports the hidden keys', async () => {
        const wrapper = mount(UiComboChart, { props: { series, points: days } });
        const legend = (): string[] => wrapper.findAll('[data-test="chart-legend-item"]').map((item) => `${item.text()}:${item.attributes('aria-pressed')}`);
        expect(legend()).toEqual(['Spend:true', 'Cost/CA:true', 'CA quality:true', 'Qualified anyway:true', 'Converted:true']);

        await wrapper.get('[data-test="chart-legend-item"][data-series="spend"]').trigger('click');
        expect(wrapper.emitted('update:hidden')).toEqual([[['spend']]]);
        expect(legend()[0]).toBe('Spend:false');
        expect(wrapper.find('g[data-series="spend"]').exists()).toBe(false);
        expect(wrapper.get('[data-test="chart-scale-left"]').findAll('[data-test="chart-tick"]').map((tick) => tick.text())).toEqual(['0', '20', '40', '60', '80']);

        await wrapper.setProps({ hidden: ['quality', 'anyway', 'converted'] });
        expect(wrapper.findAll('[data-test="chart-bar"]')).toHaveLength(0);
        expect(wrapper.find('[data-test="chart-scale-right"]').exists()).toBe(false);
        expect(wrapper.find('g[data-series="spend"]').exists()).toBe(true);
    });

    it("prints every n-th label and the last, the one crowding the last giving way, and says when there is nothing", () => {
        const month = Array.from({ length: 10 }, (_, index): UiComboChartPoint => ({ key: `d${index}`, label: `${index + 1}`, values: { spend: index } }));
        const wrapper = mount(UiComboChart, { props: { series: [series[0]!], points: month, labelStride: 4 } });

        expect(wrapper.findAll('[data-test="chart-label"]').filter((label) => !label.classes().includes('hidden')).map((label) => label.text())).toEqual(['1', '5', '10']);
        expect(wrapper.find('[data-test="chart-legend"]').exists()).toBe(true);

        const nothing = mount(UiComboChart, { props: { series, points: [{ key: 'd1', label: '1', values: {} }], empty: 'No spend yet' } });
        expect(nothing.get('[data-test="chart-empty"]').text()).toBe('No spend yet');
    });

    it('curves a smooth line through its points without swinging past them', () => {
        expect(chartPath([[0, 10], [50, 20]], true)).toBe('M0 10L50 20');
        expect(chartPath([[0, 10], [50, 20], [100, 20]], false)).toBe('M0 10L50 20L100 20');

        const curve = chartPath([[0, 10], [50, 20], [100, 20]], true);
        expect(curve.startsWith('M0 10C')).toBe(true);
        expect(curve.endsWith(' 100 20')).toBe(true);
        const heights = [...curve.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((match) => Number(match[2]));
        expect(Math.min(...heights)).toBe(10);
        expect(Math.max(...heights)).toBe(20);
    });
});
