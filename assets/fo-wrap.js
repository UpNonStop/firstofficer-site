/* Keep compound words whole, and keep each sentence of a subhead together
   when the line would otherwise leave a short opener dangling. */
(function () {
  var SKIP = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, TEXTAREA: 1, NOSCRIPT: 1, KBD: 1, SAMP: 1 };
  var SENTENCE_SEL = '.sub, .lede, .msub, .pp-sub, .say';

  function skipEl(el) {
    if (!el || el.nodeType !== 1) return true;
    if (SKIP[el.tagName]) return true;
    if (el.closest && el.closest('code,pre,textarea,script,style,noscript')) return true;
    return false;
  }

  function glueText(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (skipEl(p)) return NodeFilter.FILTER_REJECT;
        return /[A-Za-z]-[A-Za-z]/.test(n.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].nodeValue = nodes[i].nodeValue.replace(/([A-Za-z])-([A-Za-z])/g, '$1\u2011$2');
    }
    var all = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (var j = 0; j < all.length; j++) {
      if (all[j].shadowRoot) glueText(all[j].shadowRoot);
    }
  }

  function wrapSentences(scope) {
    var els = (scope || document).querySelectorAll(SENTENCE_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.querySelector('.snt')) continue;
      if (el.children.length) continue;
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!/[.!?]\s+\S/.test(t)) continue;
      var parts = t.split(/(?<=[.!?])\s+/);
      if (parts.length < 2) continue;
      el.textContent = '';
      for (var k = 0; k < parts.length; k++) {
        var s = document.createElement('span');
        s.className = 'snt';
        s.textContent = parts[k];
        el.appendChild(s);
        if (k < parts.length - 1) el.appendChild(document.createTextNode(' '));
      }
    }
  }

  function run(scope) {
    glueText(scope || document.body || document.documentElement);
    wrapSentences(scope && scope.querySelectorAll ? scope : document);
  }

  function boot() {
    run(document);
    var screen = document.getElementById('screen');
    if (screen && window.MutationObserver) {
      var obs = new MutationObserver(function () { run(screen); });
      obs.observe(screen, { childList: true, subtree: true, characterData: true });
    }
    var header = document.getElementById('fo-header');
    var footer = document.getElementById('fo-footer');
    if (header && header.shadowRoot) glueText(header.shadowRoot);
    if (footer && footer.shadowRoot) glueText(footer.shadowRoot);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () {
    var header = document.getElementById('fo-header');
    var footer = document.getElementById('fo-footer');
    if (header && header.shadowRoot) glueText(header.shadowRoot);
    if (footer && footer.shadowRoot) glueText(footer.shadowRoot);
    run(document);
  });
})();
