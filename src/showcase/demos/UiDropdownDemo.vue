<script setup lang="ts">
import UiButton from '../../ui/UiButton.vue';
import UiDropdown from '../../ui/UiDropdown.vue';
import UiDropdownItem from '../../ui/UiDropdownItem.vue';
import UiDropdownSeparator from '../../ui/UiDropdownSeparator.vue';
import { useToast } from '../../ui/toast';
import { useTrans } from '../words';
import { ChevronDown, Key, LogOut, User } from '@lucide/vue';
import { ref } from 'vue';

const t = useTrans();
const toast = useToast();
const campaigns = ['AA | EB | Concord', 'AA | LA | Woodland Hills', 'AA | SF | Daly City', 'AA | SD | Chula Vista', 'AA | OC | Orange', 'AA | PS | Palm Springs', 'AA | SAC | Elk Grove', 'AA | SJ | Campbell', 'AA | LA | Pasadena', 'AA | LA | Glendale'];
const campaign = ref('AA | LA | Woodland Hills');
const pickerOpen = ref(false);
</script>

<template>
    <div class="flex flex-wrap gap-3">
        <UiDropdown align="start">
            <template #trigger>
                <UiButton variant="secondary">{{ t('ui_kit.samples.more') }}<template #trailing><ChevronDown class="h-4 w-4" /></template></UiButton>
            </template>
            <UiDropdownItem href="/profile"><template #icon><User /></template>{{ t('ui_kit.samples.menu_profile') }}</UiDropdownItem>
            <UiDropdownItem disabled><template #icon><Key /></template>{{ t('ui_kit.samples.menu_tokens') }}</UiDropdownItem>
            <UiDropdownSeparator />
            <UiDropdownItem tone="danger" @select="toast.info(t('ui_kit.samples.menu_sign_out'))"><template #icon><LogOut /></template>{{ t('ui_kit.samples.menu_sign_out') }}</UiDropdownItem>
        </UiDropdown>
        <UiDropdown v-model:open="pickerOpen" align="start" max-height="14rem">
            <template #trigger>
                <UiButton variant="secondary">{{ campaign }}<template #trailing><ChevronDown class="h-4 w-4" /></template></UiButton>
            </template>
            <UiDropdownItem v-for="name in campaigns" :key="name" :active="name === campaign" @select="campaign = name">{{ name }}</UiDropdownItem>
        </UiDropdown>
    </div>
</template>
