<script setup lang="ts">
import UiPhoneInput from '../../ui/UiPhoneInput.vue';
import { useTrans } from '../words';
import { ref } from 'vue';

const t = useTrans();
const phone = ref('+1213555');
</script>

<template>
    <div class="grid max-w-md gap-4">
        <UiPhoneInput v-model="phone" :label="t('ui_kit.samples.phone')" :hint="phone" />
    </div>
</template>
