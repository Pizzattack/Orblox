/* Mini moteur de localisation d'ORBLOX.
   Les textes vivent dans des « conteneurs » : locales/<code>.js appelle I18N.add(code, meta, dictionnaire).
   Ajouter une langue = ajouter un fichier locales/xx.js (copie de en.js traduite) + une balise <script> dans index.html
   + son nom dans tools/stamp.py (liste du cache). */
(function () {
  var langs = {}, order = [], cur = 'fr', FALLBACK = 'fr', KEY = 'orblox-lang', listeners = [];
  function store(v) { try { if (v === undefined) return localStorage.getItem(KEY); localStorage.setItem(KEY, v); } catch (e) {} return null; }
  function fmt(s, p) { return p ? s.replace(/\{(\w+)\}/g, function (m, k) { return p[k] !== undefined ? p[k] : m; }) : s; }
  var I18N = {
    add: function (code, meta, dict) { if (!langs[code]) order.push(code); langs[code] = { meta: meta, dict: dict }; },
    list: function () { return order.map(function (c) { return { code: c, name: langs[c].meta.name, flag: langs[c].meta.flag }; }); },
    get lang() { return cur; },
    t: function (key, p) {
      var d = (langs[cur] && langs[cur].dict) || {}, fb = (langs[FALLBACK] && langs[FALLBACK].dict) || {}, k = key;
      if (p && p.n !== undefined) {
        var cat = 'other'; try { cat = new Intl.PluralRules(cur).select(p.n); } catch (e) {}
        if (d[key + '.' + cat] !== undefined) k = key + '.' + cat; else if (d[key + '.other'] !== undefined) k = key + '.other';
      }
      var v = d[k]; if (v === undefined) v = fb[k]; if (v === undefined) v = fb[key]; if (v === undefined) v = key;
      return fmt(v, p);
    },
    set: function (code, silent) {
      if (!langs[code]) return;
      cur = code; store(code); document.documentElement.lang = code; I18N.apply();
      if (!silent) listeners.slice().forEach(function (f) { try { f(code); } catch (e) {} });
    },
    on: function (f) { listeners.push(f); },
    apply: function (root) {
      root = root || document; var t = I18N.t, i, n, a, j, pr;
      n = root.querySelectorAll('[data-i18n]'); for (i = 0; i < n.length; i++) n[i].textContent = t(n[i].getAttribute('data-i18n'));
      n = root.querySelectorAll('[data-i18n-html]'); for (i = 0; i < n.length; i++) n[i].innerHTML = t(n[i].getAttribute('data-i18n-html'));
      n = root.querySelectorAll('[data-i18n-attr]');
      for (i = 0; i < n.length; i++) { a = n[i].getAttribute('data-i18n-attr').split(';'); for (j = 0; j < a.length; j++) { pr = a[j].split(':'); if (pr[1]) n[i].setAttribute(pr[0].trim(), t(pr[1].trim())); } }
      document.title = t('app.title');
    },
    init: function () {
      var s = store(), nav = (navigator.language || 'fr').slice(0, 2).toLowerCase();
      I18N.set(langs[s] ? s : (langs[nav] ? nav : (nav === 'fr' ? 'fr' : 'en')), true);
    }
  };
  window.I18N = I18N; window.t = I18N.t;
})();
