<script setup lang="ts">
import UiFieldError from './UiFieldError.vue';
import { splitAttrs } from './attrs';
import { useAttrs, useId } from 'vue';

/**
 * One yes/no choice with its own label; a list of them belongs in a
 * fieldset of the page. `hideLabel` keeps the label for assistive tech
 * only: the bare box of a table row ("Select row 12"). Attributes other
 * than class and style (aria-label, data-*) go to the input.
 */
const props = withDefaults(
    defineProps<{
        modelValue: boolean;
        label: string;
        id?: string;
        description?: string | null;
        error?: string | null;
        disabled?: boolean;
        /** Some, not all, of what the box stands for is checked (the box of a group). */
        indeterminate?: boolean;
        /** The label in monospace, for a name from the code (a permission). */
        mono?: boolean;
        /** The label is read out but not shown: a bare box. */
        hideLabel?: boolean;
    }>(),
    { id: undefined, description: null, error: null, disabled: false, indeterminate: false, mono: false, hideLabel: false },
);

defineOptions({ inheritAttrs: false });

const { root: rootAttrs, control: controlAttrs } = splitAttrs(useAttrs());

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>();

const fallbackId = useId();
const inputId = props.id ?? fallbackId;
</script>

<template>
    <div v-bind="rootAttrs" :class="props.hideLabel ? 'inline-flex' : ''">
        <label
            class="items-start gap-2.5 text-sm text-ink"
            :class="[props.hideLabel ? 'inline-flex' : 'flex', props.disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer']"
            :for="inputId"
        >
            <input
                v-bind="controlAttrs"
                :id="inputId"
                type="checkbox"
                class="h-4 w-4 shrink-0 rounded border-line text-brand-600 accent-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                :class="props.hideLabel ? '' : 'mt-0.5'"
                :checked="props.modelValue"
                :indeterminate.prop="props.indeterminate"
                :aria-checked="props.indeterminate ? 'mixed' : undefined"
                :disabled="props.disabled"
                :aria-invalid="props.error ? 'true' : undefined"
                :aria-describedby="props.description || props.error ? `${inputId}-note` : undefined"
                @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
            />
            <span :class="props.hideLabel ? 'sr-only' : ''" data-test="checkbox-label">
                <span class="font-medium" :class="props.mono ? 'font-mono text-xs' : ''">{{ props.label }}</span>
                <span v-if="props.description" :id="props.error ? undefined : `${inputId}-note`" class="block text-xs text-ink-muted">{{ props.description }}</span>
            </span>
        </label>
        <UiFieldError v-if="props.error" :id="`${inputId}-note`" :message="props.error" class="mt-1" />
    </div>
</template>
