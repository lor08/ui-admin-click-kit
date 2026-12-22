<script setup lang="ts">
export interface UiSegment {
    value: string;
    label: string;
    disabled?: boolean;
}

/**
 * One choice out of two or three ways to show the same thing, as joined
 * buttons: Click's btn-group of a Board and a List view, the chosen one
 * filled as a primary button, the others outlined. A choice of data to
 * show is UiChip or UiTabs; a choice in a form is UiRadioGroup.
 */
const props = withDefaults(defineProps<{ modelValue: string; options: UiSegment[]; label?: string; size?: 'sm' | 'md'; disabled?: boolean }>(), {
    label: undefined,
    size: 'sm',
    disabled: false,
});

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const sizes = { sm: 'h-8 px-3 text-xs', md: 'h-9 px-4 text-sm' } as const;

function pick(value: string): void {
    if (value !== props.modelValue) {
        emit('update:modelValue', value);
    }
}
</script>

<template>
    <div class="inline-flex" role="group" :aria-label="props.label" data-test="segmented">
        <button
            v-for="option in props.options"
            :key="option.value"
            type="button"
            class="relative -ml-px inline-flex shrink-0 items-center justify-center border font-medium whitespace-nowrap transition-colors first:ml-0 first:rounded-l-control last:rounded-r-control focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            :class="[
                sizes[props.size],
                option.value === props.modelValue ? 'z-[1] border-brand-600 bg-brand-600 text-surface' : 'border-ink-muted bg-surface text-ink enabled:hover:bg-ink-muted enabled:hover:text-surface',
            ]"
            :aria-pressed="option.value === props.modelValue ? 'true' : 'false'"
            :disabled="props.disabled || option.disabled"
            :data-value="option.value"
            @click="pick(option.value)"
        >
            {{ option.label }}
        </button>
    </div>
</template>
