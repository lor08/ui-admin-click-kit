<script setup lang="ts">
import UiSwatch from './UiSwatch.vue';
import {
    chartAreas,
    chartFills,
    chartRules,
    chartStrokes,
    labelEvery,
    lineRuns,
    niceTicks,
    pointValue,
    type UiLineChartMarker,
    type UiLineChartPoint,
    type UiLineChartReference,
    type UiLineChartSeries,
} from './chart';
import { kitLocale, useTrans } from './kit';
import { computed } from 'vue';

/**
 * Lines over shared points without a chart library: money over the days
 * of a month, a history that turns into a dashed forecast at today. The
 * plot is an SVG stretched to the width of its box with strokes that do
 * not stretch; every word (the scale, the labels under it, the names of
 * the reference lines and the marker) is HTML laid over it, so no text is
 * distorted. The reader gets a legend, a native tooltip per point and,
 * through assistive tech, a summary and a table of every number.
 */
const props = withDefaults(
    defineProps<{
        series: UiLineChartSeries[];
        points: UiLineChartPoint[];
        /** Horizontal lines across the plot: a threshold, a goal. The scale always reaches them. */
        references?: UiLineChartReference[];
        /** A vertical line at one point: today. */
        marker?: UiLineChartMarker | null;
        /** What the chart shows; it names the chart for assistive tech and captions its table. */
        label?: string;
        empty?: string;
        /** The height of the plot in pixels; the width is the container's. */
        height?: number;
        /** How a value reads on the scale, in the tooltips and in the table: a currency, say. */
        format?: (value: number) => string;
    }>(),
    { references: () => [], marker: null, label: undefined, empty: undefined, height: 192, format: undefined },
);

const t = useTrans();
const formatValue = (value: number): string => (props.format ? props.format(value) : new Intl.NumberFormat(kitLocale()).format(value));

interface Line {
    item: UiLineChartSeries;
    values: (number | null)[];
    /** The SVG path of each unbroken stretch, in the 0..100 box of the plot. */
    strokes: string[];
    areas: string[];
    dots: { index: number; x: number; y: number; title: string; lone: boolean }[];
}

const columns = computed(() => props.series.map((item) => props.points.map((point) => pointValue(point, item))));
const known = computed(() => columns.value.flat().filter((value): value is number => value !== null));
const isEmpty = computed(() => known.value.length === 0);

const ticks = computed(() => {
    const values = [...known.value, ...props.references.map((line) => line.value)];

    return niceTicks(Math.max(0, ...values), 4, Math.min(0, ...values));
});
const bottom = computed(() => ticks.value[0] ?? 0);
const span = computed(() => (ticks.value.at(-1) ?? 0) - bottom.value || 1);

/** How high a value sits, in percent of the plot from its bottom. */
const level = (value: number): number => ((value - bottom.value) / span.value) * 100;
/** Where a point sits, in percent of the plot from its left. */
const along = (index: number): number => (props.points.length === 1 ? 50 : (index / (props.points.length - 1)) * 100);

const pointName = (point: UiLineChartPoint): string => point.hint ?? point.label;

const lines = computed((): Line[] =>
    props.series.map((item, position) => {
        const values = columns.value[position] ?? [];
        const runs = lineRuns(values);
        // A lone value has no line to draw; its dot stays visible instead.
        const drawn = runs.filter((run) => run.length > 1);
        const at = (index: number): string => `${along(index)} ${100 - level(values[index]!)}`;
        // The scale always holds zero, so an area fills down (or up) to it.
        const base = 100 - level(0);

        return {
            item,
            values,
            strokes: drawn.map((run) => `M${run.map(at).join('L')}`),
            areas: item.area ? drawn.map((run) => `M${along(run[0]!)} ${base}L${run.map(at).join('L')}L${along(run.at(-1)!)} ${base}Z`) : [],
            dots: runs.flatMap((run) =>
                run.map((index) => ({
                    index,
                    x: along(index),
                    y: level(values[index]!),
                    title: `${pointName(props.points[index]!)} · ${item.label}: ${formatValue(values[index]!)}`,
                    lone: run.length === 1,
                })),
            ),
        };
    }),
);

const markerAt = computed(() => {
    const index = props.marker ? props.points.findIndex((point) => point.key === props.marker!.key) : -1;

    return index === -1 ? null : along(index);
});

const wideEvery = computed(() => labelEvery(props.points.length, 12));
// A multiple of the wide step, so the labels a phone keeps are a subset of the wide ones and stay evenly spaced.
const mobileEvery = computed(() => wideEvery.value * Math.ceil(labelEvery(props.points.length, 6) / wideEvery.value));

function labelClass(index: number): string {
    const edge = index === 0 ? 'translate-x-0' : index === props.points.length - 1 ? '-translate-x-full' : '-translate-x-1/2';
    if (index % mobileEvery.value === 0) {
        return edge;
    }

    return index % wideEvery.value === 0 ? `${edge} hidden sm:block` : `${edge} hidden`;
}

/** The scale is as wide as its longest number, so a currency does not run into the plot. */
const scaleWidth = computed(() => `${Math.max(...ticks.value.map((tick) => formatValue(tick).length))}ch`);

