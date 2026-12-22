<script setup lang="ts">
import UiChipGroup from '../ui/UiChipGroup.vue';
import { useTrans } from './words';
import { onBeforeUnmount, ref, watch } from 'vue';

const t = useTrans();

/**
 * The theme of the page while the tokens are on screen: the system's, or
 * one pinned the way a host pins it (`data-theme` on <html>). Leaving the
 * page gives the host back the attribute it had.
 */
const root = document.documentElement;
const hostTheme = root.dataset.theme;
const theme = ref<string | null>(hostTheme === 'light' || hostTheme === 'dark' ? hostTheme : 'system');
const themes = [
    { value: 'system', label: t('ui_kit.tokens.theme_system') },
    { value: 'light', label: t('ui_kit.tokens.theme_light') },
    { value: 'dark', label: t('ui_kit.tokens.theme_dark') },
];

function pin(value: string | undefined): void {
    if (value === undefined) {
        delete root.dataset.theme;
    } else {
        root.dataset.theme = value;
    }
}

watch(theme, (value) => pin(value === 'light' || value === 'dark' ? value : undefined));
onBeforeUnmount(() => pin(hostTheme));

// The semantic names of base.css, drawn with the class that uses each one.
const colors = [
    ['brand-600', 'bg-brand-600'],
    ['brand-50', 'bg-brand-50'],
    ['canvas', 'bg-canvas'],
    ['surface', 'bg-surface'],
    ['surface-muted', 'bg-surface-muted'],
    ['line', 'bg-line'],
    ['ink', 'bg-ink'],
    ['ink-muted', 'bg-ink-muted'],
    ['success', 'bg-success'],
    ['warning', 'bg-warning'],
    ['warning-fill', 'bg-warning-fill'],
    ['warning-subtle', 'bg-warning-subtle'],
    ['danger', 'bg-danger'],
    ['info', 'bg-info'],
    ['purple', 'bg-purple'],
    ['sidebar', 'bg-sidebar'],
    ['chart-neutral', 'bg-chart-neutral'],
    ['chart-brand', 'bg-chart-brand'],
    ['chart-success', 'bg-chart-success'],
    ['chart-warning', 'bg-chart-warning'],
    ['chart-danger', 'bg-chart-danger'],
    ['chart-info', 'bg-chart-info'],
    ['chart-purple', 'bg-chart-purple'],
] as const;
</script>

<template>
    <section id="tokens" class="scroll-mt-20 rounded-card border border-line bg-surface" data-test="kit-tokens">
        <header class="border-b border-line px-5 py-4">
            <h2 class="text-base font-semibold text-ink">{{ t('ui_kit.tokens.title') }}</h2>
            <p class="mt-1 text-sm text-ink-muted">{{ t('ui_kit.tokens.lead') }}</p>
            <div class="mt-3" data-test="kit-theme">
                <UiChipGroup v-model="theme" :options="themes" :label="t('ui_kit.tokens.theme')" :hint="t('ui_kit.tokens.theme_hint')" mandatory />
            </div>
        </header>
        <div class="grid gap-6 px-5 py-5 lg:grid-cols-[2fr_1fr_1fr]">
            <div>
                <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-muted">{{ t('ui_kit.tokens.colors') }}</p>
                <ul class="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                    <li v-for="[name, cls] in colors" :key="name" class="text-xs text-ink-muted">
                        <span class="block h-10 rounded-control border border-line" :class="cls" />
                        <span class="mt-1 block font-mono">{{ name }}</span>
                    </li>
                </ul>
            </div>
            <div>
                <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-muted">{{ t('ui_kit.tokens.radii') }}</p>
                <div class="flex gap-4 text-xs text-ink-muted">
                    <div><span class="block h-12 w-16 rounded-control border border-line-strong bg-canvas" /><span class="mt-1 block font-mono">control</span></div>
                    <div><span class="block h-12 w-16 rounded-card border border-line-strong bg-canvas" /><span class="mt-1 block font-mono">card</span></div>
                    <div><span class="block h-12 w-12 rounded-full border border-line-strong bg-canvas" /><span class="mt-1 block font-mono">full</span></div>
                </div>
            </div>
            <div>
                <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-muted">{{ t('ui_kit.tokens.type') }}</p>
                <p class="text-2xl font-semibold tracking-tight text-ink">text-2xl</p>
                <p class="text-lg font-semibold text-ink">text-lg</p>
                <p class="text-base font-semibold text-ink">text-base</p>
                <p class="text-sm text-ink">text-sm</p>
                <p class="text-sm text-ink-muted">text-sm ink-muted</p>
                <p class="text-xs font-semibold uppercase tracking-wide text-ink-muted">text-xs uppercase</p>
            </div>
        </div>
    </section>
</template>
