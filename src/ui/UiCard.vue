<script setup lang="ts">
import type { Tone } from './styles';
import { computed } from 'vue';

/**
 * A bordered surface with an optional heading row; `padding="none"` lets a
 * table fill it edge to edge. `tone` colours the border, as Click frames a
 * verdict or an agent's draft in green, amber or red; `padding="sm"` is
 * Click's tight box.
 */
const props = withDefaults(defineProps<{ title?: string | null; lead?: string | null; padding?: 'md' | 'sm' | 'none'; tone?: Tone }>(), {
    title: null,
    lead: null,
    padding: 'md',
    tone: 'neutral',
});

const borders: Record<Tone, string> = {
    neutral: 'border-line',
    brand: 'border-brand-600',
    success: 'border-success',
    warning: 'border-warning',
    danger: 'border-danger',
    info: 'border-info',
    purple: 'border-purple',
};

const slots = defineSlots<{ default?(): unknown; actions?(): unknown; footer?(): unknown }>();
const hasHeader = computed(() => Boolean(props.title || props.lead || slots.actions));
const edge = computed(() => (props.padding === 'sm' ? 'px-3' : 'px-5'));
const body = computed(() => {
    if (props.padding === 'none') {
        return '';
    }
    if (props.padding === 'sm') {
        return hasHeader.value ? 'px-3 pb-3 pt-2' : 'p-3';
    }

    return hasHeader.value ? 'px-5 pb-5 pt-4' : 'p-5';
});
</script>

<template>
    <section class="rounded-card border bg-surface" :class="borders[props.tone]" :data-tone="props.tone">
        <header v-if="hasHeader" class="flex flex-wrap items-start justify-between gap-3" :class="[edge, props.padding === 'sm' ? 'pt-3' : 'pt-5', props.padding === 'none' ? 'pb-4' : '']">
            <div class="min-w-0">
                <h2 v-if="props.title" class="text-base font-semibold text-ink">{{ props.title }}</h2>
                <p v-if="props.lead" class="mt-1 text-sm text-ink-muted">{{ props.lead }}</p>
            </div>
            <div v-if="slots.actions" class="flex shrink-0 items-center gap-2"><slot name="actions" /></div>
        </header>
        <div :class="body">
            <slot />
        </div>
        <footer v-if="slots.footer" class="border-t border-line py-3" :class="edge"><slot name="footer" /></footer>
    </section>
</template>
