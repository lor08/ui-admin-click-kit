<script setup lang="ts">
import { kitLink, kitPath } from './kit';
import { computed, useId, type Component } from 'vue';

/**
 * One line of the dark sidebar: a screen to open (`href`) or an action (no
 * `href`, the parent gets `click`). It is the current one while the page's
 * path is `activePrefix` or lies under it. Inside a UiNavGroup the icon
 * may be left out. `muted` draws the icon pale for a section that is not
 * finished or not launched yet, the label as readable as its neighbours';
 * `note` says why, on hover and to a screen reader.
 */
const props = withDefaults(defineProps<{ label: string; icon?: Component | null; href?: string; activePrefix?: string; muted?: boolean; note?: string | null }>(), {
    icon: null,
    href: undefined,
    activePrefix: undefined,
    muted: false,
    note: null,
});

const emit = defineEmits<{ click: [] }>();

const link = kitLink();

const noteId = useId();

const active = computed(() => {
    const path = kitPath();

    return props.activePrefix !== undefined && (path === props.activePrefix || path.startsWith(`${props.activePrefix}/`));
});

const classes = computed(() => [
    'flex w-full items-center gap-3 rounded-control px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white/70',
    active.value ? 'bg-sidebar-active text-white' : 'text-sidebar-ink hover:bg-sidebar-hover hover:text-white',
]);

const iconClasses = computed(() => ['h-5 w-5 shrink-0', props.muted ? (active.value ? 'opacity-60' : 'opacity-40') : '']);

const described = computed(() => (props.note ? { title: props.note, 'aria-describedby': noteId } : {}));
</script>

<template>
    <component :is="link" v-if="props.href !== undefined" :href="props.href" :class="classes" :aria-current="active ? 'page' : undefined" :data-muted="props.muted ? 'true' : undefined" v-bind="described">
        <component :is="props.icon" v-if="props.icon" :class="iconClasses" aria-hidden="true" data-test="nav-icon" />
        <span class="truncate">{{ props.label }}</span>
        <span v-if="props.note" :id="noteId" hidden>{{ props.note }}</span>
    </component>
    <button v-else type="button" :class="classes" :data-muted="props.muted ? 'true' : undefined" v-bind="described" @click="emit('click')">
        <component :is="props.icon" v-if="props.icon" :class="iconClasses" aria-hidden="true" data-test="nav-icon" />
        <span class="truncate">{{ props.label }}</span>
        <span v-if="props.note" :id="noteId" hidden>{{ props.note }}</span>
    </button>
</template>
