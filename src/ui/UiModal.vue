<script setup lang="ts">
import UiIconButton from './UiIconButton.vue';
import { useTrans } from './kit';
import { CircleCheck, CircleX, Info, TriangleAlert, X } from '@lucide/vue';
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui';

type Size = 'sm' | 'md' | 'lg' | 'xl' | '2xl';
type Icon = 'info' | 'warning' | 'success' | 'danger';

/**
 * A dialog over the page: focus is trapped inside, Escape and the backdrop
 * ask to close, focus returns to where it was. The parent owns `open`.
 * `icon` puts a sign before the title (Click's confirmations: a warning
 * before the question, a tick on the result); the `meta` slot is a row of
 * badges above the title, as Click's entity card names its level and
 * status there.
 */
const props = withDefaults(defineProps<{ open: boolean; title: string; description?: string | null; size?: Size; icon?: Icon | null }>(), {
    description: null,
    size: 'md',
    icon: null,
});

const emit = defineEmits<{ close: [] }>();

const t = useTrans();

const sizes: Record<Size, string> = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', '2xl': 'max-w-[80rem]' };

const icons = { info: Info, warning: TriangleAlert, success: CircleCheck, danger: CircleX } as const;
const iconTones: Record<Icon, string> = { info: 'text-info', warning: 'text-warning', success: 'text-success', danger: 'text-danger' };

function onOpenChange(open: boolean): void {
    if (!open) {
        emit('close');
    }
}

/** The first control of the dialog gets the focus; without one, reka's default (the first focusable, the close button) stands. */
function focusFirstControl(event: Event): void {
    const content = event.target;
    if (!(content instanceof HTMLElement)) {
        return;
    }
    const control = content.querySelector<HTMLElement>('input:not([type=hidden]), textarea, select');
    if (control) {
        event.preventDefault();
        control.focus();
    }
}
</script>

<template>
    <DialogRoot :open="props.open" @update:open="onOpenChange">
        <DialogPortal>
            <DialogOverlay class="fixed inset-0 z-40 bg-scrim/40" data-test="backdrop" />
            <DialogContent
                class="fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-card border border-line bg-surface shadow-xl focus:outline-none"
                :class="sizes[props.size]"
                aria-modal="true"
                v-bind="props.description ? {} : { 'aria-describedby': undefined }"
                @open-auto-focus="focusFirstControl"
            >
                <header class="flex items-start justify-between gap-4 px-6 pt-6">
                    <div class="min-w-0">
                        <div v-if="$slots.meta" class="mb-1 flex flex-wrap items-center gap-1.5" data-test="modal-meta"><slot name="meta" /></div>
                        <DialogTitle class="flex items-start gap-2 text-base font-semibold text-ink">
                            <component :is="icons[props.icon]" v-if="props.icon" class="mt-0.5 h-5 w-5 shrink-0" :class="iconTones[props.icon]" aria-hidden="true" :data-icon="props.icon" />
                            <span>{{ props.title }}</span>
                        </DialogTitle>
                        <DialogDescription v-if="props.description" class="mt-1 text-sm text-ink-muted">{{ props.description }}</DialogDescription>
                    </div>
                    <DialogClose as-child>
                        <UiIconButton :label="t('ui.close')" size="sm" class="-mr-2 -mt-1"><X /></UiIconButton>
                    </DialogClose>
                </header>
                <div class="overflow-y-auto px-6 py-4">
                    <slot />
                </div>
                <footer v-if="$slots.footer" class="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">
                    <slot name="footer" />
                </footer>
            </DialogContent>
        </DialogPortal>
    </DialogRoot>
</template>
