<script setup lang="ts">
import UiSwatch from './UiSwatch.vue';
import {
    chartAreas,
    chartBands,
    chartFills,
    chartPath,
    chartRules,
    chartStrokes,
    labelEvery,
    lineRuns,
    niceTicks,
    seriesAreas,
    seriesFills,
    seriesStrokes,
    type UiComboChartAxis,
    type UiComboChartBand,
    type UiComboChartMarker,
    type UiComboChartPoint,
    type UiComboChartSeries,
} from './chart';
import { kitLocale, useTrans } from './kit';
import { computed, ref, watch } from 'vue';

/**
 * Bars and lines over shared buckets, on one scale, two or three, without a
 * chart library: Click's Google Ads timeseries (spend and cost per CA as
 * curved lines on the money scale, the CA counts as bars on a second
 * scale, some stacked, today's bucket faded and shaded, hypotheses as
 * shaded spans between their start and end lines). Hovering a bucket shows
 * every series of it in one tooltip; the legend hides and shows a series.
 * Every number is in a table for assistive tech, as UiLineChart does.
 */
const props = withDefaults(
    defineProps<{
        series: UiComboChartSeries[];
        points: UiComboChartPoint[];
        /** The left scale and, when a series reads against them, the right one and the outer one right of it. */
        axes?: { left?: UiComboChartAxis; right?: UiComboChartAxis; outer?: UiComboChartAxis };
        bands?: UiComboChartBand[];
        markers?: UiComboChartMarker[];
        /** Every how many buckets a label is printed, the last always; the kit picks one for the width without it. */
        labelStride?: number;
        /** The keys of the series the legend has hidden (v-model:hidden); the chart keeps its own without it. */
        hidden?: string[];
        label?: string;
        empty?: string;
        height?: number;
    }>(),
    { axes: () => ({}), bands: () => [], markers: () => [], labelStride: undefined, hidden: undefined, label: undefined, empty: undefined, height: 240 },
);

const emit = defineEmits<{ 'update:hidden': [keys: string[]] }>();

const t = useTrans();

const localHidden = ref<string[]>([]);
watch(
    () => props.hidden,
    (keys) => (localHidden.value = keys ?? localHidden.value),
    { immediate: true },
);
const hiddenKeys = computed(() => props.hidden ?? localHidden.value);
const shown = computed(() => props.series.filter((item) => !hiddenKeys.value.includes(item.key)));

function toggle(key: string): void {
    const next = hiddenKeys.value.includes(key) ? hiddenKeys.value.filter((each) => each !== key) : [...hiddenKeys.value, key];
    localHidden.value = next;
    emit('update:hidden', next);
}

type Side = 'left' | 'right' | 'outer';
const sideOf = (item: UiComboChartSeries): Side => item.axis ?? 'left';
const formatOn = (side: Side, value: number): string => {
    const format = props.axes[side]?.format;

    return format ? format(value) : new Intl.NumberFormat(kitLocale()).format(value);
};

const value = (point: UiComboChartPoint, item: UiComboChartSeries): number | null => {
    const raw = point.values[item.key];

    return typeof raw === 'number' && Number.isFinite(raw) ? raw : null;
};

const isEmpty = computed(() => props.points.every((point) => props.series.every((item) => value(point, item) === null)));

/** The bar slots of a bucket: one per stack, one per bar without a stack, in the order of the series. */
const slots = computed(() => {
    const order: string[] = [];
    for (const item of shown.value) {
        if (item.kind === 'bar') {
            const slot = item.stack ?? `own:${item.key}`;
            if (!order.includes(slot)) {
                order.push(slot);
            }
        }
    }

    return order;
});
const slotOf = (item: UiComboChartSeries): number => slots.value.indexOf(item.stack ?? `own:${item.key}`);

/** What a scale must hold: every line value, every bar or the top and bottom of every stack. */
function extentOf(side: Side): number[] {
    const values: number[] = [];
    for (const point of props.points) {
        const piles = new Map<string, { up: number; down: number }>();
        for (const item of shown.value) {
            const amount = value(point, item);
            if (amount === null || sideOf(item) !== side) {
                continue;
            }
            if (item.kind === 'bar' && item.stack !== undefined) {
                const pile = piles.get(item.stack) ?? { up: 0, down: 0 };
                if (amount >= 0) {
                    pile.up += amount;
                } else {
                    pile.down += amount;
                }
                piles.set(item.stack, pile);
            } else {
                values.push(amount);
            }
        }
        piles.forEach((pile) => values.push(pile.up, pile.down));
    }

    return values;
}

