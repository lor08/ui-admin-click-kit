<script setup lang="ts">
import UiChipGroup, { type UiChipOption } from '../../ui/UiChipGroup.vue';
import { useTrans } from '../words';
import { ref } from 'vue';

const t = useTrans();
const type = ref<string | null>('low');
const types = [
    { value: 'low', label: t('ui_kit.samples.chip_low') },
    { value: 'normal', label: t('ui_kit.samples.chip_normal') },
    { value: 'high', label: t('ui_kit.samples.chip_high') },
    { value: 'frozen', label: t('ui_kit.samples.chip_frozen'), disabled: true },
];
const grain = ref<string | null>('week');
const grains = ['day', 'week', 'month'].map((value) => ({ value, label: t(`ui_kit.samples.grain_${value}`) }));
const property = ref<string | null>('unmapped');
const properties: UiChipOption[] = [
    { value: 'all', label: t('ui_kit.samples.chip_property_all') },
    { value: 'seattle', label: t('ui_kit.samples.chip_property_seattle') },
    { value: 'tacoma', label: t('ui_kit.samples.chip_property_tacoma') },
    { value: 'unmapped', label: t('ui_kit.samples.chip_property_none'), warn: true },
];
</script>

<template>
    <div class="space-y-6">
        <UiChipGroup v-model="type" :label="t('ui_kit.samples.chip_priority')" :hint="t('ui_kit.samples.chip_type_hint')" :options="types" />
        <UiChipGroup v-model="type" :options="types" :error="t('ui_kit.samples.team_error')" />
        <UiChipGroup v-model="grain" :options="grains" tone="neutral" mandatory />
        <UiChipGroup v-model="property" :options="properties" tone="neutral" mandatory />
        <UiChipGroup v-model="property" :options="properties" tone="neutral" flat mandatory />
    </div>
</template>
