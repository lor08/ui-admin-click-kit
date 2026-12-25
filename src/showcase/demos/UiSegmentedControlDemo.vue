<script setup lang="ts">
import UiSegmentedControl from '../../ui/UiSegmentedControl.vue';
import { useTrans } from '../words';
import { ref } from 'vue';

const t = useTrans();
const view = ref('board');
const grain = ref('week');
const breakdown = ref('day');
</script>

<template>
    <div class="flex flex-wrap items-center gap-4">
        <UiSegmentedControl
            v-model="view"
            :label="t('ui_kit.samples.view')"
            :options="[
                { value: 'board', label: t('ui_kit.samples.view_board') },
                { value: 'list', label: t('ui_kit.samples.view_list') },
            ]"
        />
        <UiSegmentedControl
            v-model="grain"
            size="md"
            :label="t('ui_kit.samples.view')"
            :options="[
                { value: 'day', label: t('ui_kit.samples.grain_day') },
                { value: 'week', label: t('ui_kit.samples.grain_week') },
                { value: 'month', label: t('ui_kit.samples.grain_month'), disabled: true },
            ]"
        />
        <UiSegmentedControl
            v-model="breakdown"
            tone="neutral"
            :label="t('ui_kit.samples.view')"
            :options="[
                { value: 'day', label: t('ui_kit.samples.grain_day') },
                { value: 'week', label: t('ui_kit.samples.grain_week') },
                { value: 'month', label: t('ui_kit.samples.grain_month') },
            ]"
        />
    </div>
</template>
