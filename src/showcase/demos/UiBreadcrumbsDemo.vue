<script setup lang="ts">
import UiBreadcrumbs from '../../ui/UiBreadcrumbs.vue';
import { useTrans } from '../words';

const t = useTrans();
</script>

<template>
    <div class="space-y-3">
        <UiBreadcrumbs :items="[{ label: t('ui_kit.samples.crumb_people'), href: '/people' }, { label: t('ui_kit.samples.crumb_person'), href: '/people' }, { label: t('ui_kit.samples.crumb_merge') }]" />
        <UiBreadcrumbs
            :items="[
                { label: t('ui_kit.samples.crumb_google'), href: '#google' },
                { label: t('ui_kit.samples.crumb_cabinet'), href: '#cabinet', maxWidth: '280px' },
                { label: t('ui_kit.samples.crumb_campaign'), maxWidth: '260px' },
            ]"
        />
    </div>
</template>