const hasRight = computed(() => shown.value.some((item) => sideOf(item) === 'right'));
const hasOuter = computed(() => shown.value.some((item) => sideOf(item) === 'outer'));
const ticksOf = (side: Side): number[] => {
    const values = extentOf(side);

    return niceTicks(Math.max(0, ...values), 4, Math.min(0, ...values));
};
const ticks = computed(() => ({ left: ticksOf('left'), right: ticksOf('right'), outer: ticksOf('outer') }));

/** How high a value sits on a scale, in percent of the plot from its bottom. */
function level(side: Side, amount: number): number {
    const scale = ticks.value[side];
    const bottom = scale[0] ?? 0;
    const span = (scale.at(-1) ?? 0) - bottom || 1;

    return ((amount - bottom) / span) * 100;
}

const count = computed(() => Math.max(1, props.points.length));
const width = computed(() => 100 / count.value);
/** The middle of a bucket, in percent of the plot from its left. */
const center = (index: number): number => (index + 0.5) * width.value;
const indexOf = (key: string): number => props.points.findIndex((point) => point.key === key);

const colourOf = (item: UiComboChartSeries): { fill: string; stroke: string; area: string; css: string } =>
    item.color !== undefined
        ? { fill: seriesFills[item.color], stroke: seriesStrokes[item.color], area: seriesAreas[item.color], css: `var(--color-chart-series-${item.color})` }
        : { fill: chartFills[item.tone ?? 'brand'], stroke: chartStrokes[item.tone ?? 'brand'], area: chartAreas[item.tone ?? 'brand'], css: `var(--color-chart-${item.tone ?? 'brand'})` };

interface Bar {
    key: string;
    series: string;
    left: number;
    width: number;
    bottom: number;
    height: number;
    fill: string;
    css: string;
    partial: boolean;
}

const bars = computed((): Bar[] => {
    const room = width.value * 0.7;
    const slotWidth = slots.value.length > 0 ? room / slots.value.length : room;
    const result: Bar[] = [];
    props.points.forEach((point, index) => {
        const piles = new Map<string, { up: number; down: number }>();
        for (const item of shown.value) {
            const amount = value(point, item);
            if (item.kind !== 'bar' || amount === null) {
                continue;
            }
            const side = sideOf(item);
            let from = 0;
            if (item.stack !== undefined) {
                const pile = piles.get(item.stack) ?? { up: 0, down: 0 };
                from = amount >= 0 ? pile.up : pile.down;
                if (amount >= 0) {
                    pile.up += amount;
                } else {
                    pile.down += amount;
                }
                piles.set(item.stack, pile);
            }
            const low = level(side, Math.min(from, from + amount));
            const high = level(side, Math.max(from, from + amount));
            const colour = colourOf(item);
            result.push({
                key: `${item.key}-${point.key}`,
                series: item.key,
                left: center(index) - room / 2 + slotOf(item) * slotWidth,
                width: slotWidth,
                bottom: low,
                height: high - low,
                fill: colour.fill,
                css: colour.css,
                partial: point.partial ?? false,
            });
        }
    });

    return result;
});

interface Line {
    item: UiComboChartSeries;
    strokes: string[];
    areas: string[];
    lone: { index: number; x: number; y: number }[];
    stroke: string;
    area: string;
    fill: string;
}

const lines = computed((): Line[] =>
    shown.value
        .filter((item) => item.kind === 'line')
        .map((item) => {
            const side = sideOf(item);
            const values = props.points.map((point) => value(point, item));
            const runs = lineRuns(values);
            const drawn = runs.filter((run) => run.length > 1);
            const xy = (index: number): [number, number] => [center(index), 100 - level(side, values[index]!)];
            const base = 100 - level(side, 0);
            const colour = colourOf(item);
            const smooth = item.smooth ?? false;

            return {
                item,
                strokes: drawn.map((run) => chartPath(run.map(xy), smooth)),
                areas: item.area ? drawn.map((run) => `${chartPath(run.map(xy), smooth)}L${center(run.at(-1)!)} ${base}L${center(run[0]!)} ${base}Z`) : [],
                lone: runs.filter((run) => run.length === 1).map((run) => ({ index: run[0]!, x: center(run[0]!), y: level(side, values[run[0]!]!) })),
                stroke: colour.stroke,
                area: colour.area,
                fill: colour.fill,
            };
        }),
);

