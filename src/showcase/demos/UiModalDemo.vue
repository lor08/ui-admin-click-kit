<script setup lang="ts">
import UiBadge from '../../ui/UiBadge.vue';
import UiButton from '../../ui/UiButton.vue';
import UiInput from '../../ui/UiInput.vue';
import UiModal from '../../ui/UiModal.vue';
import { useTrans } from '../words';
import { ref } from 'vue';

const t = useTrans();
const size = ref<'sm' | 'md' | 'lg' | '2xl' | null>(null);
const value = ref('');
const confirming = ref(false);
</script>

<template>
    <div class="flex flex-wrap gap-2">
        <UiButton variant="secondary" @click="size = 'sm'">{{ t('ui_kit.samples.modal_sm') }}</UiButton>
        <UiButton variant="secondary" @click="size = 'md'">{{ t('ui_kit.samples.modal_md') }}</UiButton>
        <UiButton variant="secondary" @click="size = 'lg'">{{ t('ui_kit.samples.modal_lg') }}</UiButton>
        <UiButton variant="secondary" @click="size = '2xl'">{{ t('ui_kit.samples.modal_2xl') }}</UiButton>
        <UiButton variant="secondary" @click="confirming = true">{{ t('ui_kit.samples.modal_warning') }}</UiButton>
    </div>
    <UiModal :open="size !== null" :title="t('ui_kit.samples.modal_title')" :description="t('ui_kit.samples.modal_description')" :size="size ?? 'md'" @close="size = null">
        <template v-if="size === '2xl'" #meta>
            <UiBadge tone="brand">{{ t('ui_kit.samples.modal_badge') }}</UiBadge>
            <UiBadge tone="success">{{ t('ui_kit.samples.status_active') }}</UiBadge>
        </template>
        <UiInput v-model="value" :label="t('ui_kit.samples.phone')" :placeholder="t('ui_kit.samples.phone_placeholder')" />
        <template #footer>
            <UiButton variant="secondary" @click="size = null">{{ t('ui_kit.samples.cancel') }}</UiButton>
            <UiButton @click="size = null">{{ t('ui_kit.samples.save') }}</UiButton>
        </template>
    </UiModal>
    <UiModal :open="confirming" :title="t('ui_kit.samples.modal_warning_title')" icon="warning" size="sm" @close="confirming = false">
        {{ t('ui_kit.samples.modal_warning_body') }}
        <template #footer>
            <UiButton variant="secondary" @click="confirming = false">{{ t('ui_kit.samples.cancel') }}</UiButton>
            <UiButton variant="danger" @click="confirming = false">{{ t('ui_kit.samples.modal_warning_confirm') }}</UiButton>
        </template>
    </UiModal>
</template>
