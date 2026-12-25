import type { Tone } from './styles';

/** One stacked part of every bar: a measure with its name and its tone. */
export interface UiBarChartSeries {
    key: string;
    label: string;
    tone: Tone;
}

/** One bar: a day, a team. `values` maps a series key to its amount; a missing key is zero. */
export interface UiBarChartRow {
    key: string;
    label: string;
    values: Record<string, number>;
    /** A longer name for the tooltip (the full date under a day number). */
    hint?: string;
}

/** The fill of a mark per tone, from the chart tokens of base.css. */
export const chartFills: Record<Tone, string> = {
    neutral: 'bg-chart-neutral',
    brand: 'bg-chart-brand',
    success: 'bg-chart-success',
    warning: 'bg-chart-warning',
    danger: 'bg-chart-danger',
    info: 'bg-chart-info',
    purple: 'bg-chart-purple',
};

export function rowTotal(row: UiBarChartRow, series: UiBarChartSeries[]): number {
    return series.reduce((sum, item) => sum + Math.max(0, row.values[item.key] ?? 0), 0);
}

/**
 * Round axis ticks from `min` (zero unless a value falls below it) to at
 * least `max`: a step of 1, 2 or 5 times a power of ten, about `steps`
 * steps over the whole span, never a fraction of a count. Zero is always
 * one of the ticks.
 */
export function niceTicks(max: number, steps = 4, min = 0): number[] {
    const top = Math.max(0, max);
    const bottom = Math.min(0, min);
    if (top === bottom) {
        return [0];
    }
    const raw = (top - bottom) / steps;
    const power = 10 ** Math.floor(Math.log10(raw));
    const step = Math.max(1, [1, 2, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= raw) ?? 10 * power);
    const first = Math.floor(bottom / step);
    const last = Math.ceil(top / step);

    // `|| 0` turns the -0 of a step times zero into a plain zero.
    return Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step || 0);
}

/** Every how many columns a label is printed so that at most `room` labels fit. */
export function labelEvery(count: number, room: number): number {
    return Math.max(1, Math.ceil(count / room));
}

/** One line of a UiLineChart: a measure with its name, its tone and how it is drawn. */
export interface UiLineChartSeries {
    key: string;
    label: string;
    tone: Tone;
    /** A dashed line: a forecast, a plan, anything not yet real. */
    dashed?: boolean;
    /** A soft fill between the line and zero. */
    area?: boolean;
}

/**
 * One place along the x axis, shared by every series: a day, a month.
 * `values` maps a series key to its amount; a missing key or `null` is a
 * gap in that line (the history ends today, the forecast starts today).
 */
export interface UiLineChartPoint {
    key: string;
    label: string;
    values: Record<string, number | null>;
    /** A longer name for the tooltip and the table (the full date under a day number). */
    hint?: string;
}

/** A horizontal line across the plot at a value: a threshold, a goal, zero. */
export interface UiLineChartReference {
    value: number;
    label: string;
    tone?: Tone;
}

/** A vertical line at one point of the x axis: today. */
export interface UiLineChartMarker {
    key: string;
    label: string;
}

/** The stroke of a line per tone. */
export const chartStrokes: Record<Tone, string> = {
    neutral: 'stroke-chart-neutral',
    brand: 'stroke-chart-brand',
    success: 'stroke-chart-success',
    warning: 'stroke-chart-warning',
    danger: 'stroke-chart-danger',
    info: 'stroke-chart-info',
    purple: 'stroke-chart-purple',
};

/** The soft fill under a line per tone. */
export const chartAreas: Record<Tone, string> = {
    neutral: 'fill-chart-neutral/15',
    brand: 'fill-chart-brand/15',
    success: 'fill-chart-success/15',
    warning: 'fill-chart-warning/15',
    danger: 'fill-chart-danger/15',
    info: 'fill-chart-info/15',
    purple: 'fill-chart-purple/15',
};

/** The rule of a reference line per tone. */
export const chartRules: Record<Tone, string> = {
    neutral: 'border-chart-neutral',
    brand: 'border-chart-brand',
    success: 'border-chart-success',
    warning: 'border-chart-warning',
    danger: 'border-chart-danger',
    info: 'border-chart-info',
    purple: 'border-chart-purple',
};

