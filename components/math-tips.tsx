'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Math term tooltips (the \tip macro in next.config.mjs emits data-tip).
 *
 * - One shared bubble, positioned above the whole equation so it never
 *   covers neighboring parts of the formula.
 * - Listeners are delegated to the document, so they work regardless of
 *   when the math content appears.
 * - KaTeX places surrounding spacing glue (.mspace) *inside* annotated
 *   spans, making the hover highlight overhang the glyph — moved out once
 *   per term (eagerly on mount/navigation, lazily as a fallback on hover).
 */

function fixSpacing(el: HTMLElement) {
  if (el.dataset.tipFixed) return;
  el.dataset.tipFixed = '1';
  while (el.lastElementChild?.classList.contains('mspace')) {
    el.parentElement?.insertBefore(el.lastElementChild, el.nextSibling);
  }
  while (el.firstElementChild?.classList.contains('mspace')) {
    el.parentElement?.insertBefore(el.firstElementChild, el);
  }
}

export function MathTips() {
  const pathname = usePathname();

  useEffect(() => {
    document
      .querySelectorAll<HTMLElement>('.katex [data-tip]')
      .forEach(fixSpacing);
  }, [pathname]);

  useEffect(() => {
    const bubble = document.createElement('div');
    bubble.className = 'math-tip-bubble';
    document.body.appendChild(bubble);
    const highlight = document.createElement('div');
    highlight.className = 'math-tip-highlight';
    document.body.appendChild(highlight);

    const hide = () => {
      bubble.style.opacity = '0';
      highlight.style.opacity = '0';
    };

    const over = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(
        '.katex [data-tip], .term[data-tip]',
      );
      if (!el) {
        hide();
        return;
      }
      // Prose terms (components/term.tsx): a card just below the word.
      if (el.classList.contains('term')) {
        const r = el.getBoundingClientRect();
        highlight.style.left = `${r.left - 2}px`;
        highlight.style.top = `${r.top - 1}px`;
        highlight.style.width = `${r.width + 4}px`;
        highlight.style.height = `${r.height + 2}px`;
        highlight.style.opacity = '1';
        bubble.textContent = el.getAttribute('data-tip') || '';
        bubble.className = 'math-tip-bubble math-tip-bubble--term';
        bubble.style.maxWidth = '300px';
        const half = Math.min(150, window.innerWidth / 2 - 8);
        const cx = Math.min(Math.max(r.left + r.width / 2, half + 8), window.innerWidth - half - 8);
        bubble.style.left = `${cx}px`;
        bubble.style.top = `${r.bottom + 6}px`;
        bubble.style.opacity = '1';
        return;
      }
      fixSpacing(el);
      const eq = el.closest('.katex-display') || el.closest('.katex') || el;
      const eqRect = eq.getBoundingClientRect();

      // The term's true visual extent. Horizontal: the span's own box is
      // reliable. Vertical: union over descendants, because KaTeX spans'
      // boxes exclude below-baseline depth. (Don't union horizontally —
      // KaTeX draws radical rules with clipped 400em-wide SVGs whose
      // bounding boxes would swallow the page.)
      const t = el.getBoundingClientRect();
      let top = t.top;
      let bottom = t.bottom;
      el.querySelectorAll('*').forEach((c) => {
        const r = c.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        top = Math.min(top, r.top);
        bottom = Math.max(bottom, r.bottom);
      });
      const termRect = new DOMRect(t.left, top, t.width, bottom - top);

      highlight.style.left = `${termRect.left - 2}px`;
      highlight.style.top = `${termRect.top - 2}px`;
      highlight.style.width = `${termRect.width + 4}px`;
      highlight.style.height = `${termRect.height + 4}px`;
      highlight.style.opacity = '1';
      bubble.textContent = el.getAttribute('data-tip') || '';

      // Prefer the empty flank left of the centered formula (a margin note —
      // it can never cover prose or the formula itself). Fall back to above
      // the equation when the flank is too narrow. In display mode, .katex
      // and .katex-html are full-width blocks; the visual formula is the
      // centered inline .base span(s).
      const display = el.closest('.katex-display');
      const bases = display
        ? Array.from(display.querySelectorAll('.katex-html .base'))
        : [];
      const formulaLeft = bases.length
        ? Math.min(...bases.map((b) => b.getBoundingClientRect().left))
        : eqRect.left;
      const flank = formulaLeft - eqRect.left;

      if (flank > 160) {
        bubble.className = 'math-tip-bubble math-tip-bubble--margin';
        bubble.style.maxWidth = `${Math.min(240, flank - 24)}px`;
        bubble.style.left = `${formulaLeft - 12}px`;
        bubble.style.top = `${termRect.top + termRect.height / 2}px`;
      } else {
        // No flank (narrow viewport or inline math): note below the equation,
        // where the display margin leaves clear space.
        bubble.className = 'math-tip-bubble math-tip-bubble--below';
        bubble.style.maxWidth = `${Math.max(eqRect.width - 24, 200)}px`;
        bubble.style.left = `${eqRect.left + eqRect.width / 2}px`;
        bubble.style.top = `${eqRect.bottom + 4}px`;
      }
      bubble.style.opacity = '1';
    };

    // Touch and keyboard: a tap or focus on a prose term shows its note
    // (touch screens have no hover); tapping anywhere else hides it.
    const click = (e: MouseEvent) => {
      const term = (e.target as Element | null)?.closest?.('.term[data-tip]');
      if (term) over({ target: term } as unknown as MouseEvent);
      else hide();
    };
    const focus = (e: FocusEvent) => {
      const term = (e.target as Element | null)?.closest?.('.term[data-tip]');
      if (term) over({ target: term } as unknown as MouseEvent);
    };

    document.addEventListener('mouseover', over);
    document.addEventListener('click', click);
    document.addEventListener('focusin', focus);
    document.addEventListener('focusout', hide);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      document.removeEventListener('mouseover', over);
      document.removeEventListener('click', click);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('focusout', hide);
      window.removeEventListener('scroll', hide);
      bubble.remove();
      highlight.remove();
    };
  }, []);

  return null;
}
