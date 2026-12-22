<script setup lang="ts">
import UiBoard, { type UiBoardColumn } from '../../ui/UiBoard.vue';
import UiText from '../../ui/UiText.vue';
import { useToast } from '../../ui/toast';
import { useTrans } from '../words';
import { computed, ref } from 'vue';

interface Card {
    id: string;
    title: string;
    status: string;
}

const t = useTrans();
const toast = useToast();

const cards = ref<Card[]>([
    { id: 'H-12', title: t('ui_kit.samples.board_card_bids'), status: 'idea' },
    { id: 'H-14', title: t('ui_kit.samples.board_card_zips'), status: 'idea' },
    { id: 'H-9', title: t('ui_kit.samples.board_card_calls'), status: 'running' },
]);

const statuses = [
    { key: 'idea', label: t('ui_kit.samples.board_idea') },
    { key: 'running', label: t('ui_kit.samples.board_running'), tone: 'info' as const },
    { key: 'ended', label: t('ui_kit.samples.board_ended'), tone: 'success' as const },
];

const columns = computed((): UiBoardColumn<Card>[] => statuses.map((status) => ({ ...status, items: cards.value.filter((card) => card.status === status.key) })));

function move(card: Card, to: string): void {
    cards.value = cards.value.map((each) => (each.id === card.id ? { ...each, status: to } : each));
}
</script>

<template>
    <UiBoard :columns="columns" item-key="id" movable :item-label="(card) => card.id" @open="(card) => toast.info(card.title)" @move="move">
        <template #card="{ item }">
            <UiText tone="info" size="xs" mono block>{{ item.id }}</UiText>
            <UiText tone="default" block>{{ item.title }}</UiText>
        </template>
    </UiBoard>
</template>
