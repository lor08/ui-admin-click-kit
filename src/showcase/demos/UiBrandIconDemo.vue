<script setup lang="ts">
import UiBrandIcon from '../../ui/UiBrandIcon.vue';
import UiButton from '../../ui/UiButton.vue';
import { useTrans } from '../words';

const t = useTrans();
</script>

<template>
    <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-2">
            <UiButton variant="secondary"><template #icon><UiBrandIcon name="google" /></template>{{ t('ui_kit.samples.login_google') }}</UiButton>
            <UiButton variant="secondary" size="sm"><template #icon><UiBrandIcon name="google" size="sm" /></template>{{ t('ui_kit.samples.login_google') }}</UiButton>
        </div>
        <div class="flex items-center gap-3">
            <UiBrandIcon name="google" size="sm" />
            <UiBrandIcon name="google" size="md" />
            <UiBrandIcon name="google" size="lg" />
        </div>
    </div>
</template>
