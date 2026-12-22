<script setup lang="ts">
import UiButton from '../../ui/UiButton.vue';
import UiCard from '../../ui/UiCard.vue';
import { useTrans } from '../words';

const t = useTrans();
</script>

<template>
    <UiCard :title="t('ui_kit.samples.card_title')" :lead="t('ui_kit.samples.card_lead')">
        <template #actions><UiButton size="sm" variant="secondary">{{ t('ui_kit.samples.edit') }}</UiButton></template>
        <p class="text-sm text-ink">{{ t('ui_kit.samples.card_body') }}</p>
        <template #footer><p class="text-xs text-ink-muted">{{ t('ui_kit.samples.card_footer') }}</p></template>
    </UiCard>
    <div class="mt-4 grid gap-3 sm:grid-cols-3">
        <UiCard tone="success" padding="sm"><p class="text-sm text-ink">{{ t('ui_kit.samples.card_ready') }}</p></UiCard>
        <UiCard tone="warning" padding="sm"><p class="text-sm text-ink">{{ t('ui_kit.samples.card_held') }}</p></UiCard>
        <UiCard tone="danger" padding="sm"><p class="text-sm text-ink">{{ t('ui_kit.samples.card_blocked') }}</p></UiCard>
    </div>
</template>
