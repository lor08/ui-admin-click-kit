<script setup lang="ts">
import UiButton from '../../ui/UiButton.vue';
import UiText from '../../ui/UiText.vue';
import { useTrans } from '../words';
import { Pencil, Plus, Trash2 } from '@lucide/vue';

const t = useTrans();
</script>

<template>
    <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-2">
            <UiButton>{{ t('ui_kit.samples.save') }}</UiButton>
            <UiButton variant="secondary">{{ t('ui_kit.samples.cancel') }}</UiButton>
            <UiButton variant="danger">{{ t('ui_kit.samples.delete') }}</UiButton>
            <UiButton variant="warning">{{ t('ui_kit.samples.send_anyway') }}</UiButton>
            <UiButton variant="warning-outline">{{ t('ui_kit.samples.held') }}</UiButton>
            <UiButton variant="ghost">{{ t('ui_kit.samples.more') }}</UiButton>
            <UiButton variant="link">{{ t('ui_kit.samples.open') }}</UiButton>
        </div>
        <div class="flex flex-wrap items-center gap-2">
            <UiButton size="sm">sm</UiButton>
            <UiButton size="md">md</UiButton>
            <UiButton size="lg">lg</UiButton>
            <UiButton loading>{{ t('ui_kit.samples.loading') }}</UiButton>
            <UiButton disabled>{{ t('ui_kit.samples.disabled') }}</UiButton>
        </div>
        <div class="flex flex-wrap items-center gap-2">
            <UiButton><template #icon><Plus class="h-4 w-4" /></template>{{ t('ui_kit.samples.new_project') }}</UiButton>
            <UiButton variant="secondary"><template #icon><Pencil class="h-4 w-4" /></template>{{ t('ui_kit.samples.edit') }}</UiButton>
            <UiButton variant="danger" size="sm"><template #icon><Trash2 class="h-4 w-4" /></template>{{ t('ui_kit.samples.delete') }}</UiButton>
            <UiButton href="/people" variant="secondary">href</UiButton>
        </div>
        <div class="flex flex-wrap gap-8">
            <div class="grid justify-items-start gap-1">
                <UiText size="xs">{{ t('ui_kit.samples.button_flush_cell') }}</UiText>
                <UiButton variant="link" size="sm" flush>CA-1042</UiButton>
            </div>
            <div class="grid justify-items-start gap-1">
                <UiText size="xs">{{ t('ui_kit.samples.phone') }}</UiText>
                <UiButton variant="link" size="sm" flush mono>(415) 555-0170</UiButton>
            </div>
            <div class="grid justify-items-start gap-1">
                <UiText size="xs">{{ t('ui_kit.samples.button_flush_cell') }}</UiText>
                <UiButton variant="link" size="sm">CA-1042</UiButton>
            </div>
            <div class="grid justify-items-start gap-1">
                <UiText size="xs">{{ t('ui_kit.samples.button_semibold_id') }}</UiText>
                <UiButton variant="link" size="sm" flush mono semibold>HYP-0042</UiButton>
            </div>
            <div class="grid justify-items-start gap-1">
                <UiText size="xs">{{ t('ui_kit.samples.button_inherit_cell') }}</UiText>
                <span class="text-sm text-ink"><UiButton variant="link" flush inherit>42</UiButton> / <span class="font-semibold"><UiButton variant="link" flush inherit>7</UiButton></span></span>
            </div>
            <div class="grid justify-items-start gap-1">
                <UiText size="xs">{{ t('ui_kit.samples.button_quiet_beside') }}</UiText>
                <span class="flex items-center gap-2">
                    <UiButton variant="secondary" size="sm">{{ t('ui_kit.samples.button_quiet_open') }}</UiButton>
                    <UiButton variant="link" size="sm" muted tight>{{ t('ui_kit.samples.button_quiet_clear') }}</UiButton>
                </span>
            </div>
        </div>
        <UiButton variant="secondary" block>{{ t('ui_kit.samples.block') }}</UiButton>
    </div>
</template>
