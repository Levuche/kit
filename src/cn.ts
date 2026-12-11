import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/*
 * tailwind-merge has to know the size presets in theme.css and app.css (and the ones
 * @levuche/ui shares), or it reads text-h1 as a colour and drops the real
 * colour next to it. Keep these lists in step with the @theme blocks.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display',
        'title',
        'small',
        'h1',
        'h2',
        'h3',
        'h4',
        'lead',
        'body',
        'ui',
        'caption',
        'price',
        'logo',
        'app-display',
        'app-title',
        'app-heading',
        'app-metric',
        'app-body',
        'app-body-strong',
        'app-label',
        'app-small',
      ],
      spacing: [
        'gutter',
        'section',
        'hero',
        'card',
        'split',
        'control',
        'control-md',
        'control-lg',
        'app-control-xs',
        'app-control-sm',
        'app-control',
        'app-control-lg',
        'app-sidebar',
        'app-rail',
        'app-topbar',
        'app-panel',
      ],
      container: [
        'layout',
        'article',
        'form',
        'narrow',
        'measure',
        'site',
        'site-wide',
        'app-content',
        'app-form',
      ],
      radius: [
        'tile',
        'card',
        'panel',
        'device',
        'app-xs',
        'app-sm',
        'app-md',
        'app-lg',
        'app-xl',
      ],
      shadow: ['lift', 'app-xs', 'app-md', 'app-lg'],
    },
  },
});

/** Joins class names; later Tailwind classes win over earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
