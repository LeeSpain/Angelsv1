import React, { useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { staffEs } from '../config/staffEs';

// Swaps known English text on staff screens for Spanish when the language is ES.
// Wrap any staff area in it. Original English is remembered so switching back works.
const ATTRS = ['placeholder', 'title', 'aria-label'];

export const StaffTranslator: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
  const { language } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const originals = useRef(new WeakMap<Node, string>());

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const translateText = (node: Text) => {
      const current = node.nodeValue || '';
      const known = originals.current.get(node);
      const source = known !== undefined && staffEsReverse(current, known) ? known : current;
      if (language === 'es') {
        const es = staffEs(source);
        if (es) {
          originals.current.set(node, source);
          const lead = source.match(/^\s*/)?.[0] ?? '';
          const trail = source.match(/\s*$/)?.[0] ?? '';
          const next = lead + es + trail;
          if (node.nodeValue !== next) node.nodeValue = next;
        }
      } else if (known !== undefined && node.nodeValue !== known) {
        node.nodeValue = known;
      }
    };

    const translateAttrs = (el: Element) => {
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        const key = `data-en-${a}`;
        const orig = el.getAttribute(key);
        if (language === 'es') {
          const source = orig ?? v;
          const es = source ? staffEs(source) : undefined;
          if (es && v !== es) {
            if (orig === null && v) el.setAttribute(key, v);
            el.setAttribute(a, es);
          }
        } else if (orig !== null) {
          el.setAttribute(a, orig);
          el.removeAttribute(key);
        }
      }
    };

    const run = (scope: Node) => {
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n: Node | null = walker.currentNode;
      while (n) {
        if (n.nodeType === Node.TEXT_NODE) translateText(n as Text);
        else if (n.nodeType === Node.ELEMENT_NODE) translateAttrs(n as Element);
        n = walker.nextNode();
      }
    };

    run(root);
    const obs = new MutationObserver((muts) => {
      obs.disconnect();
      for (const m of muts) {
        if (m.type === 'characterData') translateText(m.target as Text);
        else m.addedNodes.forEach((a) => run(a));
      }
      obs.observe(root, { childList: true, subtree: true, characterData: true });
    });
    obs.observe(root, { childList: true, subtree: true, characterData: true });
    return () => obs.disconnect();
  }, [language]);

  return <div ref={ref} className={className}>{children}</div>;
};

// True when `current` is the Spanish we produced for `original` (so we can safely re-derive).
function staffEsReverse(current: string, original: string): boolean {
  const es = staffEs(original);
  return !!es && current.trim() === es;
}
