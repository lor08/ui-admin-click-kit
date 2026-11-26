<script setup lang="ts">
import { sampleBalanceDays, sampleSavingsMonths, sampleToday } from './samples';
import UiCheckbox from '../../ui/UiCheckbox.vue';
import UiLineChart from '../../ui/UiLineChart.vue';
import type { UiLineChartSeries } from '../../ui/chart';
import { kitLocale } from '../../ui/kit';
import { useTrans } from '../words';
import { computed, ref } from 'vue';

const t = useTrans();
const empty = ref(false);

const balance: UiLineChartSeries[] = [
    { key: 'balance', label: t('ui_kit.samples.line_balance'), tone: 'brand', area: true },
    { key: 'plan', label: t('ui_kit.samples.line_plan'), tone: 'brand', dashed: true },
];
const savings: UiLineChartSeries[] = [{ key: 'saved', label: t('ui_kit.samples.line_saved'), tone: 'success', area: true }];

const money = (value: number): string => new Intl.NumberFormat(kitLocale(), { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value);

const days = computed(() => (empty.value ? [] : sampleBalanceDays));
const months = computed(() => (empty.value ? [] : sampleSavingsMonths));
</script>

<template>
    <div class="mb-3"><UiCheckbox v-model="empty" :label="t('ui_kit.samples.toggle_empty')" /></div>
    <div class="grid gap-8">
        <UiLineChart
            :label="t('ui_kit.samples.line_by_day')"
            :series="balance"
            :points="days"
            :references="[{ value: 30000, label: t('ui_kit.samples.line_cushion'), tone: 'warning' }]"
            :marker="{ key: sampleToday, label: t('ui_kit.samples.line_today') }"
            :format="money"
            :empty="t('ui_kit.samples.line_empty')"
        />
        <UiLineChart :label="t('ui_kit.samples.line_by_month')" :series="savings" :points="months" :format="money" :height="160" :empty="t('ui_kit.samples.line_empty')" />
    </div>
</template>
