<script setup lang="ts" generic="T extends object">
import UiBadge from './UiBadge.vue';
import { useTrans } from './kit';
import type { Tone } from './styles';
import { ref, shallowRef } from 'vue';

export interface UiBoardColumn<T> {
    key: string;
    label: string;
    /** The tone of the column's badge: the state its cards are in. */
    tone?: Tone;
    items: T[];
}

/**
 * Columns of cards side by side, one column per state, as Click's board of
 * hypotheses: the head names the state in a badge with the count, a card
 * opens on a click (`open`). With `movable` a card is dragged into another
 * column, or moved one column with the left and right arrows while it has
 * the focus, and the parent gets `move` and changes the columns itself.
 * The board scrolls sideways; a long column scrolls on its own.
 */
const props = withDefaults(
    defineProps<{
        columns: UiBoardColumn<T>[];
        /** The field that identifies a card. */
        itemKey: string;
        movable?: boolean;
        /** A card whose move is under way: greyed and not clickable. */
        busy?: (item: T) => boolean;
        /** The name of a card for its label to a screen reader; the key without it. */
        itemLabel?: (item: T) => string;
        /** What an empty column says; the kit's word without it. */
        empty?: string;
    }>(),
    { movable: false, busy: undefined, itemLabel: undefined, empty: undefined },
);

const emit = defineEmits<{ open: [item: T]; move: [item: T, to: string] }>();

defineSlots<{ card(props: { item: T; column: UiBoardColumn<T> }): unknown }>();

const t = useTrans();

const keyOf = (item: T): string => String((item as Record<string, unknown>)[props.itemKey]);

const dragged = shallowRef<{ item: T; from: string } | null>(null);
const over = ref<string | null>(null);

function dragStart(item: T, from: string, event: DragEvent): void {
    if (!props.movable || props.busy?.(item)) {
        event.preventDefault();

        return;
    }
    dragged.value = { item, from };
    if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move';
        // Firefox starts a drag only with data set.
        event.dataTransfer.setData('text/plain', keyOf(item));
    }
}

function dragOver(column: string, event: DragEvent): void {
    if (dragged.value === null) {
        return;
    }
    event.preventDefault();
    over.value = column;
}

function dragLeave(column: string): void {
    if (over.value === column) {
        over.value = null;
    }
}

function drop(column: string, event: DragEvent): void {
    event.preventDefault();
    const moving = dragged.value;
    dragEnd();
    if (moving !== null && moving.from !== column) {
        emit('move', moving.item, column);
    }
}

function dragEnd(): void {
    dragged.value = null;
    over.value = null;
}

/** An arrow key moves the card to the neighbouring column. */
function moveByKey(item: T, from: string, delta: number): void {
    if (!props.movable || props.busy?.(item)) {
        return;
    }
    const index = props.columns.findIndex((column) => column.key === from);
    const target = props.columns[index + delta];
    if (target) {
        emit('move', item, target.key);
    }
}

const moveHint = (item: T, column: UiBoardColumn<T>): string => t('ui.board.move', { card: props.itemLabel?.(item) ?? keyOf(item), column: column.label });
</script>

<template>
    <div class="flex min-h-[26rem] gap-3 overflow-x-auto pb-2" data-test="board">
        <section
            v-for="column in props.columns"
            :key="column.key"
            class="flex max-h-[70vh] w-60 shrink-0 flex-col rounded-card border bg-canvas"
            :class="over === column.key ? 'border-brand-600 ring-2 ring-brand-600/20' : 'border-line'"
            :aria-label="column.label"
            :data-column="column.key"
            :data-over="over === column.key ? 'true' : undefined"
            data-test="board-column"
            @dragover="dragOver(column.key, $event)"
            @dragleave="dragLeave(column.key)"
            @drop="drop(column.key, $event)"
        >
            <header class="flex items-center justify-between gap-2 rounded-t-card border-b border-line bg-surface px-3 py-2">
                <UiBadge :tone="column.tone ?? 'neutral'">{{ column.label }}</UiBadge>
                <span class="text-xs text-ink-muted tabular-nums" data-test="board-count">{{ column.items.length }}</span>
            </header>
            <ul class="flex flex-col gap-2 overflow-y-auto p-2">
                <li v-for="item in column.items" :key="keyOf(item)">
                    <button
                        type="button"
                        class="w-full rounded-control border border-line bg-surface px-2.5 py-2 text-left text-sm text-ink transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                        :class="props.movable ? 'cursor-grab active:cursor-grabbing' : ''"
                        :draggable="props.movable && !props.busy?.(item) ? 'true' : undefined"
                        :disabled="props.busy?.(item) ?? false"
                        :aria-keyshortcuts="props.movable ? 'ArrowLeft ArrowRight' : undefined"
                        :data-card="keyOf(item)"
                        data-test="board-card"
                        @click="emit('open', item)"
                        @dragstart="dragStart(item, column.key, $event)"
                        @dragend="dragEnd"
                        @keydown.left.prevent="moveByKey(item, column.key, -1)"
                        @keydown.right.prevent="moveByKey(item, column.key, 1)"
                    >
                        <slot name="card" :item="item" :column="column" />
                        <span v-if="props.movable" class="sr-only">{{ moveHint(item, column) }}</span>
                    </button>
                </li>
                <li v-if="column.items.length === 0" class="px-1 py-2 text-xs text-ink-muted" data-test="board-empty">{{ props.empty ?? t('ui.board.empty') }}</li>
            </ul>
        </section>
    </div>
</template>
