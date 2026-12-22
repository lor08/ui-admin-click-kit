<script setup lang="ts">
import { kitPath } from './kit';
import { ChevronRight } from '@lucide/vue';
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui';
import { computed, ref, useId, watch, type Component } from 'vue';

/**
 * A group of lines of the dark sidebar under a heading that opens and
 * closes it, as Click's menu nests Marketing › Google Ads › Overview. It
 * opens by itself, and its heading lights up, while the page's path is
 * one of `activePrefixes` or lies under one; groups nest. `muted` and
 * `note` are UiNavItem's: a pale icon for a section not finished or not
 * launched, and the reason on hover and to a screen reader.
 */
const props = withDefaults(defineProps<{ label: string; icon?: Component | null; activePrefixes?: string[]; defaultOpen?: boolean; muted?: boolean; note?: string | null }>(), {
    icon: null,
    activePrefixes: () => [],
    defaultOpen: false,
    muted: false,
    note: null,
});

const noteId = useId();

const within = computed(() => {
    const path = kitPath();

    return props.activePrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
});

const open = ref(props.defaultOpen || within.value);

watch(within, (now) => {
    if (now) {
        open.value = true;
    }
});
</script>

<template>
    <CollapsibleRoot v-model:open="open" data-test="nav-group">
        <CollapsibleTrigger
            class="group flex w-full items-center gap-3 rounded-control px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-sidebar-hover hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white/70"
            :class="within ? 'text-white' : 'text-sidebar-ink'"
            :data-within="within ? 'true' : undefined"
            :data-muted="props.muted ? 'true' : undefined"
            :title="props.note ?? undefined"
            :aria-describedby="props.note ? noteId : undefined"
            data-test="nav-group-trigger"
        >
            <component :is="props.icon" v-if="props.icon" class="h-5 w-5 shrink-0" :class="props.muted ? 'opacity-40' : ''" aria-hidden="true" data-test="nav-icon" />
            <span class="grow truncate">{{ props.label }}</span>
            <span v-if="props.note" :id="noteId" hidden>{{ props.note }}</span>
            <ChevronRight class="h-4 w-4 shrink-0 text-sidebar-muted transition-transform group-data-[state=open]:rotate-90" aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent class="ml-5 mt-0.5 space-y-0.5 border-l border-sidebar-line pl-2" role="group" :aria-label="props.label" data-test="nav-group-items">
            <slot />
        </CollapsibleContent>
    </CollapsibleRoot>
</template>
