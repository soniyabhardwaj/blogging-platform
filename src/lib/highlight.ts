/**
 * Syntax highlighting for code blocks in stories. Only the languages writers
 * are likely to use are registered, which keeps this chunk small.
 */
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import python from 'highlight.js/lib/languages/python';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('css', css);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('python', python);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);
hljs.configure({ ignoreUnescapedHTML: true });

export function highlightAll(blocks: NodeListOf<HTMLElement>) {
  blocks.forEach((block) => {
    if (block.dataset.highlighted) return;
    const lang = [...block.classList].find((c) => c.startsWith('language-'))?.slice(9);
    if (lang && hljs.getLanguage(lang)) {
      hljs.highlightElement(block);
    } else {
      const result = hljs.highlightAuto(block.textContent ?? '');
      block.innerHTML = result.value;
      block.dataset.highlighted = 'yes';
    }
  });
}
