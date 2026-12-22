<script setup lang="ts">
import UiText from '../../ui/UiText.vue';
import { useTrans } from '../words';

const t = useTrans();
</script>

<template>
    <div class="space-y-2">
        <p>{{ t('ui_kit.samples.name') }}: Jane Doe <UiText>({{ t('ui_kit.samples.primary') }})</UiText></p>
        <p>{{ t('ui_kit.samples.last_sign_in') }}: <UiText tone="subtle">{{ t('ui_kit.samples.never') }}</UiText></p>
        <p>{{ t('ui_kit.samples.roles') }}: <UiText mono size="xs">projects.view</UiText></p>
        <div class="max-w-28 space-y-1">
            <UiText mono block>+1 (415) 555-0170</UiText>
            <UiText mono nowrap block>+1 (415) 555-0170</UiText>
            <UiText mono nowrap block size="13">+1 (415) 555-0170</UiText>
        </div>
        <p>
            <UiText tone="success">{{ t('ui_kit.samples.text_up') }}</UiText> ·
            <UiText tone="warning">{{ t('ui_kit.samples.text_held') }}</UiText> ·
            <UiText tone="danger">{{ t('ui_kit.samples.text_down') }}</UiText>
        </p>
        <UiText block>{{ t('ui_kit.samples.roles_hint') }}</UiText>
        <UiText block size="xs" icon="info">{{ t('ui_kit.samples.note_applies_now') }}</UiText>
        <UiText block tone="warning" icon="warning">{{ t('ui_kit.samples.text_held') }}</UiText>
    </div>
</template>
