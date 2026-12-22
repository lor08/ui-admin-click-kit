<script setup lang="ts">
import type { Tone } from './styles';
import { computed } from 'vue';

/**
 * A short status word: the tone says whether it is good, bad or neutral,
 * `dot` draws the state as a colored point before the word. `solid` fills
 * the badge with its tone, as Click's counters that must be seen (the
 * warnings, the failures waiting for someone). `wrap` lets longer words
 * break onto more lines in a narrow cell, with square corners, as Click's
 * conflict of a number in Spend Mapping.
 */
const props = withDefaults(defineProps<{ tone?: Tone; size?: 'sm' | 'md'; dot?: boolean; outline?: boolean; solid?: boolean; wrap?: boolean }>(), {
    tone: 'neutral',
    size: 'md',
    dot: false,
    outline: false,
    solid: false,
    wrap: false,
});

const tones: Record<Tone, string> = {
    neutral: 'bg-canvas text-ink-muted border-line',
    brand: 'bg-brand-50 text-brand-700 border-brand-200',
    success: 'bg-success-surface text-success border-success/30',
    warning: 'bg-warning-surface text-warning border-warning/30',
    danger: 'bg-danger-surface text-danger border-danger/30',
    info: 'bg-info-surface text-info border-info/30',
    purple: 'bg-purple-surface text-purple border-purple/30',
};

const dots: Record<Tone, string> = {
    neutral: 'bg-ink-subtle',
    brand: 'bg-brand-600',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-info',
    purple: 'bg-purple',
};

const outlines: Record<Tone, string> = {
    neutral: 'text-ink-muted border-line-strong',
    brand: 'text-brand-700 border-brand-500',
    success: 'text-success border-success',
    warning: 'text-warning border-warning',
    danger: 'text-danger border-danger',
    info: 'text-info border-info',
    purple: 'text-purple border-purple',
};

const solids: Record<Tone, string> = {
    neutral: 'bg-ink-muted text-surface border-ink-muted',
    brand: 'bg-brand-600 text-surface border-brand-600',
    success: 'bg-success text-surface border-success',
    warning: 'bg-warning text-surface border-warning',
    danger: 'bg-danger text-surface border-danger',
    info: 'bg-info text-surface border-info',
    purple: 'bg-purple text-surface border-purple',
};

const dotsOnSolid = 'bg-surface';

const classes = computed(() => [
    'inline-flex gap-1.5 border font-medium',
    props.wrap ? 'items-baseline rounded text-left break-words' : 'items-center rounded-full whitespace-nowrap',
    props.size === 'sm' ? 'px-1.5 py-px text-[11px]' : 'px-2 py-0.5 text-xs',
    props.solid ? solids[props.tone] : props.outline ? outlines[props.tone] : tones[props.tone],
]);
</script>

<template>
    <span :class="classes" :data-tone="props.tone">
        <span v-if="props.dot" class="h-1.5 w-1.5 shrink-0 rounded-full" :class="props.solid ? dotsOnSolid : dots[props.tone]" aria-hidden="true" />
        <slot />
    </span>
</template>
