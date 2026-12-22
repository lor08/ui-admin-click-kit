<script setup lang="ts">
import { useTrans } from './kit';
import { kitLink } from './kit';
import { ChevronRight } from '@lucide/vue';

export interface UiBreadcrumb {
    label: string;
    href?: string;
    /** Names the slot `crumb-<key>` drawn right after this crumb (a picker beside it). */
    key?: string;
    /** The widest the crumb may be, a CSS length ("280px"): a longer label ends in an ellipsis and shows whole on hover. */
    maxWidth?: string;
}

/**
 * Where the reader is: every crumb but the last is a link. A crumb with a
 * `key` is followed by the slot `crumb-<key>` when the page gives one,
 * with `item` and `current`: Click's overview puts a picker of the other
 * cabinets or campaigns beside the crumb (a UiDropdown). Click cuts the
 * name of a cabinet, a campaign or an ad group at 220 to 280px; a crumb
 * with `maxWidth` does the same.
 */
const props = defineProps<{ items: UiBreadcrumb[] }>();

const t = useTrans();
const link = kitLink();

const cut = (item: UiBreadcrumb): { class?: string; style?: { maxWidth: string }; title?: string } =>
    item.maxWidth ? { class: 'truncate', style: { maxWidth: item.maxWidth }, title: item.label } : {};
</script>

<template>
    <nav :aria-label="t('ui.breadcrumbs')" data-test="breadcrumbs">
        <ol class="flex flex-wrap items-center gap-1 text-sm text-ink-muted">
            <li v-for="(item, index) in props.items" :key="`${item.label}-${index}`" class="flex items-center gap-1">
                <ChevronRight v-if="index > 0" class="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
                <component :is="link" v-if="item.href && index < props.items.length - 1" :href="item.href" class="rounded hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-600" v-bind="cut(item)">{{ item.label }}</component>
                <span v-else :aria-current="index === props.items.length - 1 ? 'page' : undefined" :class="index === props.items.length - 1 ? 'text-ink' : ''" v-bind="cut(item)">{{ item.label }}</span>
                <slot v-if="item.key" :name="`crumb-${item.key}`" :item="item" :current="index === props.items.length - 1" />
            </li>
        </ol>
    </nav>
</template>
