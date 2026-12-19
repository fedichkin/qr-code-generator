/* @ds-bundle: {"format":4,"namespace":"QRDS","components":[{"name":"Button"},{"name":"IconButton"},{"name":"Icon"},{"name":"LanguageSwitch"},{"name":"TypePills"},{"name":"SuggestBar"},{"name":"MainInput"},{"name":"CapacityMeter"},{"name":"HintPlate"},{"name":"TextField"},{"name":"PhonePrefixPicker"},{"name":"Checkbox"},{"name":"Segmented"},{"name":"OptionButtons"},{"name":"Chip"},{"name":"SwatchPicker"},{"name":"ShapeOption"},{"name":"PresetTile"},{"name":"Accordion"},{"name":"WarningPanel"},{"name":"QRPreview"},{"name":"StickyPreviewBar"},{"name":"DownloadActions"},{"name":"DropZone"}]} */
(function () {
  var React = window.React; if (!React) return;
  var h = React.createElement, useState = React.useState, useEffect = React.useEffect, useRef = React.useRef, Frag = React.Fragment;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }

  /* ---------- Icons: Tabler outline, stroke 2 ---------- */
  var ICONS = {
    'x': ['M18 6l-12 12', 'M6 6l12 12'],
    'alert-circle': ['M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0', 'M12 8v4', 'M12 16h.01'],
    'selector': ['M8 9l4 -4l4 4', 'M16 15l-4 4l-4 -4'],
    'search': ['M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 'M21 21l-6 -6'],
    'check': ['M5 12l5 5l10 -10'],
    'download': ['M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2', 'M7 11l5 5l5 -5', 'M12 4l0 12'],
    'upload': ['M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2', 'M7 9l5 -5l5 5', 'M12 4l0 12'],
    'copy': ['M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666', 'M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1'],
    'share-2': ['M8 9h-1a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-8a2 2 0 0 0 -2 -2h-1', 'M12 14v-11', 'M9 6l3 -3l3 3'],
    'chevron-down': ['M6 9l6 6l6 -6'],
    'plus': ['M12 5l0 14', 'M5 12l14 0'],
    'lock': ['M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6', 'M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0', 'M8 11v-4a4 4 0 1 1 8 0v4']
  };
  function Icon(p) {
    var d = ICONS[p.name] || [];
    return h('svg', { width: p.size || 18, height: p.size || 18, viewBox: '0 0 24 24', fill: 'none', stroke: p.color || 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', style: p.style },
      d.map(function (x, i) { return h('path', { key: i, d: x }); }));
  }
  Icon.names = Object.keys(ICONS);

  /* ---------- QR geometry (same maths as the app) ---------- */
  var cache = {};
  function matrix(text, ec) {
    var q = window.qrcode; if (!q || !text) return null;
    var key = ec + '|' + text; if (cache[key]) return cache[key];
    q.stringToBytes = q.stringToBytesFuncs['UTF-8'];
    var qr = q(0, ec || 'M'); qr.addData(text, 'Byte'); qr.make();
    var n = qr.getModuleCount(), m = [];
    for (var r = 0; r < n; r++) { m.push([]); for (var c = 0; c < n; c++) m[r].push(qr.isDark(r, c)); }
    return (cache[key] = m);
  }
  function f3(v) { return Math.round(v * 1000) / 1000; }
  function rr(x, y, w, hh, r) {
    if (r <= 0) return 'M' + f3(x) + ' ' + f3(y) + 'h' + f3(w) + 'v' + f3(hh) + 'h' + f3(-w) + 'Z';
    r = Math.min(r, w / 2, hh / 2);
    var a = function (dx, dy) { return 'a' + f3(r) + ' ' + f3(r) + ' 0 0 1 ' + f3(dx) + ' ' + f3(dy); };
    return 'M' + f3(x + r) + ' ' + f3(y) + 'h' + f3(w - 2 * r) + a(r, r) + 'v' + f3(hh - 2 * r) + a(-r, r) + 'h' + f3(-(w - 2 * r)) + a(-r, -r) + 'v' + f3(-(hh - 2 * r)) + a(r, -r) + 'Z';
  }
  function rad(shape, size) { return shape === 'circle' ? size / 2 : shape === 'rounded' ? size * 0.3 : 0; }
  function paths(m, st) {
    if (!m) return { t: 29, dots: '', frames: '', pupils: '' };
    var n = m.length, q = 4, t = n + 8, ins = st.dot === 'square' ? 0 : 0.05, s = 1 - 2 * ins, dots = '', frames = '', pupils = '';
    var eye = function (r, c) { return (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7); };
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (m[r][c] && !eye(r, c)) dots += rr(c + q + ins, r + q + ins, s, s, rad(st.dot, s));
    [[0, 0], [0, n - 7], [n - 7, 0]].forEach(function (p) {
      var y = p[0] + q, x = p[1] + q;
      frames += rr(x, y, 7, 7, rad(st.frame, 7)) + rr(x + 1, y + 1, 5, 5, rad(st.frame, 5));
      pupils += rr(x + 2, y + 2, 3, 3, rad(st.pupilShape, 3));
    });
    return { t: t, dots: dots, frames: frames, pupils: pupils };
  }
  function lum(hex) {
    var v = [1, 3, 5].map(function (i) { var c = parseInt(hex.substr(i, 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  var PRESETS = {
    classic: { name: 'Класика', module: '#000000', background: '#ffffff', pupil: null, dot: 'square', frame: 'square', pupilShape: 'square' },
    soft: { name: "М'який", module: '#2a1e16', background: '#fff6dc', pupil: '#9a3b12', dot: 'rounded', frame: 'rounded', pupilShape: 'rounded' },
    bubbles: { name: 'Бульбашки', module: '#4b2a4f', background: '#fbe1e1', pupil: null, dot: 'circle', frame: 'circle', pupilShape: 'circle' },
    garden: { name: 'Сад', module: '#4a5a1c', background: '#e3eedb', pupil: '#2a1e16', dot: 'rounded', frame: 'circle', pupilShape: 'square' },
    wine: { name: 'Вино', module: '#7a1f2b', background: '#fde8d7', pupil: null, dot: 'circle', frame: 'rounded', pupilShape: 'circle' }
  };
  function QRCodeSvg(p) {
    var st = p.look || PRESETS.classic, grey = !!p.grey;
    var g = paths(matrix(p.value || 'https://example.com/qr', p.ec || 'M'), st), t = g.t;
    var fg = grey ? '#9a9a9a' : st.module, eyeC = grey ? '#9a9a9a' : (st.pupil || st.module);
    var bg = p.transparent ? null : grey ? '#f2f2f2' : st.background;
    var label = p.frameLabel, frame = label ? (p.frameStyle || 'below') : 'none';
    var fs = t * 0.085, lh = fs * 1.2, pad = fs * 0.55, H = pad * 2 + lh, vb = '0 0 ' + t + ' ' + t, codeY = 0, frD = '', ty = 0;
    if (frame === 'below') { vb = '0 0 ' + t + ' ' + (t + H + t * 0.03); frD = rr(0, t + t * 0.03, t, H, t * 0.05); ty = t + t * 0.03 + pad; }
    if (frame === 'above') { vb = '0 0 ' + t + ' ' + (t + H + t * 0.03); frD = rr(0, 0, t, H, t * 0.05); codeY = H + t * 0.03; ty = pad; }
    if (frame === 'badge') { var b = t * 0.04; vb = (-b) + ' ' + (-b) + ' ' + (t + 2 * b) + ' ' + (t + 2 * b + H); frD = rr(-b, -b, t + 2 * b, t + 2 * b + H, t * 0.07) + rr(0, 0, t, t, t * 0.03); ty = t + b * 0.5 + pad; }
    var frText = lum(fg) > 0.4 ? '#111111' : '#ffffff';
    return h('svg', { viewBox: vb, role: p.decorative ? null : 'img', 'aria-hidden': p.decorative ? 'true' : null, 'aria-label': p.decorative ? null : (p.label || 'QR code'), style: p.style },
      frame !== 'none' ? h(Frag, null,
        h('path', { d: frD, fill: fg, fillRule: 'evenodd' }),
        h('text', { x: t / 2, y: ty + fs * 0.95, textAnchor: 'middle', fontFamily: 'Unbounded, sans-serif', fontWeight: 700, fontSize: fs, fill: frText }, label)) : null,
      h('g', { transform: 'translate(0 ' + codeY + ')' },
        bg ? h('rect', { x: 0, y: 0, width: t, height: t, fill: bg }) : null,
        h('path', { d: g.dots, fill: fg }),
        h('path', { d: g.frames, fill: fg, fillRule: 'evenodd' }),
        h('path', { d: g.pupils, fill: eyeC })));
  }

  /* ---------- Actions ---------- */
  function Button(p) {
    var v = p.variant || 'plain', s = p.size || 'md';
    return h('button', { type: 'button', className: cx('qr-btn', 'qr-btn-' + s, 'qr-btn-' + v, p.className), onClick: p.disabled ? null : p.onClick, 'aria-disabled': p.disabled ? 'true' : null, 'aria-label': p.ariaLabel, title: p.title },
      p.icon ? h(Icon, { name: p.icon, size: s === 'md' && v === 'soft' ? 17 : 18 }) : null,
      v === 'soft' ? h('span', null, p.children) : p.children);
  }
  function IconButton(p) {
    return h('button', { type: 'button', className: cx('qr-icon-btn', p.tone === 'ghost' && 'qr-icon-btn-ghost'), 'aria-label': p.label, onClick: p.onClick },
      h(Icon, { name: p.icon || 'x', size: p.tone === 'ghost' ? 16 : 18 }));
  }

  /* ---------- Hero ---------- */
  function LanguageSwitch(p) {
    var opts = p.options || [['en', 'English'], ['uk', 'Українська'], ['es', 'Español']];
    var st = useState(p.value || 'uk'), val = st[0], set = st[1];
    return h('div', { className: 'qr-lang', role: 'group', 'aria-label': 'Language' }, opts.map(function (o) {
      return h('button', { key: o[0], type: 'button', 'aria-current': val === o[0] ? 'true' : 'false', onClick: function () { set(o[0]); p.onChange && p.onChange(o[0]); } }, o[1]);
    }));
  }
  function TypePills(p) {
    var opts = p.options || [['text', 'Текст або посилання'], ['wifi', 'Wi-Fi'], ['contact', 'Контакт'], ['email', 'Email'], ['sms', 'SMS'], ['phone', 'Дзвінок'], ['msgr', 'Месенджер']];
    var st = useState(p.value || opts[0][0]), val = st[0], set = st[1];
    return h('div', { className: 'qr-pills', role: 'radiogroup', 'aria-label': p.label || 'Що закодувати' }, opts.map(function (o) {
      return h('button', { key: o[0], type: 'button', role: 'radio', className: 'qr-pill', 'aria-checked': val === o[0] ? 'true' : 'false', onClick: function () { set(o[0]); p.onChange && p.onChange(o[0]); } }, o[1]);
    }));
  }
  function SuggestBar(p) {
    var st = useState(true); if (!st[0]) return null;
    return h('div', { className: 'qr-suggest', role: 'region', 'aria-label': 'Language', lang: p.lang },
      h('span', null, p.text), h('button', { type: 'button', className: 'qr-suggest-go', onClick: p.onAccept }, p.action),
      h(IconButton, { tone: 'ghost', icon: 'x', label: 'Close', onClick: function () { st[1](false); } }));
  }

  /* ---------- Input card ---------- */
  function CapacityMeter(p) {
    var pct = p.pct || 0;
    return h('div', { className: 'qr-cap' },
      h('div', { className: 'qr-cap-track', 'aria-hidden': 'true' }, h('div', { className: cx('qr-cap-fill', pct > 100 ? 'is-over' : pct > 80 && 'is-caution'), style: { width: Math.min(100, pct) + '%' } })),
      h('span', { className: 'qr-cap-text' }, p.text || ('Зайнято ' + pct + '% доступного місця')));
  }
  function HintPlate(p) {
    return h('div', { className: 'qr-hint', role: 'status' }, h(Icon, { name: 'alert-circle' }),
      h('span', { className: 'qr-hint-text' }, p.text),
      p.action ? h(Button, { variant: 'primary', size: 'sm', onClick: p.onAction }, p.action) : null,
      p.secondary ? h(Button, { variant: 'plain', size: 'sm', onClick: p.onSecondary }, p.secondary) : null);
  }
  function MainInput(p) {
    var st = useState(p.value || ''), v = st[0], set = st[1], fo = useState(!!p.focused);
    return h('div', { className: cx('qr-card', fo[0] && 'is-focus') },
      h('div', { className: 'qr-card-row' },
        h('label', { htmlFor: p.id || 'qr-main', className: 'qr-sr' }, p.label || 'Текст або посилання'),
        h('textarea', { id: p.id || 'qr-main', rows: 2, value: v, placeholder: p.placeholder || 'Введіть або вставте текст чи посилання…', spellCheck: false, autoComplete: 'off',
          onChange: function (e) { set(e.target.value); p.onChange && p.onChange(e.target.value); }, onFocus: function () { fo[1](true); }, onBlur: function () { fo[1](!!p.focused); } }),
        v ? h(IconButton, { icon: 'x', label: 'Clear', onClick: function () { set(''); } }) : null),
      p.hint ? h(HintPlate, p.hint) : null,
      h('div', { className: 'qr-card-foot' }, h(CapacityMeter, { pct: p.pct != null ? p.pct : Math.min(999, Math.round(new Blob([v]).size / 504 * 100)) })));
  }

  /* ---------- Fields ---------- */
  function TextField(p) {
    var id = p.id || ('f-' + (p.label || '').length + Math.random().toString(36).slice(2, 6));
    var st = useState(p.value || ''), sh = useState(false);
    var type = p.toggle ? (sh[0] ? 'text' : 'password') : (p.type || 'text');
    var control = p.multiline
      ? h('textarea', { id: id, rows: 2, className: 'qr-input', value: st[0], onChange: function (e) { st[1](e.target.value); } })
      : h('input', { id: id, type: type, className: cx('qr-input', p.error && 'is-error'), value: st[0], placeholder: p.placeholder, autoComplete: 'off', spellCheck: false, 'aria-invalid': p.error ? 'true' : null, onChange: function (e) { st[1](e.target.value); } });
    return h('div', { className: 'qr-field', style: p.wide ? { gridColumn: '1 / -1' } : null },
      h('label', { htmlFor: id, className: 'qr-field-label' }, p.label, p.required ? ' *' : null),
      h('div', { className: 'qr-field-row' }, p.prefix || null, control,
        p.toggle ? h('button', { type: 'button', className: 'qr-field-toggle', onClick: function () { sh[1](!sh[0]); } }, sh[0] ? p.toggle[1] : p.toggle[0]) : null),
      p.error ? h('span', { className: 'qr-field-error', role: 'status' }, p.error) : null);
  }
  var COUNTRIES = [['UA', '+380', 'Україна'], ['ES', '+34', 'Іспанія'], ['PL', '+48', 'Польща'], ['DE', '+49', 'Німеччина'], ['FR', '+33', 'Франція'], ['IT', '+39', 'Італія'], ['PT', '+351', 'Португалія'], ['GB', '+44', 'Велика Британія'], ['US', '+1', 'США'], ['AT', '+43', 'Австрія'], ['BE', '+32', 'Бельгія']];
  function PhonePrefixPicker(p) {
    var list = p.countries || COUNTRIES;
    var vs = useState(p.value || 'UA'), val = vs[0], setVal = vs[1];
    var os = useState(!!p.open), open = os[0], setOpen = os[1];
    var qs = useState(p.query || ''), q = qs[0], setQ = qs[1];
    var as = useState(0), act = as[0], setAct = as[1];
    var inp = useRef(null);
    var ql = q.trim().toLowerCase();
    var opts = list.filter(function (c) { return !ql || c[2].toLowerCase().indexOf(ql) >= 0 || c[1].indexOf(ql.replace(/^\+?/, '+')) === 0 || c[0].toLowerCase() === ql; });
    var cur = list.filter(function (c) { return c[0] === val; })[0] || list[0];
    useEffect(function () { if (open && inp.current && !p.open) inp.current.focus(); }, [open]);
    function pick(c) { setVal(c[0]); setOpen(false); setQ(''); }
    function onKey(e) {
      if (e.key === 'Escape') { setOpen(false); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setAct(Math.min(opts.length - 1, act + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(Math.max(0, act - 1)); }
      else if (e.key === 'Enter' && open && opts[act]) { e.preventDefault(); pick(opts[act]); }
    }
    return h('div', { className: 'qr-pk', onKeyDown: onKey },
      h('button', { type: 'button', className: 'qr-pk-trigger', 'aria-haspopup': 'listbox', 'aria-expanded': open ? 'true' : 'false', 'aria-label': 'Код країни: ' + cur[0] + ' ' + cur[1], onClick: function () { setOpen(!open); setAct(0); } },
        h('span', { className: 'qr-iso' }, cur[0]), h('span', null, cur[1]), h(Icon, { name: 'selector', size: 16 })),
      open ? h('div', { className: 'qr-pk-pop' },
        h('div', { className: 'qr-pk-search' }, h(Icon, { name: 'search' }),
          h('input', { ref: inp, type: 'text', role: 'combobox', 'aria-expanded': 'true', 'aria-label': 'Пошук країни або коду', placeholder: 'Пошук країни або коду', value: q, autoComplete: 'off', spellCheck: false, onChange: function (e) { setQ(e.target.value); setAct(0); } })),
        h('div', { className: 'qr-pk-list', role: 'listbox', 'aria-label': 'Код країни' },
          opts.map(function (c, i) {
            return h('button', { key: c[0], type: 'button', role: 'option', tabIndex: -1, 'aria-selected': c[0] === val ? 'true' : 'false', className: cx('qr-pk-opt', i === act && 'is-active'), onMouseDown: function (e) { e.preventDefault(); pick(c); }, onMouseEnter: function () { setAct(i); } },
              h('span', { className: 'qr-pk-opt-iso' }, c[0]), h('span', { className: 'qr-pk-opt-name' }, c[2]), h('span', { className: 'qr-pk-opt-dial' }, c[1]),
              h('span', { className: 'qr-pk-opt-check' }, c[0] === val ? h(Icon, { name: 'check' }) : null));
          }),
          opts.length ? null : h('p', { className: 'qr-pk-empty' }, 'Країн не знайдено'))) : null);
  }
  function Checkbox(p) {
    var st = useState(!!p.checked);
    return h('label', { className: 'qr-check', style: p.strong ? { fontWeight: 600 } : null }, h('input', { type: 'checkbox', checked: st[0], onChange: function () { st[1](!st[0]); } }), p.label);
  }

  /* ---------- Selection ---------- */
  function useSel(p, d) { var s = useState(p.value != null ? p.value : d); return [s[0], function (v) { s[1](v); p.onChange && p.onChange(v); }]; }
  function Segmented(p) {
    var opts = p.options, s = useSel(p, opts[0][0]);
    return h('div', { className: 'qr-seg', role: 'group', 'aria-label': p.label }, opts.map(function (o) {
      return h('button', { key: o[0], type: 'button', 'aria-pressed': s[0] === o[0] ? 'true' : 'false', onClick: function () { s[1](o[0]); }, style: p.minWidth ? { minWidth: p.minWidth } : null }, o[1]);
    }));
  }
  function OptionButtons(p) {
    var opts = p.options, s = useSel(p, opts[0][0]);
    return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
      p.label ? h('span', { className: 'qr-group-label' }, p.label) : null,
      h('div', { className: 'qr-opts', role: 'radiogroup', 'aria-label': p.label }, opts.map(function (o) {
        return h('button', { key: o[0], type: 'button', role: 'radio', className: 'qr-opt', 'aria-checked': s[0] === o[0] ? 'true' : 'false', onClick: function () { s[1](o[0]); } }, o[1]);
      })),
      p.note && s[0] === p.note[0] ? h('span', { className: 'qr-note-danger' }, p.note[1]) : null);
  }
  function Chip(p) {
    var st = useState(!!p.selected);
    return h('button', { type: 'button', className: cx('qr-chip', p.size === 'sm' && 'qr-chip-sm'), 'aria-pressed': p.toggle ? (st[0] ? 'true' : 'false') : null, onClick: function () { if (p.toggle) st[1](!st[0]); p.onClick && p.onClick(); } }, p.children);
  }
  function normHex(v) { var s = String(v || '').trim().replace(/^#/, ''); if (/^[0-9a-f]{3}$/i.test(s)) s = s.replace(/./g, function (c) { return c + c; }); return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toLowerCase() : null; }
  function SwatchPicker(p) {
    var s = useSel(p, p.swatches[0][1]), hx = useState(p.hexDraft != null ? p.hexDraft : s[0]), er = useState(p.error || '');
    function setColor(v) { s[1](v); hx[1](v); er[1](''); }
    function commit() { var v = normHex(hx[0]); if (!v) er[1]('Введіть 3 або 6 шістнадцяткових цифр, з # або без, напр. #ff6633.'); else setColor(v); }
    return h('div', { className: 'qr-sw-group', role: 'group', 'aria-label': p.label, style: p.disabled ? { opacity: .35, pointerEvents: 'none' } : null },
      h('span', { className: 'qr-sw-label' }, p.label),
      h('div', { className: 'qr-sw-list' },
        p.swatches.map(function (w) {
          var on = s[0] === w[1];
          return h('button', { key: w[1], type: 'button', className: 'qr-swatch', style: { background: w[1] }, 'aria-pressed': on ? 'true' : 'false', 'aria-label': w[0], title: w[0], onClick: function () { setColor(w[1]); } },
            on ? h(Icon, { name: 'check', size: 15, color: lum(w[1]) > 0.4 ? '#22252b' : '#ffffff' }) : null);
        }),
        h('label', { className: 'qr-swatch-custom', title: 'Свій колір' }, h(Icon, { name: 'plus', size: 16 }),
          h('input', { type: 'color', value: s[0], 'aria-label': p.label, onChange: function (e) { setColor(e.target.value); } }))),
      h('input', { type: 'text', className: cx('qr-hex', er[0] && 'is-error'), value: hx[0], spellCheck: false, 'aria-label': p.label + ' hex', onChange: function (e) { hx[1](e.target.value); }, onBlur: commit, onKeyDown: function (e) { if (e.key === 'Enter') commit(); } }),
      h('p', { className: 'qr-sw-error', role: 'status' }, er[0]));
  }
  function ShapeOption(p) {
    var shapes = p.options || [['square', 'Квадрат'], ['rounded', 'Заокруглені'], ['circle', 'Коло']], s = useSel(p, shapes[0][0]);
    var part = p.part || 'dots';
    function icon(v) {
      if (part === 'dots') return { a: rr(1, 1, 3.4, 3.4, rad(v, 3.4)) + rr(5.6, 5.6, 3.4, 3.4, rad(v, 3.4)), b: rr(5.6, 1, 3.4, 3.4, rad(v, 3.4)) + rr(1, 5.6, 3.4, 3.4, rad(v, 3.4)) };
      if (part === 'frame') return { a: rr(1, 1, 8, 8, rad(v, 8)) + rr(2.6, 2.6, 4.8, 4.8, rad(v, 4.8)), b: '' };
      return { a: rr(3, 3, 4, 4, rad(v, 4)), b: rr(1, 1, 8, 8, rad(v, 8)) + rr(2.2, 2.2, 5.6, 5.6, rad(v, 5.6)) };
    }
    return h('div', { className: 'qr-sw-group', role: 'group', 'aria-label': p.label },
      p.label ? h('span', { className: 'qr-sw-label' }, p.label) : null,
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } }, shapes.map(function (o) {
        var ic = icon(o[0]);
        return h('button', { key: o[0], type: 'button', className: 'qr-shape', 'aria-pressed': s[0] === o[0] ? 'true' : 'false', onClick: function () { s[1](o[0]); } },
          h('svg', { viewBox: '0 0 10 10', width: 18, height: 18, 'aria-hidden': 'true' }, h('path', { d: ic.b, fill: '#e2cbbf', fillRule: 'evenodd' }), h('path', { d: ic.a, fill: '#22252b', fillRule: 'evenodd' })),
          h('span', null, o[1]));
      })));
  }
  function PresetTile(p) {
    var pr = PRESETS[p.preset] || p.look || PRESETS.classic;
    return h('button', { type: 'button', className: 'qr-preset', 'aria-pressed': p.selected ? 'true' : 'false', onClick: p.onClick },
      h(QRCodeSvg, { value: 'QR', ec: 'L', look: pr, decorative: true }), h('span', null, pr.name));
  }
  function PresetGrid(p) {
    var s = useSel(p, 'classic');
    return h('div', { className: 'qr-presets' }, Object.keys(PRESETS).map(function (k) { return h(PresetTile, { key: k, preset: k, selected: s[0] === k, onClick: function () { s[1](k); } }); }));
  }

  /* ---------- Layout ---------- */
  function Accordion(p) {
    var st = useState(p.open != null ? p.open : -1), open = st[0];
    return h('div', { className: 'qr-acc' }, p.items.map(function (it, i) {
      var exp = open === i;
      return h('div', { key: i, className: 'qr-acc-item' },
        h('button', { type: 'button', className: 'qr-acc-head', 'aria-expanded': exp ? 'true' : 'false', onClick: function () { st[1](exp ? -1 : i); } },
          h('span', { className: 'qr-acc-title' }, it.title),
          it.chips ? h('span', { className: 'qr-dots', 'aria-hidden': 'true' }, it.chips.map(function (c, j) { return h('span', { key: j, style: { background: c } }); })) : null,
          it.summary ? h('span', { className: 'qr-acc-sum' }, it.summary) : null,
          h(Icon, { name: 'chevron-down' })),
        exp ? h('div', { className: 'qr-acc-body' }, it.content) : null);
    }));
  }

  /* ---------- Feedback ---------- */
  function WarningPanel(p) {
    return h('div', { className: 'qr-warn', role: 'alert' }, h('strong', null, p.title || 'Деякі сканери можуть не прочитати цей код'),
      h('ul', null, (p.items || []).map(function (t, i) { return h('li', { key: i }, t); })));
  }

  /* ---------- QR ---------- */
  function QRPreview(p) {
    var state = p.state || 'live';
    var rib = state === 'example' ? (p.ribbon || 'Приклад') : state === 'stale' ? (p.ribbon || 'Застарів') : null;
    return h('div', { className: cx('qr-preview', p.transparent && 'is-transparent'), style: p.style },
      state === 'none' ? h('div', { className: 'qr-nocode', role: 'img', 'aria-label': 'No QR code' }, p.noCode || 'Немає коду')
        : h(QRCodeSvg, { value: p.value, look: PRESETS[p.preset] || p.look, grey: !!rib, transparent: p.transparent, frameStyle: p.frameStyle, frameLabel: p.frameLabel, label: p.label }),
      rib ? h('span', { className: 'qr-ribbon' }, rib) : null);
  }
  function StickyPreviewBar(p) {
    var risks = p.risks || [];
    return h('div', { className: 'qr-sticky', role: 'region', 'aria-label': p.title || 'Ваш код' },
      h('div', { className: 'qr-sticky-bar' },
        h('button', { type: 'button', className: cx('qr-sticky-thumb', p.transparent && 'is-transparent'), 'aria-label': p.showLabel || 'Показати превʼю повністю', onClick: p.onShowPreview },
          h(QRCodeSvg, { value: p.value, look: PRESETS[p.preset] || p.look, grey: p.state === 'example' || p.state === 'stale', transparent: p.transparent, decorative: true })),
        h('div', { className: 'qr-sticky-text' }, h('span', { className: 'qr-sticky-title' }, p.title || 'Ваш код'), h('span', { className: 'qr-sticky-sub' }, p.subtitle || 'Зайнято 6% доступного місця')),
        h(Button, { variant: 'primary', size: 'md', icon: 'download', ariaLabel: 'Завантажити PNG', disabled: p.pngDisabled }, 'PNG')),
      risks.length ? h('button', { type: 'button', role: 'alert', className: 'qr-sticky-warn', onClick: p.onShowPreview },
        h(Icon, { name: 'alert-circle' }), h('span', null, risks[0]), risks.length > 1 ? h('span', { className: 'qr-sticky-more' }, '+' + (risks.length - 1)) : null) : null);
  }
  function DownloadActions(p) {
    var dis = !!p.disabled;
    return h('div', { className: 'qr-dl', role: 'group', 'aria-label': 'Завантажити' },
      h('span', { className: 'qr-dl-cap' }, 'Завантажити'),
      h('div', { className: 'qr-dl-main' },
        h(Button, { variant: 'primary', size: 'lg', icon: 'download', ariaLabel: 'Завантажити PNG', disabled: dis || p.pngDisabled }, 'PNG'),
        h(Button, { variant: 'outline', size: 'lg', icon: 'download', ariaLabel: 'Завантажити SVG', disabled: dis }, 'SVG')),
      h('div', { className: 'qr-dl-sub' },
        h(Button, { variant: 'soft', icon: 'copy', disabled: dis }, 'Копіювати'),
        p.share !== false ? h(Button, { variant: 'soft', icon: 'share-2', disabled: dis }, 'Поділитися') : null),
      h('p', { className: 'qr-status', role: 'status' }, p.status || ''));
  }
  function DropZone(p) {
    var st = useState(!!p.dragging);
    return h('label', { className: cx('qr-drop', st[0] && 'is-drag'), onDragOver: function (e) { e.preventDefault(); st[1](true); }, onDragLeave: function () { st[1](false); }, onDrop: function (e) { e.preventDefault(); st[1](false); } },
      h('span', { className: 'qr-drop-btn' }, h(Icon, { name: 'upload' }), p.title || 'Завантажити логотип'),
      h('span', { className: 'qr-drop-hint' }, p.hint || 'або перетягніть зображення сюди'),
      h('span', { className: 'qr-drop-fmt' }, p.formats || 'PNG, JPEG, WebP або SVG, до 2 МБ'),
      h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/svg+xml' }));
  }

  var api = { Button: Button, IconButton: IconButton, Icon: Icon, LanguageSwitch: LanguageSwitch, TypePills: TypePills, SuggestBar: SuggestBar, MainInput: MainInput, CapacityMeter: CapacityMeter, HintPlate: HintPlate, TextField: TextField, PhonePrefixPicker: PhonePrefixPicker, Checkbox: Checkbox, Segmented: Segmented, OptionButtons: OptionButtons, Chip: Chip, SwatchPicker: SwatchPicker, ShapeOption: ShapeOption, PresetTile: PresetTile, PresetGrid: PresetGrid, Accordion: Accordion, WarningPanel: WarningPanel, QRPreview: QRPreview, QRCodeSvg: QRCodeSvg, StickyPreviewBar: StickyPreviewBar, DownloadActions: DownloadActions, DropZone: DropZone, PRESETS: PRESETS };
  window.QRDS = Object.assign(window.QRDS || {}, api);
})();
