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
