import { mount, type VueWrapper } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import UiPhoneInput from '../../src/ui/UiPhoneInput.vue';
import { phoneToDisplay, phoneToE164 } from '../../src/ui/phone';

/** A control bound both ways, as a page binds it with v-model. */
function bound(modelValue = ''): VueWrapper {
    const wrapper: VueWrapper = mount(UiPhoneInput, {
        props: { modelValue, label: 'Phone', id: 'phone', 'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }) },
        attachTo: document.body,
    });

    return wrapper;
}

function control(wrapper: VueWrapper): HTMLInputElement {
    return wrapper.get('input').element as HTMLInputElement;
}

/** What the browser does before it fires input: the new text and the caret in it. */
async function edit(wrapper: VueWrapper, value: string, caret: number): Promise<void> {
    const input = control(wrapper);
    input.value = value;
    input.setSelectionRange(caret, caret);
    await wrapper.get('input').trigger('input');
}

/** Types one character at the caret, as a key press does. */
async function type(wrapper: VueWrapper, character: string): Promise<void> {
    const input = control(wrapper);
    const caret = input.selectionStart ?? input.value.length;
    await edit(wrapper, input.value.slice(0, caret) + character + input.value.slice(caret), caret + 1);
}

/** Presses the key with the given selection; says whether the control took the key over from the browser. */
function press(wrapper: VueWrapper, key: string, start: number, end = start): boolean {
    const input = control(wrapper);
    input.setSelectionRange(start, end);
    const event = new KeyboardEvent('keydown', { key, cancelable: true });
    input.dispatchEvent(event);

    return event.defaultPrevented;
}

function last(wrapper: VueWrapper): unknown {
    return wrapper.emitted('update:modelValue')?.at(-1);
}

describe('phone format', () => {
    it('submits E.164 and shows the US mask, as Click does', () => {
        expect(phoneToE164('+1 (213) 555-0123')).toBe('+12135550123');
        expect(phoneToE164('2135550123')).toBe('+12135550123');
        expect(phoneToE164('213555012399')).toBe('+12135550123');
        expect(phoneToE164('+')).toBe('+');
        expect(phoneToE164('')).toBe('');
        expect(phoneToDisplay('+1')).toBe('+1 (');
        expect(phoneToDisplay('+1213')).toBe('+1 (213');
        expect(phoneToDisplay('+12135')).toBe('+1 (213) 5');
        expect(phoneToDisplay('+1213555')).toBe('+1 (213) 555');
        expect(phoneToDisplay('+12135550')).toBe('+1 (213) 555-0');
        expect(phoneToDisplay('+12135550123')).toBe('+1 (213) 555-0123');
    });
});

describe('UiPhoneInput', () => {
    it('is a labelled tel control that shows the bound E.164 number in the mask', () => {
        const wrapper = mount(UiPhoneInput, { props: { modelValue: '+12135550123', label: 'Phone', id: 'phone' } });
        const input = wrapper.get('input');

        expect(wrapper.get('label').attributes('for')).toBe('phone');
        expect(input.attributes('type')).toBe('tel');
        expect(input.attributes('inputmode')).toBe('tel');
        expect(input.attributes('autocomplete')).toBe('tel');
        expect(input.attributes('maxlength')).toBe('17');
        expect(input.attributes('placeholder')).toBe('+1 (XXX) XXX-XXXX');
        expect(control(wrapper).value).toBe('+1 (213) 555-0123');
    });

    it('formats every keystroke and keeps the caret after the typed digit', async () => {
        const wrapper = bound();

        await type(wrapper, '2');
        expect(control(wrapper).value).toBe('+1 (2');
        expect(control(wrapper).selectionStart).toBe(5);
        expect(last(wrapper)).toEqual(['+12']);

        for (const digit of '135550123') {
            await type(wrapper, digit);
        }
        expect(control(wrapper).value).toBe('+1 (213) 555-0123');
        expect(control(wrapper).selectionStart).toBe(17);
        expect(last(wrapper)).toEqual(['+12135550123']);
        wrapper.unmount();
    });

    it('takes a typed 1 as the country code', async () => {
        const wrapper = bound();

        await type(wrapper, '1');
        expect(control(wrapper).value).toBe('+1 (');
        expect(control(wrapper).selectionStart).toBe(4);
        expect(last(wrapper)).toEqual(['+1']);
        wrapper.unmount();
    });

    it('keeps the caret after a digit typed in the middle', async () => {
        const wrapper = bound('+1213555012');
        expect(control(wrapper).value).toBe('+1 (213) 555-012');

        control(wrapper).setSelectionRange(7, 7);
        await type(wrapper, '9');
        expect(control(wrapper).value).toBe('+1 (213) 955-5012');
        expect(control(wrapper).selectionStart).toBe(10);
        expect(last(wrapper)).toEqual(['+12139555012']);
        wrapper.unmount();
    });

    it.each([['(213) 555-0123'], ['+1 213-555-0123'], ['12135550123'], ['213.555.0123 ext']])('formats the pasted %s', async (pasted) => {
        const wrapper = bound();

        await edit(wrapper, pasted, pasted.length);
        expect(control(wrapper).value).toBe('+1 (213) 555-0123');
        expect(control(wrapper).selectionStart).toBe(17);
        expect(last(wrapper)).toEqual(['+12135550123']);
        wrapper.unmount();
    });

    it('removes the digit before a separator on Backspace and keeps the caret there', async () => {
        const wrapper = bound('+12135550123');

        expect(press(wrapper, 'Backspace', 9)).toBe(true);
        expect(control(wrapper).value).toBe('+1 (215) 550-123');
        expect(control(wrapper).selectionStart).toBe(6);
        expect(last(wrapper)).toEqual(['+1215550123']);
        wrapper.unmount();
    });

    it('removes the digit after a separator on Delete and keeps the caret there', async () => {
        const wrapper = bound('+12135550123');

        expect(press(wrapper, 'Delete', 7)).toBe(true);
        expect(control(wrapper).value).toBe('+1 (213) 550-123');
        expect(control(wrapper).selectionStart).toBe(7);
        expect(last(wrapper)).toEqual(['+1213550123']);
        wrapper.unmount();
    });

    it('leaves Backspace after a digit to the browser and keeps the caret on reformatting', async () => {
        const wrapper = bound('+12135550123');

        expect(press(wrapper, 'Backspace', 6)).toBe(false);
        await edit(wrapper, '+1 (23) 555-0123', 5);
        expect(control(wrapper).value).toBe('+1 (235) 550-123');
        expect(control(wrapper).selectionStart).toBe(5);
        expect(last(wrapper)).toEqual(['+1235550123']);
        wrapper.unmount();
    });

    it('removes the selected digits and puts the caret where they were', async () => {
        const wrapper = bound('+12135550123');

        expect(press(wrapper, 'Backspace', 9, 12)).toBe(true);
        expect(control(wrapper).value).toBe('+1 (213) 012-3');
        expect(control(wrapper).selectionStart).toBe(7);
        expect(last(wrapper)).toEqual(['+12130123']);
        wrapper.unmount();
    });

    it('empties when the country code is backspaced', async () => {
        const wrapper = bound('+1');
        expect(control(wrapper).value).toBe('+1 (');

        expect(press(wrapper, 'Backspace', 4)).toBe(true);
        expect(control(wrapper).value).toBe('');
        expect(last(wrapper)).toEqual(['']);
        wrapper.unmount();
    });

    it('shows the error of the field and marks the control', () => {
        const wrapper = mount(UiPhoneInput, { props: { modelValue: '', label: 'Phone', error: 'Enter a valid US phone number.' } });

        expect(wrapper.get('[data-test="error"]').text()).toBe('Enter a valid US phone number.');
        expect(wrapper.get('input').attributes('aria-invalid')).toBe('true');
    });
});
