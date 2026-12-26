/* طباعة ورقة بطاقات A4 بالطول، وحفظها PDF. مشترك للأقسام الجديدة.
   o = { W, H مقاس البطاقة بالملم، slots الأماكن، at(i, back) مكان كل بطاقة، paint(c, k, id) رسم البطاقة } */
self.cardSheet = (() => {
  const K = 600 / 25.4, S = 72 / 25.4, { $, el } = kit;
  const dim = (o, id) => o.size ? o.size(id) : [o.W, o.H];
  const big = (o, id) => { const [w, h] = dim(o, id), c = el('canvas', { width: Math.round(w * K), height: Math.round(h * K) }); o.paint(c.getContext('2d'), K, id); return c; };
  const ids = o => [...new Set(o.slots.filter(Boolean))];
  async function print(o, back) {
    const urls = new Map(), imgs = [];
    for (const id of ids(o)) urls.set(id, URL.createObjectURL(await new Promise(r => big(o, id).toBlob(r, 'image/png'))));
    o.slots.forEach((id, i) => { if (id) { const [x, y] = o.at(i, back, id), [w, h] = dim(o, id), m = el('img', { src: urls.get(id), alt: '' }); m.style.cssText = `left:${x}mm;top:${y}mm;width:${w}mm;height:${h}mm`; imgs.push(m); } });
    $('paper2').replaceChildren(...imgs); await Promise.all(imgs.map(m => m.decode())); document.body.classList.add('cards'); $('pg').textContent = '@page{size:A4 portrait;margin:0}'; self.print(); setTimeout(() => urls.forEach(u => URL.revokeObjectURL(u)), 60000);
  }
  async function pack(c) {                                                                    // ضغط بلا فقد إن توفر، وإلا JPEG عالي
    if (!self.CompressionStream) return ['DCTDecode', new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .98))).arrayBuffer())];
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, b = new Uint8Array(c.width * c.height * 3); for (let i = 0, j = 0; i < d.length; i += 4) { b[j++] = d[i]; b[j++] = d[i + 1]; b[j++] = d[i + 2]; }
    return ['FlateDecode', new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())];
  }
  async function pdf(o, two) {
    const enc = new TextEncoder(), parts = [], pos = [], all = ids(o); let len = 0;
    const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }, obj = (i, head, body) => { pos[i] = len; put(`${i} 0 obj\n${head}`); if (body) { put('stream\n'); put(body); put('\nendstream'); } put('\nendobj\n'); };
    put('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Kids[3 0 R${two ? ' 4 0 R' : ''}]/Count ${two ? 2 : 1}>>`);
    const res = all.map((id, i) => `/I${i} ${7 + i} 0 R`).join('');
    for (const b of two ? [0, 1] : [0]) {
      obj(3 + b, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<<${res}>>>>/Contents ${5 + b} 0 R>>`);
      const body = enc.encode(o.slots.map((id, i) => { if (!id) return ''; const [x, y] = o.at(i, b, id), [w, h] = dim(o, id); return `q ${(w * S).toFixed(3)} 0 0 ${(h * S).toFixed(3)} ${(x * S).toFixed(3)} ${(841.89 - (y + h) * S).toFixed(3)} cm /I${all.indexOf(id)} Do Q\n`; }).join('')); obj(5 + b, `<</Length ${body.length}>>`, body);
    }
    for (const [i, id] of all.entries()) { const c = big(o, id), [f, b] = await pack(c); obj(7 + i, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/${f}/Length ${b.length}>>`, b); }
    const n = 7 + all.length, x = len; put(`xref\n0 ${n}\n0000000000 65535 f \n`); for (let i = 1; i < n; i++) put(pos[i] === undefined ? '0000000000 00000 f \n' : String(pos[i]).padStart(10, '0') + ' 00000 n \n'); put(`trailer<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  async function send(o, two, name) {
    const b = await pdf(o, two), f = new File([b], name, { type: b.type });
    if (!kit.inClaude && matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] });
    return kit.give(name, b);
  }
  /* النصوص تُقاس بخط كبير ثم تُصغّر، لأن الرسم بمقياس الملم يقرّب القياسات */
  const MM = 25.4 / 72, face = wt => `${wt} 100px ${kit.FONT}, Tahoma, sans-serif`;
  const text = c => ({
    wide: (t, pt, wt) => { c.save(); c.font = face(wt); const w = c.measureText(t).width / 100 * pt * MM; c.restore(); return w; },
    put: (t, x, y, pt, wt, col, align, rtl) => { c.save(); c.font = face(wt); c.translate(x, y); c.scale(pt * MM / 100, pt * MM / 100); c.fillStyle = col; c.direction = rtl ? 'rtl' : 'ltr'; c.textAlign = align; c.fillText(t, 0, 0); c.restore(); }
  });
  /* الاسم العربي وتحته الإنجليزي: الحجم الأساسي يناسب طول الاسم، ثم يكبر ويصغر بالشريط دائمًا.
     إذا ما كفاه السطر ينقسم على سطرين، والاسمان يتباعدان تلقائيًا فلا يتداخلان. يرجع true إذا صار الخط صغيرًا */
  function names(c, p, g) {
    const { wide, put } = text(c), { left, right } = g;
    const name = (t, pt, scale, wt, rtl, room, gap, up, down) => { t = String(t || '').trim().replace(/\s+/g, ' '); return t && { t, z: Math.min(pt, pt * room / wide(t, pt, wt)) * scale, wt, rtl, gap, up, down }; };
    const place = (n, cy) => {
      const ws = n.t.split(' '); let rows = [n.t]; const base = i => cy + (i - (rows.length - 1) / 2) * n.z * MM * n.gap, box = i => [left(base(i) + n.z * MM * .2), right(base(i) - n.z * MM * n.up)], fits = () => rows.every((x, i) => { const [l, e] = box(i); return wide(x, n.z, n.wt) <= e - l; });
      if (!fits() && ws.length > 1) { let best = 1e9, cut = 1; for (let i = 1; i < ws.length; i++) { const w = Math.max(wide(ws.slice(0, i).join(' '), 10, n.wt), wide(ws.slice(i).join(' '), 10, n.wt)); if (w < best) best = w, cut = i; } rows = [ws.slice(0, cut).join(' '), ws.slice(cut).join(' ')]; }
      while (!fits() && n.z > 4) n.z *= .98;
      return { n, rows, box, base, top: base(0) - n.z * MM * n.up, bottom: base(rows.length - 1) + n.z * MM * n.down };
    };
    const A = name(p.ar, g.arPt, g.as, 900, true, g.arRoom, 1.2, .82, .34), E = g.enRtl ? name(p.en, g.enPt, g.es, 700, true, g.enRoom, 1.2, .8, .3) : name(p.en, g.enPt, g.es, 700, false, g.enRoom, 1.25, .74, .04), { top, floor } = g; let ay = g.ar, ey = g.en, a1, e1, small = false;
    for (let i = 0; i < 90; i++) {
      a1 = A && place(A, ay); e1 = E && place(E, ey); let ok = true;
      if (a1 && a1.top < top) { ay += top - a1.top; ok = false; } if (e1 && e1.bottom > floor) { ey -= e1.bottom - floor; ok = false; }
      if (a1 && e1) { const over = a1.bottom + 1.3 - e1.top; if (over > .02) { ok = false; const u = Math.max(0, a1.top - top), d = Math.max(0, floor - e1.bottom); if (u + d < over) { A.z *= .975; E.z *= .985; } ay -= Math.min(u, over / 2 + Math.max(0, over / 2 - d)); ey += Math.min(d, over / 2 + Math.max(0, over / 2 - u)); } }
      if (ok) break;
    }
    for (const q of [a1, e1]) if (q) { if (q.n.z < 6.3) small = true; q.rows.forEach((x, i) => { const [l, e] = q.box(i), w = wide(x, q.n.z, q.n.wt) / 2; put(x, Math.min(e - w, Math.max(l + w, (q === a1 ? g.midA : g.midE) ?? g.mid)), q.base(i), q.n.z, q.n.wt, g.ink, 'center', q.n.rtl); }); }
    return small;
  }
  /* ملف جديد وصل: يأخذ الجديد، ويبقى ما حُفظ على هذا الجهاز ولم يتغير في الملف */
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const merge = (base, mine, next) => next.flatMap(n => { const b = base.find(x => x.id === n.id), m = mine.find(x => x.id === n.id); return b && eq(b, n) ? (m ? [m] : []) : [n]; }).concat(mine.filter(m => !next.some(n => n.id === m.id) && !base.some(b => b.id === m.id)));
  /* شريط تعديل مع زرين. s = [المفتاح، العنوان، أقل، أكثر، الزر الأيمن، الأيسر، الخطوة، معكوس] ومعكوس لأشرطة «يمين/يسار» */
  function slider(id, s, get, put) {
    const [k, name, lo, hi, a, b, by, flip] = s, f = flip ? -1 : 1, i = el('input', { type: 'range', id, min: flip ? -hi : lo, max: flip ? -lo : hi, step: by });
    i.value = f * get(k); const set = v => { put(k, Math.min(hi, Math.max(lo, Math.round(v * 100) / 100))); i.value = f * get(k); }; i.addEventListener('input', () => set(f * i.value));
    const jump = by < .05 ? by * 8 : by < .5 ? by * 3 : by; return el('div', { className: 'slide' }, el('label', { htmlFor: id, textContent: name }), el('div', {}, kit.btn(a, '', () => set(get(k) - f * jump)), i, kit.btn(b, '', () => set(get(k) + f * jump))));
  }
  /* لوحة التنسيق للإدارة، تخدم أي قسم: تنسيق عام لكل مجموعة، وتنسيق خاص لصنف واحد.
     o = { box العنصر، id بادئة، groups أسماء المجموعات، plain الأصل، size مقاس البطاقة، parts(صنف) أجزاء الأشرطة، list(مجموعة)، title(صنف)، kind(صنف)، general(مجموعة)، own(صنف)، paint(c, k, صنف, تنسيق)، saveGeneral، saveItem(صنف, تنسيق أو null)، back } */
  function lookPanel(o) {
    const { btn } = kit; let g = Object.keys(o.groups)[0], at = 0, item = null, m = null;
    const start = () => m = { ...(item ? o.own(item) || o.general(g) : o.general(g)) };
    function show() {
      const list = o.list(g), x = item || list[(at % list.length + list.length) % list.length], [w, h] = typeof o.size === 'function' ? o.size(g) : o.size, view = el('canvas', { width: w * 9, height: h * 9 }), now = () => item ? o.own(item) || o.general(g) : o.general(g);
      view.className = 'layView'; if (h > w) Object.assign(view.style, { maxWidth: '200px', margin: 'auto' }); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'معاينة البطاقة');
      const paint = () => { if (x) o.paint(view.getContext('2d'), 9, x, m); keep.disabled = eq(m, now()); back.disabled = item ? !o.own(item) && eq(m, now()) : eq(m, o.plain); };
      const keep = item ? btn('احفظ لهذا الصنف فقط', 'go2', () => { item = o.saveItem(item, eq(m, o.general(g)) ? null : { ...m }); start(); show(); }) : btn('احفظ وطبّق على ' + o.groups[g], 'go2', () => { o.saveGeneral(g, { ...m }); start(); show(); });
      const back = item ? btn('رجّعه للتنسيق العام', '', () => { if (o.own(item)) item = o.saveItem(item, null); start(); m = { ...o.general(g) }; show(); }) : btn('رجّع التنسيق الأصلي', '', () => { m = { ...o.plain }; show(); });
      const go = (d, t, name) => { const b = btn(t, '', () => { at += d; show(); }); b.setAttribute('aria-label', name); b.hidden = list.length < 2; return b; };
      o.box.replaceChildren(item ? el('div', { className: 'fix' }, el('b', { textContent: 'تنسيق صنف واحد' }), btn('رجوع للأصناف', '', () => { const x = item; item = null; o.back(x); })) : el('div', { className: 'seg tabs' }, ...Object.entries(o.groups).map(([k, name]) => { const b = btn(name, '', () => { g = k; at = 0; start(); show(); }); b.setAttribute('aria-pressed', k === g); return b; })),
        el('div', { className: 'layTop' }, view, el('div', { className: 'layNav' }, item ? '' : go(-1, '‹', 'البطاقة السابقة'), el('span', { textContent: x ? o.title(x) + (!item && o.own(x) ? '، له تنسيق خاص' : '') : '' }), item ? '' : go(1, '›', 'البطاقة التالية'))),
        ...o.parts(x || {}).map(([name, ...s]) => el('section', { className: 'layBox' }, el('h3', { textContent: name }), ...s.map(v => slider(o.id + v[0], v, k => m[k], (k, n) => { m[k] = n; paint(); })))), back, keep);
      paint();
    }
    return { open(x) { item = x || null; if (x) g = o.kind(x); at = 0; start(); show(); } };
  }
  /* زر «التنسيق» في تعديل الموظف: مقفل من البداية، وتحته أشرطة الارتفاع والحجم والمسافات */
  function styleBox(id, open, toggle, ...inside) {
    const b = kit.btn('التنسيق', 'styleBtn', toggle); b.id = id; b.setAttribute('aria-expanded', open);
    return el('div', { className: 'styleBox' }, b, ...(open ? inside : []));
  }
  /* الأوراق المشتركة: كل قسم بطاقاته صغيرة يسجّل نفسه هنا، فتقدر الأقسام الثانية تضيف بطاقاته في ورقتها.
     deck = { W, H, groups() → [{ key, name, list: [{ id, title, price, find }] }]، get(id) → { title, price, from }، paint(c, k, id) }
     البطاقة الضيفة مرجعها «القسم:الرقم»، وتُرسم دائمًا بآخر نص وسعر وتنسيق محفوظ في قسمها */
  const decks = {}, adders = {}, many = n => n === 1 ? 'منتج واحد' : n === 2 ? 'منتجين' : n < 11 ? n + ' منتجات' : n + ' منتج';
  /* ملف القسم بمنتجاته الجديدة: مشاركة إذا الجهاز يسمح، وإلا ينزل */
  async function sendFile([name, text]) {
    const b = new Blob([text], { type: 'application/json' }), f = new File([b], name, { type: b.type });
    try { if (!kit.inClaude && matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else await kit.give(name, b); kit.say(`ملف ${name} جاهز. ارفعه على GitHub مكان القديم، ويظهر عند الكل.`); }
    catch (e) { if (e?.name !== 'AbortError' && e?.code !== 'declined') kit.say('ما نزل الملف، جرّب مرة ثانية'); }
  }
  /* شريط فوق القائمة: فيه جديد محفوظ على هذا الجهاز فقط */
  function strip(host, n, file) {
    let s = host.querySelector(':scope>.newStrip'); if (!n || self.hub?.on) return s?.remove(); if (!s) host.prepend(s = el('div', { className: 'newStrip' }));
    s.replaceChildren(el('span', { textContent: `عندك تعديل على ${many(n)} محفوظ على هذا الجهاز فقط.` }), kit.btn('أرسل ملف المنتجات', '', () => sendFile(file())));
  }
  /* نافذة «منتجات جديدة»: أي عدد من المنتجات، وما فيه حقل إلزامي.
     cfg: title، fields: [مفتاح، اسم، {num, ltr, sel, wide}]، list(): الجديد المحفوظ على الجهاز، blank()، auto(m, k, done)، save(rows): تنبيه، file() */
  const win = el('dialog', { id: 'newDlg' }); win.setAttribute('aria-labelledby', 'newT'); document.body.append(win);
  function addMany(cfg) {
    const rows = cfg.list().map(x => structuredClone(x)), empty = m => { const b = cfg.blank(); return !m.id && cfg.fields.every(([k]) => String(m[k] ?? '').trim() === String(b[k] ?? '').trim()); };
    rows.push(cfg.blank()); const box = el('div', { className: 'newRows' });
    const one = (m, n) => {
      const ins = {}, fields = cfg.fields.map(([k, name, q = {}]) => { const i = q.sel ? el('select', {}, ...q.sel.map(([value, textContent]) => el('option', { value, textContent }))) : el('input', { autocomplete: 'off', placeholder: q.hint || '' }); i.id = `new-${k}-${n}`; i.value = m[k] ?? ''; if (q.ltr) i.dir = 'ltr'; if (q.num) i.inputMode = 'decimal'; ins[k] = i;
        i.addEventListener('input', () => { m[k] = q.num ? kit.digits(i.value) : i.value; cfg.auto?.(m, k, () => { for (const x in ins) if (x !== k) ins[x].value = m[x] ?? ''; }); }); return el('div', { className: q.wide ? 'wide' : '' }, el('label', { htmlFor: i.id, textContent: name }), i); });
      return el('section', { className: 'newRow' }, el('div', { className: 'head' }, el('h3', { textContent: m.id ? `${n + 1}. محفوظ على جهازك` : `${n + 1}. منتج جديد` }), kit.btn('شيله', 'del', () => { rows.splice(rows.indexOf(m), 1); if (!rows.length) rows.push(cfg.blank()); list(); })), el('div', { className: 'newF' }, ...fields));
    };
    const list = () => box.replaceChildren(...rows.map(one)), at = n => { const i = $(`new-${cfg.fields[0][0]}-${n}`); i?.closest('.newRow').scrollIntoView({ block: 'nearest' }); i?.focus({ preventScroll: true }); };
    const save = async send => { const full = rows.filter(m => !empty(m)), had = cfg.list().length; if (!full.length && !had) { kit.say('اكتب منتجًا واحدًا على الأقل'); return at(0); } const warn = cfg.save(full); win.close(); kit.say([full.length ? `انحفظ ${many(full.length)} على هذا الجهاز.` : 'انشالت المنتجات الجديدة.', warn].filter(Boolean).join(' ')); if (send) await sendFile(cfg.file()); };
    win.replaceChildren(el('h2', { id: 'newT', textContent: cfg.title }), el('p', { textContent: 'أضف أي عدد. ما فيه حقل إلزامي، والناقص يطلع لك كتنبيه فقط.' }), box, kit.btn('+ منتج ثاني', 'moreT', () => { rows.push(cfg.blank()); list(); at(rows.length - 1); }),
      el('div', { className: 'newEnd' }, el('div', { className: 'two' }, kit.btn('احفظ', 'go2', () => save(false)), kit.btn('احفظ وأرسل الملف', '', () => save(true))), kit.btn('إلغاء', 'plainBtn', () => win.close())));
    list(); win.showModal(); at(rows.length - 1);
  }
  /* زر «أضف صنف من قسم آخر»: يفتح أسماء الأقسام ويقفلها. n عدد المختار منها في الورقة */
  function moreBtn(open, n, toggle) { const b = kit.btn('', 'moreT', toggle); b.append(el('b', { textContent: '+ أضف صنف من قسم آخر' + (n ? `، ✓ ${n}` : '') }), el('i', { textContent: '⌄' })); b.setAttribute('aria-expanded', open); return b; }
  function guest(src) { const i = String(src).indexOf(':'), n = String(src).slice(0, i), id = String(src).slice(i + 1), d = i > 0 && decks[n], x = d && d.get(id); return x ? { W: d.W, H: d.H, ...x, deck: d, id, paint: (c, k, m) => m ? d.raw(c, k, m) : d.paint(c, k, id) } : null; }
  const others = me => Object.entries(decks).filter(([n]) => n !== me).flatMap(([n, d]) => d.groups().map(g => ({ key: '@' + n + ':' + g.key, name: g.name, list: g.list.map(x => ({ ...x, src: n + ':' + x.id })) })));
  /* مكان البطاقة الضيفة: وسط عمودها ووسط صفها، والعريضتان جنب بعض ما تتداخلان */
  const seat = (right, y, H, g) => [(right ? 155.5 : 54.5) - g.W / 2, y + (H - g.H) / 2];
  /* تعديل البطاقة الضيفة: نص وتنسيق نسخة تخص هذه الورقة (p.mod)، والمحفوظ في قسمها ما يتغير.
     كل قسم يعطي: copy(id)، fields(m)، auto(m, k, done) للترجمة، slides(m)، base(m)، fixed(m)، lacks(m)، raw(c, k, m) */
  const gst = { open: false, tab: 0 };
  function guestEdit(p, g, redraw, again) {
    const d = g.deck, m = p.mod || d.copy(g.id), at = k => k.split('.'), get = k => { const [a, n] = at(k); return n ? m[a][n] : m[a]; }, set = (k, v) => { const [a, n] = at(k); n ? m[a][n] = v : m[a] = v; };
    const touch = () => { p.mod = m; p.ar = m.ar; p.en = d.lacks(m) ? '' : '-'; p.miss = m.miss; redraw(); }, list = d.fields(m), id = k => 'gx-' + k.replace('.', '-');
    const fields = list.map(([k, name, q = {}]) => { const i = el('input', { id: id(k), value: get(k) || '' }); if (q.ltr) i.dir = 'ltr'; if (q.num) i.inputMode = 'decimal';
      i.addEventListener('input', () => { set(k, q.num ? kit.digits(i.value) : i.value); d.auto?.(m, k, () => { for (const [x] of list) if (x !== k && $(id(x))) $(id(x)).value = get(x) || ''; touch(); }); touch(); }); return el('div', {}, el('label', { htmlFor: i.id, textContent: name }), i); });
    const parts = d.slides(m); gst.tab = Math.min(gst.tab, parts.length - 1); const fixed = d.fixed(m);
    return [el('p', { className: 'note', style: 'color:inherit', textContent: `من قسم ${g.from}. تعديلك هنا لهذه الورقة فقط.` }), ...fields, ...(fixed ? [el('div', { className: 'fix' }, el('span', { textContent: 'السعر، يتغير من الإدارة' }), el('b', { textContent: fixed + ' ريال' }))] : []),
      styleBox('gStyle', gst.open, () => { gst.open = !gst.open; again(); if (gst.open) $('gStyle').scrollIntoView({ block: 'center' }); },
        el('div', { className: 'seg tabs' }, ...parts.map(([name], n) => { const b = kit.btn(name, '', () => { gst.tab = n; again(); }); b.setAttribute('aria-pressed', n === gst.tab); return b; })), ...parts[gst.tab].slice(1).map(v => slider('gx-l-' + v[0], v, k => m.look[k], (k, n) => { m.look[k] = n; touch(); }))),
      kit.btn('رجّع البطاقة مثل المحفوظة', '', () => { delete p.mod; p.miss = []; p.ar = g.title; p.en = '-'; again(); })];
  }
  return { decks, guest, others, seat, guestEdit, moreBtn, adders, addMany, strip, sendFile, styleBox, print, pdf, send, text, names, merge, eq, slider, lookPanel };
})();
