<script setup lang="ts">
import UiSpinner from './UiSpinner.vue';
import { kitLink } from './kit';
import { computed } from 'vue';

/** `warning` and `warning-outline` are Click's btn-warning and btn-outline-warning, Bootstrap's amber with black words: an action that is allowed but bends a rule (send despite a hold, rewrite history). */
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'warning' | 'warning-outline' | 'ghost' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

const props = withDefaults(
    defineProps<{
        variant?: ButtonVariant;
        /** A link that looks like a button, for navigation without a form. */
        href?: string;
        /** With `href`: a file to save, not a page; a plain link the browser downloads, outside the app's router. */
        download?: boolean;
        /** With `href`: the page opens in a new tab, a plain link outside the app's router. */
        newTab?: boolean;
        type?: 'button' | 'submit';
        size?: ButtonSize;
        block?: boolean;
        disabled?: boolean;
        /** The request is running: the button is disabled and shows a spinner. */
        loading?: boolean;
        /** The words break into lines and start at the left: a link that is a whole sentence. */
        wrap?: boolean;
        /** No box of the size, no height and no side padding: a link that sits in a table cell or a line of text where its words start, as Click's `btn-link p-0`. */
        flush?: boolean;
        /** The words in a monospace face at 13px in place of the size's text: an id or a phone number as a link, as Click's `btn-link font-monospace`. */
        mono?: boolean;
        /** With `variant="link"`: the colour and weight of the text around it and no underline, as Click's report cells link a figure with `color: inherit; text-decoration: none`. */
        inherit?: boolean;
        /** The words at weight 600 in place of the kit's medium, and over `inherit`: an id that leads its card, as Click's hypothesis id (`fw-semibold`). */
        semibold?: boolean;
        /** With `variant="link"`: the words in the muted ink, darker on hover, as Click's `btn-link text-muted` (P&L's Clear, a lead's number). */
        muted?: boolean;
        /** The size's height with 4px at the sides in place of its padding, as Click's `btn-sm px-1`: a quiet action that lines up with the buttons beside it. */
        tight?: boolean;
    }>(),
    {
        variant: 'primary',
        href: undefined,
        download: false,
        newTab: false,
        type: 'button',
        size: 'md',
        block: false,
        disabled: false,
        loading: false,
        wrap: false,
        flush: false,
        mono: false,
        inherit: false,
        semibold: false,
        muted: false,
        tight: false,
    },
);

const variants: Record<ButtonVariant, string> = {
    primary: 'bg-brand-600 text-surface hover:bg-brand-700 focus-visible:outline-brand-600',
    secondary: 'border border-line bg-surface text-ink hover:bg-canvas focus-visible:outline-brand-600',
    danger: 'bg-danger text-surface hover:opacity-90 focus-visible:outline-danger',
    warning: 'border border-warning-fill bg-warning-fill text-on-warning-fill hover:border-warning-fill-hover hover:bg-warning-fill-hover focus-visible:outline-warning-fill',
    'warning-outline': 'border border-warning-fill bg-transparent text-warning-fill hover:bg-warning-fill hover:text-on-warning-fill focus-visible:outline-warning-fill',
    ghost: 'text-brand-600 hover:bg-brand-50 focus-visible:outline-brand-600',
    link: 'h-auto px-0 py-0 text-brand-600 underline-offset-4 hover:underline focus-visible:outline-brand-600',
};

const inheritedLink = 'h-auto px-0 py-0 text-inherit focus-visible:outline-current';

const linkBox = 'h-auto px-0 py-0';
const mutedLink = 'text-ink-muted underline-offset-4 hover:text-ink hover:underline focus-visible:outline-brand-600';

const boxes: Record<ButtonSize, string> = {
    sm: 'h-8 px-3',
    md: 'h-9 px-4',
    lg: 'h-10 px-5',
};

const tightBoxes: Record<ButtonSize, string> = {
    sm: 'h-8 px-1',
    md: 'h-9 px-1',
    lg: 'h-10 px-1',
};

const texts: Record<ButtonSize, string> = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-sm',
};

const inherited = computed(() => props.inherit && props.variant === 'link');

// A tight link keeps the size's box, so the link's own zero box must not compete with it.
const look = computed((): string => {
    if (inherited.value) {
        return inheritedLink;
    }
    if (props.variant !== 'link' || (!props.muted && !props.tight)) {
        return variants[props.variant];
    }
    const words = props.muted ? mutedLink : variants.link.replace(`${linkBox} `, '');

    return props.tight ? words : `${linkBox} ${words}`;
});

const classes = computed(() => [
    'inline-flex shrink-0 items-center gap-2 rounded-control transition-colors',
    props.wrap ? 'justify-start text-left' : 'justify-center whitespace-nowrap',
    'focus-visible:outline-2 focus-visible:outline-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
    props.flush ? '' : props.tight ? tightBoxes[props.size] : boxes[props.size],
    props.mono ? 'font-mono text-[13px]' : texts[props.size],
    look.value,
    props.semibold ? 'font-semibold' : inherited.value ? '[font-weight:inherit]' : 'font-medium',
    props.block ? 'w-full' : '',
]);

const inactive = computed(() => props.disabled || props.loading);

const link = kitLink();
</script>

<template>
    <a v-if="props.href && props.download" :class="classes" :href="props.href" download :aria-disabled="inactive ? 'true' : undefined" :tabindex="inactive ? -1 : undefined">
        <slot name="icon" />
        <slot />
        <slot name="trailing" />
    </a>

    <a v-else-if="props.href && props.newTab" :class="classes" :href="props.href" target="_blank" rel="noopener" :aria-disabled="inactive ? 'true' : undefined" :tabindex="inactive ? -1 : undefined">
        <slot name="icon" />
        <slot />
        <slot name="trailing" />
    </a>

    <component :is="link" v-else-if="props.href" :class="classes" :href="props.href" :aria-disabled="inactive ? 'true' : undefined" :tabindex="inactive ? -1 : undefined">
        <slot name="icon" />
        <slot />
        <slot name="trailing" />
    </component>

    <button v-else :class="classes" :type="props.type" :disabled="inactive" :aria-busy="props.loading ? 'true' : undefined">
        <UiSpinner v-if="props.loading" size="sm" />
        <slot v-else name="icon" />
        <slot />
        <slot name="trailing" />
    </button>
</template>
