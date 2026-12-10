/* ---------- 言 · traduction à l'exécution ----------
   Le jeu est écrit en français : chaque phrase y sert de clé. Ce module est
   chargé AVANT le jeu et intercepte tout ce qui devient visible :
     - le dessin sur la toile (fillText / strokeText / measureText) ;
     - le DOM (textContent, innerText, innerHTML, title, aria-label) ;
     - les appels explicites I18N.T(clé, …) du guide et des arts.
   Une clé contenant {0}, {1}… est un gabarit : « Il te manque {0} 銭. » reconnaît
   « Il te manque 12 銭. » et recompose la phrase traduite. Dans une traduction :
     {0}              → la valeur captée (traduite à son tour)
     [0:un|deux|cinq] → forme plurielle selon le nombre capté 0 (règles de la langue)
     [0?oui|non]      → « oui » si la capture 0 n'est pas vide (ex. le « s » du pluriel français)
   Rien n'est traduit si la langue est le français : le jeu reste intact. */
(function () {
  "use strict";
  var W = window, D = document;
  var LANGS = [["fr", "Français"], ["en", "English"], ["es", "Español"], ["pt", "Português"], ["ru", "Русский"],
               ["de", "Deutsch"], ["tr", "Türkçe"], ["pl", "Polski"], ["it", "Italiano"], ["id", "Bahasa Indonesia"], ["ja", "日本語"]];
  var KEYS = /*KEYS*/[];
  var L = "fr", exact = Object.create(null), tpls = [], cache = new Map(), inSplit = 0, outs = new Set();
  var LOG = /[?&]i18n=log/.test(location.search), MISS = Object.create(null);
  var DOT = { en: 1, ja: 1 };           // séparateur décimal « . » (les autres gardent « , »)

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  /* ---- pluriels : 0 = singulier, 1 = « quelques » (ru/pl), 2 = « beaucoup » ---- */
  function pidx(n) {
    n = Math.abs(n);
    var a = n % 10, b = n % 100;
    if (L === "ru") return a === 1 && b !== 11 ? 0 : (a >= 2 && a <= 4 && (b < 12 || b > 14)) ? 1 : 2;
    if (L === "pl") return n === 1 ? 0 : (a >= 2 && a <= 4 && (b < 12 || b > 14)) ? 1 : 2;
    if (L === "pt") return n < 2 ? 0 : 1;
    return n === 1 ? 0 : 1;
  }
  function fill(t, caps, raw) {
    t = t.replace(/\[(\d+)([:?])([^\]]*)\]/g, function (_, i, op, body) {
      var f = body.split("|"), v = raw[i];
      if (op === "?") return v ? f[0] : (f[1] || "");
      var n = parseFloat(String(v).replace(/\s/g, "").replace(",", "."));
      if (isNaN(n)) n = 1;
      return f[Math.min(pidx(n), f.length - 1)];
    });
    t = t.replace(/\{(\d+)#?\}/g, function (_, i) { return caps[i] !== undefined ? caps[i] : ""; });
    return DOT[L] ? t.replace(/(\d),(\d)/g, "$1.$2") : t;
  }

  /* ---- chargement d'un paquet : tableau de traductions aligné sur KEYS ---- */
  function load(code, arr) {
    L = code; exact = Object.create(null); tpls = []; cache.clear(); outs.clear();
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i], t = arr[i];
      if (!t) continue;
      exact[k] = t;
      if (/\{\d+#?\}/.test(k)) {
        var re = "^", last = 0, idx = [], lit = 0, m, g = /\{(\d+)(#?)\}/g;
        while ((m = g.exec(k))) {
          re += esc(k.slice(last, m.index)); lit += m.index - last;
          re += m[2] ? "([+\\-−]?\\d[\\d\\s.,]*[kMGTP]?)" : "(.*?)";
          idx.push(+m[1]); last = m.index + m[0].length;
        }
        re += esc(k.slice(last)) + "$"; lit += k.length - last;
        tpls.push({ re: new RegExp(re), idx: idx, t: t, lit: lit });
      }
    }
    tpls.sort(function (a, b) { return b.lit - a.lit; });
  }

  var SEP = /(\n|\s{2,}|\s[·—]\s)/;
  function lookup(s) {
    var e = exact[s];
    if (e !== undefined) return e;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    if ((m[1] || m[3]) && m[2]) {
      var r = lookup(m[2]);
      if (r !== m[2]) return m[1] + r + m[3];
    }
    var pm = /^([\s\S]*[^\s.!?…])([.!?…]+)$/.exec(s);       // « Le col de Suzuka. »
    if (pm && exact[pm[1]] !== undefined) return exact[pm[1]] + pm[2];
    for (var i = 0; i < tpls.length; i++) {
      var mm = tpls[i].re.exec(s);
      if (mm) {
        var raw = [], caps = [];
        for (var q = 0; q < tpls[i].idx.length; q++) { raw[tpls[i].idx[q]] = mm[q + 1]; caps[tpls[i].idx[q]] = tr(mm[q + 1]); }
        return fill(tpls[i].t, caps, raw);
      }
    }
    if (!inSplit && SEP.test(s)) {            // « nom — description », lignes multiples
      inSplit = 1;
      var parts = s.split(SEP), ch = 0;
      for (var j = 0; j < parts.length; j += 2) {
        var p = parts[j]; if (!p) continue;
        var q = lookup(p); if (q !== p) { parts[j] = q; ch = 1; }
      }
      inSplit = 0;
      if (ch) return parts.join("");
    }
    return s;
  }
  function tr(s) {
    if (L === "fr" || typeof s !== "string" || s.length < 2 || s.length > 1600) return s;
    var c = cache.get(s);
    if (c !== undefined) return c;
    if (outs.has(s)) return s;                // déjà traduit : on ne retraduit pas
    var r = lookup(s);
    if (r !== s) { if (outs.size > 6000) outs.clear(); outs.add(r); }
    if (LOG && r === s && /[a-zàâçéèêëîïôûùüÿœ]{3}/i.test(s) && !MISS[s]) { MISS[s] = 1; (W.I18N_MISS = W.I18N_MISS || []).push(s); }
    if (cache.size > 6000) cache.clear();
    cache.set(s, r);
    return r;
  }
  /* appel explicite : la clé est le gabarit français ; les valeurs ne sont pas traduites */
  function T(key) {
    var raw = Array.prototype.slice.call(arguments, 1), t = L === "fr" ? undefined : exact[key];
    if (t === undefined) {
      if (LOG && L !== "fr" && !MISS[key]) { MISS[key] = 1; (W.I18N_MISS = W.I18N_MISS || []).push(key); }
      t = key;
      if (L === "fr") return t.replace(/\{(\d+)#?\}/g, function (_, i) { return raw[i] !== undefined ? raw[i] : ""; });
    }
    return fill(t, raw.map(function (x) { return x === undefined ? "" : String(x); }), raw);
  }
  /* du HTML dont seuls les textes entre balises sont traduits */
  function trHtml(h) {
    if (L === "fr" || typeof h !== "string") return h;
    return h.replace(/(^|>)([^<>]{2,})(?=<|$)/g, function (m, a, t) {
      var d = t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
      var r = tr(d);
      return r === d ? m : a + r.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    });
  }

  /* ---- crochets : la toile et le DOM ---- */
  var rawIH = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML").set;
  var hooked = 0;
  function hook() {
    if (hooked) return; hooked = 1;
    var P = W.CanvasRenderingContext2D.prototype, oFT = P.fillText, oST = P.strokeText, oMT = P.measureText;
    var fitC = new Map();
    function fit(ctx, t, mw) {          // renvoie [texte traduit, largeur max]
      var r = tr(t);
      if (r === t) return [t, mw];
      if (mw === undefined && r.length > 4) {
        var k = ctx.font + "|" + t, v = fitC.get(k);
        if (v === undefined) {
          var w0 = oMT.call(ctx, t).width, w1 = oMT.call(ctx, r).width;
          v = w1 > w0 * 1.18 + 8 ? w0 * 1.18 + 8 : 0;
          if (fitC.size > 4000) fitC.clear();
          fitC.set(k, v);
        }
        if (v) mw = v;
      }
      return [r, mw];
    }
    P.fillText = function (t, x, y, mw) {
      if (typeof t === "string") { var f = fit(this, t, mw); t = f[0]; mw = f[1]; }
      return mw === undefined ? oFT.call(this, t, x, y) : oFT.call(this, t, x, y, mw);
    };
    P.strokeText = function (t, x, y, mw) {
      if (typeof t === "string") { var f = fit(this, t, mw); t = f[0]; mw = f[1]; }
      return mw === undefined ? oST.call(this, t, x, y) : oST.call(this, t, x, y, mw);
    };
    P.measureText = function (t) { return oMT.call(this, typeof t === "string" ? tr(t) : t); };

    function wrap(proto, name, fn) {
      var d = Object.getOwnPropertyDescriptor(proto, name);
      if (!d || !d.set) return;
      Object.defineProperty(proto, name, { get: d.get, set: function (v) { d.set.call(this, fn.call(this, v)); }, configurable: true, enumerable: d.enumerable });
    }
    var skip = /^(SCRIPT|STYLE)$/;
    wrap(Node.prototype, "textContent", function (v) { return (typeof v === "string" && !skip.test(this.nodeName)) ? tr(v) : v; });
    wrap(HTMLElement.prototype, "innerText", function (v) { return typeof v === "string" ? tr(v) : v; });
    wrap(Element.prototype, "innerHTML", function (v) { return (typeof v === "string" && !skip.test(this.nodeName)) ? trHtml(v) : v; });
    wrap(HTMLElement.prototype, "title", function (v) { return typeof v === "string" ? tr(v) : v; });
    var oSA = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (n, v) {
      if (typeof v === "string" && (n === "title" || n === "aria-label" || n === "alt" || n === "placeholder")) v = tr(v);
      return oSA.call(this, n, v);
    };
  }
  /* le HTML déjà là (titres, boutons, légendes) */
  function walk(root) {
    if (L === "fr") return;
    var tw = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = tw.nextNode())) { if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) && /\S/.test(n.nodeValue)) list.push(n); }
    list.forEach(function (t) { var r = tr(t.nodeValue); if (r !== t.nodeValue) t.nodeValue = r; });
    root.querySelectorAll("[title],[aria-label],[alt],[placeholder]").forEach(function (el) {
      ["title", "aria-label", "alt", "placeholder"].forEach(function (a) {
        var v = el.getAttribute(a); if (v) { var r = tr(v); if (r !== v) el.setAttribute(a, r); }
      });
    });
    var t = tr(D.title); if (t !== D.title) D.title = t;
  }

  /* ---- choix de la langue ---- */
  function norm(c) {
    c = String(c || "").toLowerCase().replace("_", "-");
    var b = c.split("-")[0];
    if (b === "in") b = "id";
    return LANGS.some(function (l) { return l[0] === b; }) ? b : "";
  }
  function detect(sdk) {
    var c = "", q = /[?&]lang=([a-zA-Z-]+)/.exec(location.search);
    if (q && norm(q[1])) return norm(q[1]);
    try { c = LSget("itto.lang"); } catch (e) {}
    if (norm(c)) return norm(c);
    try { c = sdk && sdk.user && sdk.user.systemInfo && sdk.user.systemInfo.locale; if (norm(c)) return norm(c); } catch (e) {}
    var nl = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]);
    for (var i = 0; i < nl.length; i++) if (norm(nl[i])) return norm(nl[i]);
    return "en";
  }
  function LSget(k) { return W.LS ? W.LS.getItem(k) : localStorage.getItem(k); }
  function pack(code, arr) { W.__i18nPack = { code: code, arr: arr }; }
  function fetchPack(code) {
    return new Promise(function (ok) {
      if (code === "fr") return ok("fr");
      var s = D.createElement("script"), done = 0;
      function fin(r) { if (!done) { done = 1; ok(r); } }
      s.src = "lang/" + code + ".js"; s.async = true;
      s.onload = function () { var p = W.__i18nPack; if (p && p.code === code) { load(code, p.arr); fin(code); } else fin("fr"); };
      s.onerror = function () { fin("fr"); };
      D.head.appendChild(s);
      setTimeout(function () { fin("fr"); }, 4000);
    });
  }
  function start() { D.documentElement.lang = L; hook(); walk(D.body); }
  function set(code) {          // change de langue : on enregistre puis on recharge
    try { if (typeof svSauver === "function") svSauver(1); } catch (e) {}
    try { W.LS.setItem("itto.lang", code); } catch (e) {}
    location.reload();
  }

  W.I18N = { LANGS: LANGS, T: T, tr: tr, trHtml: trHtml, detect: detect, fetchPack: fetchPack, pack: pack,
             start: start, set: set, walk: walk, raw: function (el, h) { rawIH.call(el, h); }, get lang() { return L; }, get dot() { return DOT[L] ? "." : ","; } };
})();
