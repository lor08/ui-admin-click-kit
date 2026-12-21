/**
 * The US phone number as Click's forgot-password page keeps it: shown as
 * `+1 (XXX) XXX-XXXX`, submitted as E.164 (`+1` and up to ten digits). A
 * leading 1 is the country code, not the first digit of the area code.
 * A lone `+` stays itself, so the person may start with it.
 */
const maxDigits = 10;

function nationalDigits(digits: string): string {
    return (digits.startsWith('1') ? digits.slice(1) : digits).slice(0, maxDigits);
}

/** What a typed or pasted number submits: `+1` and the digits, '' when there are none. */
export function phoneToE164(value: string): string {
    const digits = value.replace(/\D/g, '');
    if (digits === '') {
        return value.trim() === '+' ? '+' : '';
    }

    return `+1${nationalDigits(digits)}`;
}

/** How a number reads in the control: `+1 (213) 555-0123`, partial while typed. */
export function phoneToDisplay(value: string): string {
    const digits = value.replace(/\D/g, '');
    if (digits === '') {
        return value === '+' ? '+' : '';
    }
    const ten = nationalDigits(digits);
    if (ten.length <= 3) {
        return `+1 (${ten}`;
    }
    if (ten.length <= 6) {
        return `+1 (${ten.slice(0, 3)}) ${ten.slice(3)}`;
    }

    return `+1 (${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
}

/** How many digits stand before the position. */
export function digitsBefore(text: string, position: number): number {
    return (text.slice(0, position).match(/\d/g) ?? []).length;
}

/** The position right after the given number of digits, or the end. */
export function positionAfterDigits(text: string, count: number): number {
    let seen = 0;
    for (let index = 0; index < text.length; index++) {
        if (seen === count) {
            return index;
        }
        if (/\d/.test(text.charAt(index))) {
            seen++;
        }
    }

    return text.length;
}
