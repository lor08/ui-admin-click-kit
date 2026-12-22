<script setup lang="ts">
import { kitLink } from './kit';
import type { Tone } from './styles';
import { computed } from 'vue';

/**
 * A small rounded label the reader can pick: a section of a page, a
 * filter token, an anchor further down. `active` marks the current one.
 * With `href` it navigates (the app's link, or a plain anchor for a
 * hash); without it, it is a button that emits `select`. `tone` colours
 * the chip, as Click's chips of a state (a warning, a failure) among the
 * neutral ones, and an active chip with a tone is filled in it: Click's
 * chosen grain or metric is a grey fill with bold words, a chosen
 * warning a solid amber one. An active chip without a tone keeps the
 * brand fill. `warn` is Click's `is-warn` segment: the chip looks like its
 * neighbours until it is chosen, then it is a pale amber fill with dark
 * amber bold words, as "No property" among a cabinet's properties.
 * `flat` is Click's Overview segment (`overview-seg__btn`): no border and
 * no ground until hovered or chosen, 13px words at normal weight, a
 * tighter box; chosen, it is filled as any chip.
 */
const props = withDefaults(defineProps<{ href?: string; active?: boolean; mono?: boolean; disabled?: boolean; tone?: Tone; warn?: boolean; flat?: boolean }>(), {
    href: undefined,
    active: false,
    mono: false,
    disabled: false,
    tone: undefined,
    warn: false,
    flat: false,
});

const tones: Record<Tone, string> = {
    neutral: 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink',
    brand: 'border-brand-200 bg-brand-50 text-brand-700 hover:border-brand-500',
    success: 'border-success/30 bg-success-surface text-success hover:border-success',
    warning: 'border-warning/30 bg-warning-surface text-warning hover:border-warning',
    danger: 'border-danger/30 bg-danger-surface text-danger hover:border-danger',
    info: 'border-info/30 bg-info-surface text-info hover:border-info',
    purple: 'border-purple/30 bg-purple-surface text-purple hover:border-purple',
};

const fills: Record<Tone, string> = {
    neutral: 'border-line-strong bg-line font-semibold text-ink',
    brand: 'border-brand-600 bg-brand-600 text-surface',
    success: 'border-success bg-success text-surface',
    warning: 'border-warning bg-warning text-surface',
    danger: 'border-danger bg-danger text-surface',
    info: 'border-info bg-info text-surface',
    purple: 'border-purple bg-purple text-surface',
};

const warnFill = 'border-warning-fill/50 bg-warning-subtle font-semibold text-on-warning-subtle';

const flatTones: Record<Tone, string> = {
    neutral: 'text-ink-muted hover:bg-ink/5 hover:text-ink',
    brand: 'text-brand-700 hover:bg-ink/5',
    success: 'text-success hover:bg-ink/5',
    warning: 'text-warning hover:bg-ink/5',
    danger: 'text-danger hover:bg-ink/5',
    info: 'text-info hover:bg-ink/5',
    purple: 'text-purple hover:bg-ink/5',
};

const flatFills: Record<Tone, string> = {
    neutral: 'bg-line font-semibold text-ink',
    brand: 'bg-brand-600 text-surface',
    success: 'bg-success text-surface',
    warning: 'bg-warning text-surface',
    danger: 'bg-danger text-surface',
    info: 'bg-info text-surface',
    purple: 'bg-purple text-surface',
};

const flatWarnFill = 'bg-warning-subtle font-semibold text-on-warning-subtle';

const emit = defineEmits<{ select: [] }>();

const look = computed(() => {
    if (props.flat) {
        return props.active ? (props.warn ? flatWarnFill : flatFills[props.tone ?? 'brand']) : flatTones[props.tone ?? 'neutral'];
    }

    return props.active ? (props.warn ? warnFill : fills[props.tone ?? 'brand']) : tones[props.tone ?? 'neutral'];
});

const classes = computed(() => [
    'inline-flex items-center gap-1.5 whitespace-nowrap transition-colors',
    props.flat ? 'rounded px-[0.55rem] py-[0.15rem] text-[13px] leading-[1.35]' : 'rounded-full border px-3 py-1 text-xs font-medium',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
    props.mono ? 'font-mono' : '',
    look.value,
    props.disabled ? 'cursor-not-allowed opacity-50' : '',
]);

const link = kitLink();

const anchor = computed(() => props.href !== undefined && props.href.startsWith('#'));
</script>

<template>
    <a v-if="anchor" :href="props.href" :class="classes" :aria-current="props.active ? 'true' : undefined"><slot /></a>
    <component :is="link" v-else-if="props.href" :href="props.href" :class="classes" :aria-current="props.active ? 'page' : undefined"><slot /></component>
    <button v-else type="button" :class="classes" :aria-pressed="props.active ? 'true' : 'false'" :disabled="props.disabled" @click="emit('select')"><slot /></button>
</template>