const shownBands = computed(() =>
    props.bands
        .map((band) => ({ band, from: indexOf(band.from), to: indexOf(band.to) }))
        .filter(({ from, to }) => from !== -1 && to !== -1)
        .map(({ band, from, to }) => ({ band, left: Math.min(from, to) * width.value, width: (Math.abs(to - from) + 1) * width.value })),
);
const shownMarkers = computed(() => props.markers.map((marker) => ({ marker, index: indexOf(marker.key) })).filter(({ index }) => index !== -1));

/** The buckets whose label is printed: every `labelStride`-th and the last, or as many as the width holds. */
const stride = computed(() => props.labelStride ?? labelEvery(props.points.length, 12));
const mobileStride = computed(() => (props.labelStride ? props.labelStride : stride.value * Math.ceil(labelEvery(props.points.length, 6) / stride.value)));
function labelClass(index: number): string {
    const last = props.points.length - 1;
    if (index === last) {
        return '';
    }
    // The last label always prints; one that would run into it gives way, as Click's axis hides overlapping labels.
    const crowds = (every: number): boolean => last - index < every / 2;
    if (index % mobileStride.value === 0 && !crowds(mobileStride.value)) {
        return '';
    }

    return index % stride.value === 0 && !crowds(stride.value) ? 'hidden sm:block' : 'hidden';
}

const scaleWidth = (side: Side): string => `${Math.max(...ticks.value[side].map((tick) => formatOn(side, tick).length))}ch`;

/** The bucket under the pointer: its tooltip lists every series shown. */
const active = ref<number | null>(null);
const activePoint = computed(() => (active.value === null ? null : (props.points[active.value] ?? null)));
const pointName = (point: UiComboChartPoint): string => point.hint ?? point.label;

const summary = computed(() => {
    const parts = props.series
        .map((item) => {
            const own = props.points.map((point) => value(point, item)).filter((amount): amount is number => amount !== null);
            if (own.length === 0) {
                return null;
            }
            const side = sideOf(item);

            return t('ui.chart.line_part', {
                series: item.label,
                first: formatOn(side, own[0]!),
                last: formatOn(side, own.at(-1)!),
                min: formatOn(side, Math.min(...own)),
                max: formatOn(side, Math.max(...own)),
            });
        })
        .filter((part): part is string => part !== null)
        .join('; ');

    return `${props.label ?? t('ui.chart.label')}. ${t('ui.chart.line_summary', { points: props.points.length, parts }, props.points.length)}`;
});

function cell(point: UiComboChartPoint, item: UiComboChartSeries): string {
    const amount = value(point, item);

    return amount === null ? t('ui.chart.no_value') : formatOn(sideOf(item), amount);
}

function rowName(point: UiComboChartPoint, index: number): string {
    const notes = [...shownMarkers.value.filter((mark) => mark.index === index).map((mark) => mark.marker.label), ...shownBands.value.filter(({ band }) => band.from === point.key).map(({ band }) => band.label ?? '')].filter(
        (note) => note !== '',
    );

    return notes.length > 0 ? `${pointName(point)} (${notes.join(', ')})` : pointName(point);
}
</script>

