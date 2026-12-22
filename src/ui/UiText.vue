<script setup lang="ts">
import { CircleCheck, CircleX, Info, TriangleAlert } from '@lucide/vue';
import { computed } from 'vue';

export type TextTone = 'default' | 'muted' | 'subtle' | 'success' | 'warning' | 'danger' | 'info';
export type TextIcon = 'info' | 'warning' | 'success' | 'danger';
export type TextSize = 'sm' | 'xs' | '13';

/**
 * A run of secondary text: a note beside a value, the placeholder of an
 * empty cell, a name from the code. The page picks the tone and whether
 * it is a line of its own; the kit owns the colours and the font. The
 * status tones are Click's coloured words: a delta that is good or bad, a
 * piece of a KPI line, an error under a box. `icon` puts a sign before
 * the words in their own colour, as Click's "ⓘ" before a note. A mono
 * run breaks anywhere so a long id cannot widen its column; `nowrap`
 * keeps any run on one line instead, as Click's phone number in a cell.
 * `size` is 14px (`sm`), 12px (`xs`) or 13px (`13`), Click's size of a
 * plain number in a table, as `.sm-phone` beside a 13px mono link.
 */
const props = withDefaults(defineProps<{ tone?: TextTone; size?: TextSize; mono?: boolean; block?: boolean; lines?: boolean; nowrap?: boolean; icon?: TextIcon | null }>(), {
    tone: 'muted',
    size: 'sm',
    mono: false,
    block: false,
    lines: false,
    nowrap: false,
    icon: null,
});

const tones: Record<TextTone, string> = {
    default: 'text-ink',
    muted: 'text-ink-muted',
    subtle: 'text-ink-subtle',
    success: 'text-success',
    warning: 'text-warning',
    danger: 'text-danger',
    info: 'text-info',
};

const sizes: Record<TextSize, string> = { sm: 'text-sm', xs: 'text-xs', '13': 'text-[13px]' };

const icons = { info: Info, warning: TriangleAlert, success: CircleCheck, danger: CircleX } as const;

const classes = computed(() => [tones[props.tone], sizes[props.size], props.mono ? 'font-mono' : '', props.nowrap ? 'whitespace-nowrap' : props.mono ? '[overflow-wrap:anywhere]' : '', props.lines && !props.nowrap ? 'whitespace-pre-line' : '']);
</script>

<template>
    <p v-if="props.block" :class="classes" data-test="text">
        <component :is="icons[props.icon]" v-if="props.icon" class="mr-1 inline-block h-[1em] w-[1em] align-[-0.125em]" aria-hidden="true" :data-icon="props.icon" /><slot />
    </p>
    <span v-else :class="classes" data-test="text">
        <component :is="icons[props.icon]" v-if="props.icon" class="mr-1 inline-block h-[1em] w-[1em] align-[-0.125em]" aria-hidden="true" :data-icon="props.icon" /><slot />
    </span>
</template>
