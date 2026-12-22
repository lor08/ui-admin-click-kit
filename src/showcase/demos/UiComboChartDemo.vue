<script setup lang="ts">
import UiComboChart from '../../ui/UiComboChart.vue';
import type { UiComboChartPoint, UiComboChartSeries } from '../../ui/chart';
import { useTrans } from '../words';
import { computed } from 'vue';

const t = useTrans();

// Thirty days of a cabinet: spend wavers, the CA counts follow it, the last day is still filling.
const points = computed((): UiComboChartPoint[] =>
    Array.from({ length: 30 }, (_, index) => {
        const day = index + 1;
        const spend = 180 + Math.round(60 * Math.sin(day / 4)) + day * 2;
        const quality = 2 + (day % 5);
        const anyway = day % 3 === 0 ? 1 : 0;

        return {
            key: `d${day}`,
            label: `11-${String(day).padStart(2, '0')}`,
            hint: t('ui_kit.samples.combo_day', { day }),
            partial: day === 30,
            values: { spend, cpa: Math.round(spend / (quality + anyway)), quality, anyway, converted: Math.floor(quality / 2) },
        };
    }),
);

const series = computed((): UiComboChartSeries[] => [
    { key: 'spend', label: t('ui_kit.samples.combo_spend'), kind: 'line', color: 1, smooth: true, area: true },
    { key: 'cpa', label: t('ui_kit.samples.combo_cpa'), kind: 'line', color: 2, smooth: true, dashed: true },
    { key: 'quality', label: t('ui_kit.samples.combo_quality'), kind: 'bar', axis: 'right', color: 6, stack: 'google' },
    { key: 'anyway', label: t('ui_kit.samples.combo_anyway'), kind: 'bar', axis: 'right', color: 9, stack: 'google' },
    { key: 'converted', label: t('ui_kit.samples.combo_converted'), kind: 'bar', axis: 'right', color: 4 },
]);

const money = (value: number): string => `$${Math.round(value)}`;
</script>

<template>
    <UiComboChart
        :label="t('ui_kit.samples.combo_label')"
        :series="series"
        :points="points"
        :axes="{ left: { label: t('ui_kit.samples.combo_money'), format: money }, right: { label: t('ui_kit.samples.combo_count') } }"
        :bands="[
            { from: 'd30', to: 'd30', label: t('ui_kit.samples.combo_today') },
            { from: 'd10', to: 'd18', tone: 'success' },
        ]"
        :markers="[
            { key: 'd10', label: t('ui_kit.samples.combo_start'), tone: 'brand', dashed: true },
            { key: 'd18', label: t('ui_kit.samples.combo_end'), tone: 'success' },
        ]"
        :label-stride="7"
    />
</template>
