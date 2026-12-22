<script setup lang="ts">
import UiChip from './UiChip.vue';
import UiFieldError from './UiFieldError.vue';
import UiHelpText from './UiHelpText.vue';
import type { Tone } from './styles';
import { useId } from 'vue';

export interface UiChipOption {
    value: string;
    label: string;
    disabled?: boolean;
    /** The tone of this chip, over the group's: one state among plain choices. */
    tone?: Tone;
    /** Looks like the others until chosen, then a pale amber fill with dark amber bold words: Click's `is-warn` segment. */
    warn?: boolean;
}

/**
 * One choice out of a row of chips: a type, a priority, a size. Picking
 * the chosen chip again clears the choice, unless the choice
 * is `mandatory`. `tone` is the tone of every chip, as UiChip's: Click's
 * grain of a chart (days, weeks, months) is a row of neutral chips whose
 * chosen one is a grey fill with bold words. An option's own `tone` wins
 * over the group's; an option's `warn` keeps it like its neighbours
 * until it is chosen and then fills it pale amber, as Click's "No
 * property" among the grey properties of a cabinet. `flat` draws the
 * row as Click's Overview segments: borderless 13px chips set close.
 */
const props = withDefaults(
    defineProps<{
        modelValue: string | null;
        options: UiChipOption[];
        label?: string;
        hint?: string | null;
        error?: string | null;
        mandatory?: boolean;
        disabled?: boolean;
        tone?: Tone;
        flat?: boolean;
    }>(),
    { label: undefined, hint: null, error: null, mandatory: false, disabled: false, tone: undefined, flat: false },
);

const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>();

const groupId = useId();

function pick(value: string): void {
    if (value === props.modelValue) {
        if (!props.mandatory) {
            emit('update:modelValue', null);
        }

        return;
    }
    emit('update:modelValue', value);
}
</script>

<template>
    <fieldset :aria-invalid="props.error ? 'true' : undefined" :aria-describedby="props.error || props.hint ? `${groupId}-note` : undefined" :disabled="props.disabled">
        <legend v-if="props.label" class="mb-2 text-sm font-medium text-ink">{{ props.label }}</legend>
        <div class="flex flex-wrap" :class="props.flat ? 'gap-[0.15rem]' : 'gap-2'">
            <UiChip
                v-for="option in props.options"
                :key="option.value"
                :active="option.value === props.modelValue"
                :disabled="props.disabled || option.disabled"
                :tone="option.tone ?? props.tone"
                :warn="option.warn"
                :flat="props.flat"
                :data-value="option.value"
                @select="pick(option.value)"
            >
                {{ option.label }}
            </UiChip>
        </div>
        <UiFieldError v-if="props.error" :id="`${groupId}-note`" :message="props.error" class="mt-1.5" />
        <UiHelpText v-else-if="props.hint" :id="`${groupId}-note`" class="mt-1.5">{{ props.hint }}</UiHelpText>
    </fieldset>
</template>
