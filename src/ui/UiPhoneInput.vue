<script setup lang="ts">
import UiFormField from './UiFormField.vue';
import { controlBase, controlSizes, controlState, type ControlSize } from './styles';
import { splitAttrs } from './attrs';
import { useTrans } from './kit';
import { digitsBefore, phoneToDisplay, phoneToE164, positionAfterDigits } from './phone';
import { computed, useAttrs } from 'vue';

/**
 * A US phone number control, as Click's forgot-password page has it: it
 * reads `+1 (XXX) XXX-XXXX` while typed and binds the number in E.164
 * (`+12135550123`, '' when empty). The caret stays on the same digit as the
 * separators come and go; Backspace and Delete over a separator remove the
 * digit beyond it.
 */
const props = withDefaults(
    defineProps<{
        /** E.164: `+1` and the digits typed so far, '' when empty. */
        modelValue: string;
        label?: string;
        hint?: string | null;
        error?: string | null;
        id?: string;
        name?: string;
        size?: ControlSize;
        autocomplete?: string;
        placeholder?: string;
        required?: boolean;
        optional?: boolean;
        disabled?: boolean;
        readonly?: boolean;
        autofocus?: boolean;
        /** Marks the control invalid without a message, when the message is shown elsewhere. */
        invalid?: boolean;
    }>(),
    {
        label: undefined,
        hint: null,
        error: null,
        id: undefined,
        name: undefined,
        size: 'md',
        autocomplete: 'tel',
        placeholder: undefined,
        required: false,
        optional: false,
        disabled: false,
        readonly: false,
        autofocus: false,
        invalid: false,
    },
);

const emit = defineEmits<{ 'update:modelValue': [value: string]; blur: [event: FocusEvent] }>();

defineOptions({ inheritAttrs: false });

const t = useTrans();
const { root: rootAttrs, control: controlAttrs } = splitAttrs(useAttrs());

const shown = computed(() => phoneToDisplay(props.modelValue));

/** Writes the number into the control with the caret after the given count of digits, and binds it. */
function settle(input: HTMLInputElement, formatted: string, caret: number): void {
    input.value = formatted;
    input.setSelectionRange(caret, caret);
    emit('update:modelValue', phoneToE164(formatted));
}

function onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const typed = input.value;
    const typedDigits = digitsBefore(typed, typed.length);
    const formatted = phoneToDisplay(phoneToE164(typed));
    // The country code the format adds (or drops) moves the caret by as many digits.
    const caretDigits = digitsBefore(typed, input.selectionStart ?? 0) + digitsBefore(formatted, formatted.length) - typedDigits;
    const caret = formatted === '+1 (' && typedDigits <= 1 ? formatted.length : positionAfterDigits(formatted, Math.max(0, caretDigits));
    settle(input, formatted, caret);
}

/** Removes the digits from `from` to `to` (counted in digits) and puts the caret where they were. */
function removeDigits(input: HTMLInputElement, from: number, to: number): void {
    const digits = input.value.replace(/\D/g, '');
    const formatted = phoneToDisplay(phoneToE164(digits.slice(0, from) + digits.slice(to)));
    settle(input, formatted, positionAfterDigits(formatted, from));
}

function onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Backspace' && event.key !== 'Delete') {
        return;
    }
    const input = event.target as HTMLInputElement;
    const value = input.value;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? start;
    const before = digitsBefore(value, start);
    if (start !== end) {
        event.preventDefault();
        removeDigits(input, before, digitsBefore(value, end));

        return;
    }
    const total = digitsBefore(value, value.length);
    if (event.key === 'Delete' && start < value.length && !/\d/.test(value.charAt(start)) && before < total) {
        event.preventDefault();
        removeDigits(input, before, before + 1);
    }
    if (event.key === 'Backspace' && start > 0 && !/\d/.test(value.charAt(start - 1)) && before > 0) {
        event.preventDefault();
        removeDigits(input, before - 1, before);
    }
}
</script>

<template>
    <UiFormField v-bind="rootAttrs" :label="props.label" :hint="props.hint" :error="props.error" :id="props.id" :required="props.required" :optional="props.optional" v-slot="field">
        <input
            v-bind="controlAttrs"
            :id="field.id"
            :class="[controlBase, controlSizes[props.size], controlState(field.invalid || props.invalid)]"
            :value="shown"
            type="tel"
            inputmode="tel"
            maxlength="17"
            :name="props.name"
            :autocomplete="props.autocomplete"
            :placeholder="props.placeholder ?? t('ui.phone.placeholder')"
            :required="props.required"
            :disabled="props.disabled"
            :readonly="props.readonly"
            :autofocus="props.autofocus"
            :aria-invalid="field.invalid || props.invalid ? 'true' : undefined"
            :aria-describedby="field.describedBy"
            @input="onInput"
            @keydown="onKeydown"
            @blur="emit('blur', $event)"
        />
    </UiFormField>
</template>
