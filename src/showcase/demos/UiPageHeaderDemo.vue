<script setup lang="ts">
import UiButton from '../../ui/UiButton.vue';
import UiDropdown from '../../ui/UiDropdown.vue';
import UiDropdownItem from '../../ui/UiDropdownItem.vue';
import UiIconButton from '../../ui/UiIconButton.vue';
import UiPageHeader from '../../ui/UiPageHeader.vue';
import { useTrans } from '../words';
import { ChevronDown, Plus } from '@lucide/vue';
import { ref } from 'vue';

const t = useTrans();
const people = ['Jane Doe', 'John Roe', 'Alex Poe'];
const person = ref('Jane Doe');
</script>

<template>
    <UiPageHeader :title="t('ui_kit.samples.page_title')" :lead="t('ui_kit.samples.page_lead')" :breadcrumbs="[{ label: t('ui_kit.samples.crumb_people'), href: '/people' }, { label: t('ui_kit.samples.crumb_person'), href: '/people' }, { label: t('ui_kit.samples.crumb_merge') }]" class="mb-0">
        <template #actions>
            <UiButton variant="secondary">{{ t('ui_kit.samples.export') }}</UiButton>
            <UiButton><template #icon><Plus class="h-4 w-4" /></template>{{ t('ui_kit.samples.invite') }}</UiButton>
        </template>
    </UiPageHeader>
    <UiPageHeader
        :title="t('ui_kit.samples.crumb_merge')"
        :breadcrumbs="[{ label: t('ui_kit.samples.crumb_people'), href: '/people' }, { label: person, href: '/people', key: 'person' }, { label: t('ui_kit.samples.crumb_merge') }]"
        class="mt-6 mb-0"
    >
        <template #crumb-person>
            <UiDropdown align="start" max-height="12rem">
                <template #trigger><UiIconButton :label="t('ui_kit.samples.crumb_switch')" size="sm"><ChevronDown /></UiIconButton></template>
                <UiDropdownItem v-for="name in people" :key="name" :active="name === person" @select="person = name">{{ name }}</UiDropdownItem>
            </UiDropdown>
        </template>
    </UiPageHeader>
</template>