const summary = computed(() => {
    const parts = lines.value
        .map(({ item, values }) => {
            const own = values.filter((value): value is number => value !== null);
            if (own.length === 0) {
                return null;
            }

            return t('ui.chart.line_part', { series: item.label, first: formatValue(own[0]!), last: formatValue(own.at(-1)!), min: formatValue(Math.min(...own)), max: formatValue(Math.max(...own)) });
        })
        .filter((part): part is string => part !== null)
        .join('; ');
    const references = props.references.map((line) => `${line.label} ${formatValue(line.value)}`).join(', ');

    return [
        `${props.label ?? t('ui.chart.label')}.`,
        t('ui.chart.line_summary', { points: props.points.length, parts }, props.points.length),
        references === '' ? '' : t('ui.chart.references', { lines: references }),
    ]
        .filter((sentence) => sentence !== '')
        .join(' ');
});

function cell(value: number | null): string {
    return value === null ? t('ui.chart.no_value') : formatValue(value);
}

function rowName(point: UiLineChartPoint): string {
    return props.marker?.key === point.key ? `${pointName(point)} (${props.marker.label})` : pointName(point);
}
</script>

<template>
    <figure class="min-w-0" data-test="line-chart">
        <p v-if="isEmpty" class="py-8 text-center text-sm text-ink-muted" data-test="chart-empty">{{ props.empty ?? t('ui.empty') }}</p>
        <template v-else>
            <ul v-if="props.series.length > 1" class="mb-3 flex flex-wrap gap-x-4 gap-y-1" aria-hidden="true" data-test="chart-legend">
                <li v-for="item in props.series" :key="item.key" :data-dashed="item.dashed ? 'true' : undefined">
                    <UiSwatch :color="item.dashed ? 'transparent' : `var(--color-chart-${item.tone})`" :border="`var(--color-chart-${item.tone})`" :size="item.dashed ? 'md' : 'sm'">{{ item.label }}</UiSwatch>
                </li>
            </ul>

            <div role="img" :aria-label="summary" class="flex gap-2">
                <div class="relative shrink-0 text-right text-[11px] tabular-nums leading-none text-ink-subtle" :style="{ height: `${props.height}px`, width: scaleWidth }" aria-hidden="true">
                    <span v-for="tick in ticks" :key="tick" class="absolute right-0 translate-y-1/2 whitespace-nowrap" :style="{ bottom: `${level(tick)}%` }" data-test="chart-tick">{{ formatValue(tick) }}</span>
                </div>
                <div class="min-w-0 flex-1">
                    <div class="relative" :style="{ height: `${props.height}px` }">
                        <span
                            v-for="tick in ticks"
                            :key="tick"
                            class="pointer-events-none absolute inset-x-0 border-t"
                            :class="tick === 0 ? 'border-line-strong' : 'border-line'"
                            :style="{ bottom: `${level(tick)}%` }"
                            aria-hidden="true"
                        />

                        <div
                            v-for="line in props.references"
                            :key="`${line.label}-${line.value}`"
                            class="pointer-events-none absolute inset-x-0 border-t border-dashed"
                            :class="chartRules[line.tone ?? 'neutral']"
                            :style="{ bottom: `${level(line.value)}%` }"
                            data-test="chart-reference"
                        >
                            <span class="absolute right-0 bottom-0.5 rounded-sm bg-surface/80 px-1 text-[11px] leading-tight whitespace-nowrap text-ink-muted">{{ line.label }}</span>
                        </div>

                        <div v-if="markerAt !== null" class="pointer-events-none absolute inset-y-0 border-l border-ink-subtle" :style="{ left: `${markerAt}%` }" data-test="chart-marker">
                            <span class="absolute top-0 rounded-sm bg-surface/80 px-1 text-[11px] leading-tight whitespace-nowrap text-ink-muted" :class="markerAt > 50 ? 'right-1' : 'left-1'">{{ props.marker?.label }}</span>
                        </div>

                        <svg class="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                            <g v-for="line in lines" :key="line.item.key" :data-series="line.item.key">
                                <path v-for="(path, index) in line.areas" :key="`area-${index}`" :d="path" :class="chartAreas[line.item.tone]" stroke="none" data-test="chart-area" />
                                <path
                                    v-for="(path, index) in line.strokes"
                                    :key="`line-${index}`"
                                    :d="path"
                                    :class="chartStrokes[line.item.tone]"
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

                        <template v-for="line in lines" :key="line.item.key">
                            <span
                                v-for="dot in line.dots"
                                :key="dot.index"
                                class="group absolute flex h-3 w-3 -translate-x-1/2 translate-y-1/2 items-center justify-center"
                                :style="{ left: `${dot.x}%`, bottom: `${dot.y}%` }"
                                :title="dot.title"
                                :data-series="line.item.key"
                                :data-lone="dot.lone ? 'true' : undefined"
                                data-test="chart-point"
                            >
                                <span class="h-2 w-2 rounded-full border-2 border-surface" :class="[chartFills[line.item.tone], dot.lone ? '' : 'opacity-0 group-hover:opacity-100']" />
                            </span>
                        </template>
                    </div>
                    <div class="relative mt-1 h-3 text-[11px] leading-none text-ink-muted">
                        <span v-for="(point, index) in props.points" :key="point.key" class="absolute top-0 whitespace-nowrap" :class="labelClass(index)" :style="{ left: `${along(index)}%` }" data-test="chart-label">{{ point.label }}</span>
                    </div>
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
                            <th scope="row">{{ rowName(point) }}</th>
                            <td v-for="line in lines" :key="line.item.key">{{ cell(line.values[index] ?? null) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </template>
    </figure>
</template>
