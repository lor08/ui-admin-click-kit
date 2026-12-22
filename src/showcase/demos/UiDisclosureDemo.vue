<script setup lang="ts">
import UiBadge from '../../ui/UiBadge.vue';
import UiButton from '../../ui/UiButton.vue';
import UiDisclosure from '../../ui/UiDisclosure.vue';
import UiTable from '../../ui/UiTable.vue';
import { useTrans } from '../words';
import { ref } from 'vue';

const t = useTrans();

const columns = [
    { key: 'day', label: t('ui_kit.samples.done_day') },
    { key: 'jane', label: 'Jane Doe', align: 'right' as const },
    { key: 'john', label: 'John Roe', align: 'right' as const },
    { key: 'total', label: t('ui_kit.samples.done_total'), align: 'right' as const },
];

const opened = ref(false);

const rows = [
    { day: '11/10/2026', jane: 3, john: 1, total: 4 },
    { day: '11/09/2026', jane: 2, john: '', total: 2 },
];
</script>

<template>
    <div class="space-y-4">
        <UiDisclosure :title="t('ui_kit.samples.done_by_day')" :lead="t('ui_kit.samples.done_by_day_lead')">
            <template #meta><UiBadge tone="brand">6</UiBadge></template>
            <UiTable :columns="columns" :rows="rows" row-key="day" dense />
        </UiDisclosure>
        <UiButton variant="link" size="sm" @click="opened = !opened">{{ t('ui_kit.samples.disclosure_toggle') }}</UiButton>
        <UiDisclosure v-model:open="opened" :title="t('ui_kit.samples.done_by_day')">
            <UiTable :columns="columns" :rows="rows" row-key="day" dense />
        </UiDisclosure>
        <UiDisclosure :title="t('ui_kit.samples.done_by_day')" default-open>
            <UiTable :columns="columns" :rows="rows" row-key="day" dense />
        </UiDisclosure>
    </div>
</template>