/** The value of a series at a point, `null` where the line has a gap. */
export function pointValue(point: UiLineChartPoint, series: UiLineChartSeries): number | null {
    const value = point.values[series.key];

    return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** The unbroken stretches of a line: the indexes of consecutive points that have a value. */
export function lineRuns(values: (number | null)[]): number[][] {
    const runs: number[][] = [];
    let current: number[] = [];

    values.forEach((value, index) => {
        if (value === null) {
            current = [];

            return;
        }
        if (current.length === 0) {
            runs.push(current);
        }
        current.push(index);
    });

    return runs;
}

/** The ten colours of a UiComboChart's series beyond the tones, by number (1 to 10). */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const seriesFills: Record<ChartColor, string> = {
    1: 'bg-chart-series-1',
    2: 'bg-chart-series-2',
    3: 'bg-chart-series-3',
    4: 'bg-chart-series-4',
    5: 'bg-chart-series-5',
    6: 'bg-chart-series-6',
    7: 'bg-chart-series-7',
    8: 'bg-chart-series-8',
    9: 'bg-chart-series-9',
    10: 'bg-chart-series-10',
};

export const seriesStrokes: Record<ChartColor, string> = {
    1: 'stroke-chart-series-1',
    2: 'stroke-chart-series-2',
    3: 'stroke-chart-series-3',
    4: 'stroke-chart-series-4',
    5: 'stroke-chart-series-5',
    6: 'stroke-chart-series-6',
    7: 'stroke-chart-series-7',
    8: 'stroke-chart-series-8',
    9: 'stroke-chart-series-9',
    10: 'stroke-chart-series-10',
};

export const seriesAreas: Record<ChartColor, string> = {
    1: 'fill-chart-series-1/15',
    2: 'fill-chart-series-2/15',
    3: 'fill-chart-series-3/15',
    4: 'fill-chart-series-4/15',
    5: 'fill-chart-series-5/15',
    6: 'fill-chart-series-6/15',
    7: 'fill-chart-series-7/15',
    8: 'fill-chart-series-8/15',
    9: 'fill-chart-series-9/15',
    10: 'fill-chart-series-10/15',
};

/** The tinted ground of a band of a UiComboChart per tone: a span of time to see at a glance. */
export const chartBands: Record<Tone, string> = {
    neutral: 'bg-chart-neutral/15',
    brand: 'bg-chart-brand/15',
    success: 'bg-chart-success/15',
    warning: 'bg-chart-warning/15',
    danger: 'bg-chart-danger/15',
    info: 'bg-chart-info/15',
    purple: 'bg-chart-purple/15',
};

/** One measure of a UiComboChart: a line or a bar, on the left scale or the right one. */
export interface UiComboChartSeries {
    key: string;
    label: string;
    kind: 'line' | 'bar';
    /** A tone, or `color`, one of ten numbered colours for more series than the tones tell apart. */
    tone?: Tone;
    color?: ChartColor;
    /**
     * The scale the series reads against; `right` opens a second scale on the right (counts beside money),
     * `outer` a third one right of it (a ratio beside money and counts, as Click's ECharts offsets a third axis).
     */
    axis?: 'left' | 'right' | 'outer';
    /** Bars with the same stack pile up in one column; bars without one stand side by side. */
    stack?: string;
    /** Lines: dashed (a plan, a second measure of the same thing), filled to zero, curved through the points. */
    dashed?: boolean;
    area?: boolean;
    smooth?: boolean;
}

/** One bucket of the x axis; `partial` marks one still filling (today), whose bars are drawn faded. */
export interface UiComboChartPoint extends UiLineChartPoint {
    partial?: boolean;
}

/** A scale of a UiComboChart: its name over it and how its numbers read. */
export interface UiComboChartAxis {
    label?: string;
    format?: (value: number) => string;
}

/** A shaded span of buckets, `from` to `to` (keys of points, both included): today's bucket, a hypothesis that ran. */
export interface UiComboChartBand {
    from: string;
    to: string;
    label?: string;
    tone?: Tone;
}

/** A vertical line at a bucket: the start or the end of something. */
export interface UiComboChartMarker {
    key: string;
    label: string;
    tone?: Tone;
    dashed?: boolean;
}

/**
 * A path through points of the 0..100 box, straight or curved. The curve
 * passes through every point, its control points kept between the
 * heights of the two points they join so it never swings past them.
 */
export function chartPath(points: [number, number][], smooth: boolean): string {
    const [first, ...rest] = points;
    if (first === undefined) {
        return '';
    }
    if (!smooth || points.length < 3) {
        return `M${points.map(([x, y]) => `${x} ${y}`).join('L')}`;
    }
    const clamp = (value: number, a: number, b: number): number => Math.min(Math.max(value, Math.min(a, b)), Math.max(a, b));
    let path = `M${first[0]} ${first[1]}`;
    rest.forEach((point, index) => {
        const from = points[index]!;
        const before = points[index - 1] ?? from;
        const after = points[index + 2] ?? point;
        const c1x = from[0] + (point[0] - before[0]) / 6;
        const c1y = clamp(from[1] + (point[1] - before[1]) / 6, from[1], point[1]);
        const c2x = point[0] - (after[0] - from[0]) / 6;
        const c2y = clamp(point[1] - (after[1] - from[1]) / 6, from[1], point[1]);
        path += `C${c1x} ${c1y} ${c2x} ${c2y} ${point[0]} ${point[1]}`;
    });

    return path;
}
