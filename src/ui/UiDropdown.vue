<script setup lang="ts">
import { DropdownMenuContent, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui';
import { nextTick, ref } from 'vue';

/**
 * A menu under a trigger: arrow keys move, Enter picks, Escape closes.
 * The trigger goes in the `trigger` slot (one element), the items
 * (UiDropdownItem, UiDropdownSeparator) in the default slot. Bound with
 * `v-model:open` the parent knows when it opens (to load the items, as
 * Click's crumb picker does) and can close it; `maxHeight` makes a long
 * list scroll, and on opening the active item scrolls into view.
 */
const props = withDefaults(defineProps<{ align?: 'start' | 'end'; side?: 'top' | 'bottom' | 'left' | 'right'; open?: boolean; maxHeight?: string | null }>(), {
    align: 'end',
    side: 'bottom',
    open: undefined,
    maxHeight: null,
});

const emit = defineEmits<{ 'update:open': [open: boolean] }>();

const content = ref<{ $el: unknown } | null>(null);

async function onOpenChange(open: boolean): Promise<void> {
    emit('update:open', open);
    if (!open) {
        return;
    }
    await nextTick();
    const menu = content.value?.$el;
    if (menu instanceof HTMLElement) {
        menu.querySelector<HTMLElement>('[data-active]')?.scrollIntoView?.({ block: 'nearest' });
    }
}
</script>

<template>
    <DropdownMenuRoot :open="props.open" @update:open="onOpenChange">
        <DropdownMenuTrigger as-child>
            <slot name="trigger" />
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
            <DropdownMenuContent
                ref="content"
                :align="props.align"
                :side="props.side"
                :side-offset="6"
                class="z-50 min-w-44 rounded-card border border-line bg-surface p-1 shadow-lg focus:outline-none"
                :class="props.maxHeight ? 'overflow-y-auto' : ''"
                :style="props.maxHeight ? { maxHeight: props.maxHeight } : undefined"
                data-test="menu"
            >
                <slot />
            </DropdownMenuContent>
        </DropdownMenuPortal>
    </DropdownMenuRoot>
</template>