<template>
    <figure class="min-w-0" data-test="combo-chart">
        <p v-if="isEmpty" class="py-8 text-center text-sm text-ink-muted" data-test="chart-empty">{{ props.empty ?? t('ui.empty') }}</p>
        <template v-else>
            <ul class="mb-3 flex flex-wrap gap-x-1 gap-y-1" data-test="chart-legend">
                <li v-for="item in props.series" :key="item.key">
                    <button
                        type="button"
                        class="rounded-control px-1.5 py-0.5 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand-600"
                        :class="hiddenKeys.includes(item.key) ? 'opacity-40' : ''"
                        :aria-pressed="hiddenKeys.includes(item.key) ? 'false' : 'true'"
                        :data-series="item.key"
                        data-test="chart-legend-item"
                        @click="toggle(item.key)"
                    >
                        <UiSwatch
                            :color="item.kind === 'line' && item.dashed ? 'transparent' : colourOf(item).css"
                            :border="colourOf(item).css"
                            :size="item.kind === 'line' && item.dashed ? 'md' : 'sm'"
                        >
                            {{ item.label }}
                        </UiSwatch>
                    </button>
                </li>
            </ul>

            <div
                v-if="props.axes.left?.label || (hasRight && props.axes.right?.label) || (hasOuter && props.axes.outer?.label)"
                class="mb-1 flex justify-between gap-4 text-[11px] text-ink-muted"
                aria-hidden="true"
            >
                <span data-test="chart-axis-left">{{ props.axes.left?.label }}</span>
                <span class="flex gap-4">
                    <span v-if="hasRight" data-test="chart-axis-right">{{ props.axes.right?.label }}</span>
                    <span v-if="hasOuter" data-test="chart-axis-outer">{{ props.axes.outer?.label }}</span>
                </span>
            </div>
            <div role="img" :aria-label="summary" class="flex gap-2">
                <div class="relative shrink-0 text-right text-[11px] tabular-nums leading-none text-ink-subtle" :style="{ height: `${props.height}px`, width: scaleWidth('left') }" aria-hidden="true" data-test="chart-scale-left">
                    <span v-for="tick in ticks.left" :key="tick" class="absolute right-0 translate-y-1/2 whitespace-nowrap" :style="{ bottom: `${level('left', tick)}%` }" data-test="chart-tick">{{ formatOn('left', tick) }}</span>
                </div>
                <div class="min-w-0 flex-1">
                    <div class="relative" :style="{ height: `${props.height}px` }" @mouseleave="active = null">
                        <span
                            v-for="tick in ticks.left"
                            :key="tick"
                            class="pointer-events-none absolute inset-x-0 border-t"
                            :class="tick === 0 ? 'border-line-strong' : 'border-line'"
                            :style="{ bottom: `${level('left', tick)}%` }"
                            aria-hidden="true"
                        />

                        <div
                            v-for="({ band, left, width: span }, index) in shownBands"
                            :key="`band-${index}`"
                            class="pointer-events-none absolute inset-y-0"
                            :class="chartBands[band.tone ?? 'neutral']"
                            :style="{ left: `${left}%`, width: `${span}%` }"
                            data-test="chart-band"
                        >
                            <span v-if="band.label" class="absolute inset-x-0 top-0.5 truncate text-center text-[11px] leading-tight text-ink-muted">{{ band.label }}</span>
                        </div>

                        <div
                            v-for="bar in bars"
                            :key="bar.key"
                            class="pointer-events-none absolute rounded-t-[2px]"
                            :class="[bar.fill, bar.partial ? 'border border-dashed opacity-45' : '']"
                            :style="{ left: `${bar.left}%`, width: `${bar.width}%`, bottom: `${bar.bottom}%`, height: `${bar.height}%`, borderColor: bar.partial ? bar.css : undefined }"
                            :data-series="bar.series"
                            :data-partial="bar.partial ? 'true' : undefined"
                            data-test="chart-bar"
                        />

                        <svg class="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                            <g v-for="line in lines" :key="line.item.key" :data-series="line.item.key">
                                <path v-for="(path, index) in line.areas" :key="`area-${index}`" :d="path" :class="line.area" stroke="none" data-test="chart-area" />
                                <path
                                    v-for="(path, index) in line.strokes"
                                    :key="`line-${index}`"
                                    :d="path"
                                    :class="line.stroke"
                                    fill="none"
                                    stroke-width="2"
                                    stroke-linejoin="round"
                                    stroke-linecap="round"
                                    :stroke-dasharray="line.item.dashed ? '6 4' : undefined"
                                    vector-effect="non-scaling-stroke"
                                    data-test="chart-line"
                                />
                            </g>
                        </svg>

                        <template v-for="line in lines" :key="`lone-${line.item.key}`">
                            <span
                                v-for="dot in line.lone"
                                :key="dot.index"
                                class="pointer-events-none absolute h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-surface"
                                :class="line.fill"
                                :style="{ left: `${dot.x}%`, bottom: `${dot.y}%` }"
                                :data-series="line.item.key"
                                data-test="chart-point"
                            />
                        </template>

                        <div
                            v-for="{ marker, index } in shownMarkers"
                            :key="`marker-${marker.key}-${marker.label}`"
                            class="pointer-events-none absolute inset-y-0 border-l-2"
                            :class="[chartRules[marker.tone ?? 'neutral'], marker.dashed ? 'border-dashed' : '']"
                            :style="{ left: `${center(index)}%` }"
                            data-test="chart-marker"
                        >
                            <span class="absolute top-0 rounded-sm bg-surface/80 px-1 text-[11px] leading-tight whitespace-nowrap text-ink-muted" :class="center(index) > 50 ? 'right-1' : 'left-1'">{{ marker.label }}</span>
                        </div>

                        <div class="absolute inset-0 flex" aria-hidden="true">
                            <div
                                v-for="(point, index) in props.points"
                                :key="point.key"
                                class="h-full flex-1"
                                :class="active === index ? 'bg-ink/5' : ''"
                                data-test="chart-bucket"
                                @mouseenter="active = index"
                            />
                        </div>

                        <div
                            v-if="activePoint !== null && active !== null"
                            class="pointer-events-none absolute top-2 z-10 min-w-36 rounded-control border border-line bg-surface px-2.5 py-2 text-xs shadow-lg"
                            :style="center(active) > 50 ? { right: `${100 - center(active) + width / 2}%` } : { left: `${center(active) + width / 2}%` }"
                            aria-hidden="true"
                            data-test="chart-tooltip"
                        >
                            <p class="mb-1 font-medium text-ink">{{ pointName(activePoint) }}</p>
                            <p v-for="item in shown" :key="item.key" class="flex items-center justify-between gap-3" :data-series="item.key">
                                <UiSwatch :color="colourOf(item).css">{{ item.label }}</UiSwatch>
                                <span class="tabular-nums text-ink">{{ cell(activePoint, item) }}</span>
                            </p>
                        </div>
                    </div>
                    <div class="relative mt-1 h-3 text-[11px] leading-none text-ink-muted" aria-hidden="true">
                        <span
                            v-for="(point, index) in props.points"
                            :key="point.key"
                            class="absolute top-0 -translate-x-1/2 whitespace-nowrap"
                            :class="labelClass(index)"
                            :style="{ left: `${center(index)}%` }"
                            data-test="chart-label"
                        >{{ point.label }}</span>
                    </div>
                </div>
                <div
                    v-if="hasRight"
                    class="relative shrink-0 text-left text-[11px] tabular-nums leading-none text-ink-subtle"
                    :style="{ height: `${props.height}px`, width: scaleWidth('right') }"
                    aria-hidden="true"
                    data-test="chart-scale-right"
                >
                    <span v-for="tick in ticks.right" :key="tick" class="absolute left-0 translate-y-1/2 whitespace-nowrap" :style="{ bottom: `${level('right', tick)}%` }" data-test="chart-tick">{{ formatOn('right', tick) }}</span>
                </div>
                <div
                    v-if="hasOuter"
                    class="relative shrink-0 border-l border-line pl-1 text-left text-[11px] tabular-nums leading-none text-ink-subtle"
                    :style="{ height: `${props.height}px`, width: `calc(${scaleWidth('outer')} + 0.25rem)` }"
                    aria-hidden="true"
                    data-test="chart-scale-outer"
                >
                    <span v-for="tick in ticks.outer" :key="tick" class="absolute left-1 translate-y-1/2 whitespace-nowrap" :style="{ bottom: `${level('outer', tick)}%` }" data-test="chart-tick">{{ formatOn('outer', tick) }}</span>
                </div>
            </div>

            <!-- A table refuses the 1px width of sr-only and would widen the page; the wrapper takes it instead. -->
            <div class="sr-only">
                <table data-test="chart-table">
                    <caption>{{ props.label ?? t('ui.chart.label') }}</caption>
                    <thead>
                        <tr>
                            <th scope="col">{{ t('ui.chart.category') }}</th>
                            <th v-for="item in props.series" :key="item.key" scope="col">{{ item.label }}</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(point, index) in props.points" :key="point.key">
                            <th scope="row">{{ rowName(point, index) }}</th>
                            <td v-for="item in props.series" :key="item.key">{{ cell(point, item) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </template>
    </figure>
</template>
