/* مطبوعات تمور المحشية: بطاقات 71×51 ملم، ثمان في ورقة A4 بالطول.
   الأصناف والأسعار والحشوات تُقرأ من stuffed.json */
{
  const { $, el, say, read, store, digits, num, btn, plain, FONT } = kit;
  const W = 71.16, H = 51.05, INK = '#4f2700', SAND = '#d28c45', OLIVE = '#5a5735', MM = 25.4 / 72;
  const MAX = 8, GX = (210 - 2 * W) / 3, GY = (296.5 - 4 * H) / 5;
  const at = (i, back) => [i % 2 === (back ? 1 : 0) ? GX * 2 + W : GX, GY + (i >> 1) * (H + GY)];   // من اليمين، والقفا معكوس الأعمدة
  const CROWN = new Path2D('M-9-35Q-30-85 0-131 30-85 10-35ZM-10-35L10-35 35-6 66 30 8 36-8 36-66 30-35-6ZM10-35Q54-83 112-83L35-6ZM35-6Q110-22 166 30L66 30ZM66 30Q138 82 138 165L8 36ZM-10-35Q-54-83-112-83L-35-6ZM-35-6Q-110-22-166 30L-66 30ZM-66 30Q-138 82-138 165L-8 36Z');
  const logo = new Image(); let data = { types: [], fills: [], sheets: [] }, file = '', saved = null, type = null;
  /* الورقة: ثمانية أماكن، كل مكان رقم منتج أو فارغ */
  let items = [], slots = Array(MAX).fill(0), step = 1, uid = 0;
  /* sel: مكان البطاقة المختارة للتعديل، tab: ع عربي، E إنجليزي، P السعر. look: التنسيق الذي تبدأ به كل بطاقة */
  let cur = null, sel = -1, tab2 = 'ar', drag = null, moving = false, styling = false, away = false; const PLAIN = { ag: 0, as: 1, eg: 0, es: 1, pg: 0 }; let look = { ...PLAIN };
  const T = id => data.types.find(t => t.id === id), learned = read('stuffed.words', {});
  /* السعر: اللي كتبه الموظف للبطاقة (paid)، ثم سعر الحشوة المحفوظ، ثم سعر النوع */
  const cost = f => f?.price || T(f?.t)?.price || '', worth = p => p.paid ? p.price : cost(data.fills.find(f => f.id === p.src) || { t: p.t });

  /* البطاقة مرسومة من جديد بخطوط وأشكال حادة، بدل صورة القالب القديمة 269×193 */
  function back(c) {
    c.strokeStyle = SAND; c.lineWidth = .7; c.strokeRect(.35, .35, W - .7, H - .7);
    c.drawImage(logo, 4, 2, 20.5, 20.5 * 479 / 900);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const star = (dx, dy, r, col) => { c.save(); c.translate(W / 2 + s * (W / 2 - dx), 17.3 + i * 5.9 + dy); c.rotate(s * Math.PI / 2); c.scale(r, r); c.fillStyle = col; c.fill(CROWN); c.restore(); };
      star(4.3, 0, .0115, SAND); star(4.1, 3.05, .0066, OLIVE);
    }
  }
  function card(c, x, y, k, p) {
    c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    back(c);
    let small = false; c.textBaseline = 'alphabetic'; c.fillStyle = INK;
    /* الرسم بمقياس الملم يقرّب القياسات، لذلك يُقاس النص بخط كبير ثم يُصغّر */
    const wide = (t, pt, wt) => { c.font = `${wt} 100px ${FONT}, Tahoma, sans-serif`; return c.measureText(t).width / 100 * pt * MM; };
    const put = (t, cx, cy, pt, wt) => { c.save(); c.translate(cx, cy); const z = pt * MM / 100; c.scale(z, z); c.font = `${wt} 100px ${FONT}, Tahoma, sans-serif`; c.fillText(t, 0, 0); c.restore(); };
    /* الخط الأساسي يناسب طول النص، ثم يكبر ويصغر بالشريط دائمًا. إذا ما كفاه السطر ينقسم على سطرين، والأسطر تتباعد فلا تتداخل */
    const dy = p.far || p.fen ? 0 : 4, m = { ...PLAIN, ...p.look }, ROOM = 51.5, TOP = 14.6, FLOOR = 42.6;
    const lines = [[p.ar, 19.4 + dy - (dy ? 0 : m.ag / 2), 14.5, m.as, 900, true], [p.far, 26.4 + m.ag / 2, 11.5, m.as, 700, true], [p.en, 33.2 - dy / 2 - (dy ? 0 : m.eg / 2), 10.8, m.es, 700, false], [p.fen, 39.4 + m.eg / 2, 9.6, m.es, 700, false]]
      .map(([t, y, pt, k, wt, rtl]) => { t = (t || '').trim().replace(/\s+/g, ' '); return { t, y, wt, rtl, z: t && Math.min(pt, pt * ROOM / wide(t, pt, wt)) * k }; }).filter(l => l.t);
    const lay = f => lines.map(l => {
      let z = l.z * f, rows = [l.t]; const ws = l.t.split(' '), over = () => Math.max(...rows.map(r => wide(r, z, l.wt))) / ROOM;
      if (over() > 1.001 && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const two = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')], w = Math.max(...two.map(r => wide(r, 10, l.wt))); if (w < best) best = w, rows = two; } }
      if (over() > 1.001) z /= over();
      const mm = z * MM, step = mm * (l.rtl ? 1.22 : 1.12), half = (rows.length - 1) * step / 2; return { ...l, z, rows, step, half, up: half + mm * (l.rtl ? .8 : .72), down: half + mm * (l.rtl ? .42 : .2) };
    });
    let L, f = 1;
    for (; f > .4; f *= .97) {
      L = lay(f); let worst = 0;
      for (let n = 0; n < 80; n++) {
        worst = 0; for (let i = 1; i < L.length; i++) { const o = L[i - 1].y + L[i - 1].down + .6 - (L[i].y - L[i].up); if (o > .01) { worst = Math.max(worst, o); L[i - 1].y -= o / 2; L[i].y += o / 2; } }
        if (L.length) { const a = L[0], b = L[L.length - 1]; a.y = Math.max(a.y, TOP + a.up); b.y = Math.min(b.y, FLOOR - b.down); } if (!worst) break;
      }
      if (worst < .06) break;
    }
    c.textAlign = 'center'; for (const l of L) { if (l.z < 6.3) small = true; c.direction = l.rtl ? 'rtl' : 'ltr'; l.rows.forEach((r, i) => put(r, W / 2, l.y - l.half + i * l.step, l.z, l.wt)); }
    const t = T(p.t) || {}, side = 14 - m.pg; c.direction = 'ltr'; c.textAlign = 'left'; put(t.unit || '1KG', side, 46.3, 10.5, 700); c.textAlign = 'right'; const cash = worth(p); if (cash) put(cash + ' S.R', W - side, 46.3, 10.5, 700);
    c.restore(); return small;
  }
  const item = id => items.find(p => p.id === id), count = id => slots.filter(s => s === id).length;
  /* البطاقة الضيفة من قسم ثاني: guest، ومرجعها في src */
  const live = p => p?.guest ? cardSheet.guest(p.src) : null, alive = p => p.guest ? !!live(p) : !!T(p.t);
  const box = (i, back, id) => { const g = live(item(id)), [x, y0] = at(i, back), tall = items.some(p => live(p)?.H > 62), y = tall ? 2.85 + (i >> 1) * 72.9 + (72.1 - H) / 2 : y0; return g ? [...cardSheet.seat(x > 90, y, H, g), g.W, g.H] : [x, y, W, H]; };
  const paint = (c, x, y, k, p) => { if (!p.guest) return card(c, x, y, k, p); const g = live(p); let small = false; if (g) { c.save(); c.translate(x, y); small = !!g.paint(c, k, p.mod); c.restore(); } return small; };
  const o = { W, H, get slots() { return slots; }, size: id => box(0, false, id).slice(2), at: box, paint: (c, k, id) => paint(c, 0, 0, k, item(id)) };
  const lack = p => [!p.ar.trim() && 'الاسم', !p.en.trim() && 'الاسم الإنجليزي', p.far.trim() && !p.fen.trim() && 'ترجمة الحشوة'].filter(Boolean);
  const bad = p => p.miss?.length || !p.ar.trim() || !p.en.trim() || (p.far.trim() && !p.fen.trim());
  function draw() {
    const c = $('sPage').getContext('2d'), k = 6, two = step === 2 && items.length > 0; c.fillStyle = '#fff'; c.fillRect(0, 0, 1260, 1782);
    slots.forEach((id, i) => {
      const [x, y, W, H] = box(i, false, id); if (two && !id) { c.strokeStyle = '#cfc6ae'; c.lineWidth = 3; c.setLineDash([14, 10]); c.strokeRect(x * k, y * k, W * k, H * k); c.setLineDash([]); }
      if (!id) return; c.globalAlpha = drag?.on && drag.from === i ? .25 : 1; paint(c, x * k, y * k, k, item(id)); c.globalAlpha = 1;
      if (two && i === sel) { c.strokeStyle = '#38371f'; c.lineWidth = 12; c.strokeRect(x * k - 12, y * k - 12, W * k + 24, H * k + 24); }
      if (two && bad(item(id))) { c.fillStyle = '#8a2f12'; c.beginPath(); c.arc((x + W) * k, y * k, 34, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `700 48px ${FONT}`; c.textAlign = 'center'; c.fillText('!', (x + W) * k, y * k + 17); }
    });
    if (drag?.on) { const [, , W, H] = box(0, false, slots[drag.from]); c.save(); c.shadowColor = 'rgb(56 55 31/.5)'; c.shadowBlur = 40; c.fillStyle = '#fff'; c.fillRect((drag.x - W / 2) * k, (drag.y - H / 2) * k, W * k, H * k); c.restore(); paint(c, (drag.x - W / 2) * k, (drag.y - H / 2) * k, k, item(slots[drag.from])); }
    const p = item(slots[sel]);
    if (two && p && $('sCard')) {
      const small = paint($('sCard').getContext('2d'), 0, 0, 10, p);
      $('sNote').textContent = [!p.guest && lack(p).length ? `ناقص: ${lack(p).join('، ')}. تقدر تطبع عادي.` : '', p.miss?.length ? `ما عرفت ترجمة: ${p.miss.join('، ')}. راجع الإنجليزي.` : '', small ? 'النص طويل وخطه صار صغيرًا. اختصره حتى يطلع واضحًا.' : ''].filter(Boolean).join(' ');
    }
    const used = slots.filter(Boolean).length;
    $('sNext').textContent = used ? `خلصت، عدّل واطبع (${used} من ${MAX})` : 'اختر صنفًا أولًا'; $('sNext').disabled = !used;
    $('sPick').hidden = $('sNext').hidden = two; $('sEdit').hidden = $('sPrint').hidden = $('sPdf').hidden = $('sSave').hidden = !two; $('stuffed').classList.toggle('editing', two);
    $('sT1').setAttribute('aria-selected', !two); $('sT2').setAttribute('aria-selected', two); $('sLock').textContent = kit.admin ? 'مفتوحة' : 'الإدارة';
    $('sTip').textContent = moving ? 'اضغط المكان الجديد في الورقة' : 'اضغط البطاقة لتعديلها، أو اسحبها لتغيير مكانها';
  }
  const shut = n => { const enter = n === 2 && step !== 2; step = n; moving = false; if (n === 2) { if (enter || !slots[sel]) sel = slots.findIndex(Boolean); edit(); }   // التعديل يبدأ من أول بطاقة فوق
    else pick(); draw(); scrollTo({ top: 0 }); };

  /* الترجمة: الحشوة الجاهزة، ثم تصحيح الموظف السابق، ثم القاموس، ثم خدمة على الإنترنت للكلمات الجديدة */
  function local(ar) {
    const n = plain(ar), f = data.fills.find(f => plain(f.ar) === n); if (!n) return { en: '', miss: [] };
    return f ? { en: f.en, miss: [] } : learned[n] ? { en: learned[n], miss: [] } : stuffedTranslate(ar);
  }
  async function online(ar) {
    if (kit.inClaude) return ''; const stop = new AbortController(), t = setTimeout(() => stop.abort(), 5000);
    try { const r = await (await fetch('https://api.mymemory.translated.net/get?langpair=ar|en&q=' + encodeURIComponent(ar), { signal: stop.signal })).json(), en = r.responseStatus == 200 ? String(r.responseData.translatedText).trim() : ''; return /[a-z]/i.test(en) && !/[\u0600-\u06ff]/.test(en) && en.length < 90 ? en[0].toUpperCase() + en.slice(1).toLowerCase() : ''; } catch { return ''; } finally { clearTimeout(t); }
  }
  const waits = {};
  function translate(ar, key, set) {
    const r = local(ar); set(r.en, r.miss); clearTimeout(waits[key]); const mark = waits[key + '#'] = (waits[key + '#'] || 0) + 1;
    if (r.miss.length) waits[key] = setTimeout(async () => { const en = await online(ar); if (en && waits[key + '#'] === mark) set(en, []); }, 900);
  }
  const cancel = key => { clearTimeout(waits[key]); waits[key + '#'] = (waits[key + '#'] || 0) + 1; };

  /* الخطوة 1 */
  const key = p => p.src || p.t + '|' + plain(p.far), has = k => items.find(p => key(p) === k);
  /* حشوات جديدة بأي عدد للصنف المفتوح */
  const isNew = f => !saved?.fills.some(o => o.id === f.id);
  function addNew() {
    const t = T(type), of = () => data.fills.filter(f => f.t === t.id && isNew(f)); let n0 = 0;
    cardSheet.addMany({ title: `حشوات جديدة في ${t.ar}`, list: of, file: () => ['stuffed.json', pack2(data)], blank: () => ({ key: 'many' + ++n0, ar: '', en: '' }), fields: [['ar', 'الحشوة أو المكسرات بالعربي', { wide: 1 }], ['en', 'الترجمة بالإنجليزي، راجعها', { wide: 1, ltr: 1 }]],
      auto: (m, k, done) => { const q = m.key || m.id; if (k === 'ar') translate(m.ar, q, en => { m.en = en; done(); }); else cancel(q); },
      save: rows => {
        const old = of(), ids = new Set(rows.map(r => r.id)), tidy = v => v.trim().replace(/\s+/g, ' '); let twice = 0; data.fills = data.fills.filter(f => !old.includes(f) || ids.has(f.id));
        rows.forEach(({ key, ...r }, n) => { const v = { ...r, t: t.id, ar: tidy(r.ar), en: tidy(r.en) }, at = data.fills.findIndex(f => f.id === r.id); cancel(key || r.id); if (at >= 0) { data.fills[at] = v; for (const p of items) if (p.src === r.id) Object.assign(p, { far: v.ar, fen: v.en }); return; }
          if (data.fills.some(f => f.t === t.id && !f.tar && plain(f.ar) === plain(v.ar))) return twice++; const f = { id: 'n' + Date.now() + '-' + n, ...v }; data.fills.push(f); if (slots.includes(0)) { const p = { id: ++uid, ...fromFill(f) }; items.push(p); slots[slots.indexOf(0)] = p.id; } });
        for (const p of [...items]) if (p.src && !p.guest && !data.fills.some(f => f.id === p.src)) { items = items.filter(x => x !== p); slots = slots.map(s => s === p.id ? 0 : s); } if (!slots[sel]) sel = slots.findIndex(Boolean);
        keep(); const no = rows.filter(r => !r.en.trim()).length; return [no && `تنبيه: ${no} بدون ترجمة.`, twice && `${twice} موجودة من قبل.`].filter(Boolean).join(' ');
      } });
  }
  $('sMany').addEventListener('click', addNew);
  const pending = () => !saved ? 0 : ['types', 'fills', 'sheets'].reduce((n, k) => n + data[k].filter(x => !eq(saved[k].find(o => o.id === x.id), x)).length + saved[k].filter(o => !data[k].some(x => x.id === o.id)).length, 0);
  function pick() {
    cardSheet.strip($('sPick'), pending(), () => ['stuffed.json', pack2(data)]);
    $('sTypes').replaceChildren(...data.types.map(t => { const n = slots.filter(id => item(id)?.t === t.id).length, b = el('button', { type: 'button', onclick: () => { type = t.id; $('sq').value = ''; pick(); $('sFill').scrollIntoView({ block: 'start' }); } }, el('span', { textContent: t.ar }), el('b', { textContent: t.price + ' ريال' + (n ? `، ✓ ${n} في الورقة` : '') })); b.setAttribute('aria-pressed', t.id === type); return b; }));
    const more = cardSheet.others('stuffed'), t = T(type) || more.find(g => g.key === type); $('sFill').hidden = !t; if (t) fills();
    if (more.some(g => g.key === type)) away = true;
    $('sMore').replaceChildren(cardSheet.moreBtn(away, slots.filter(id => id && item(id)?.guest).length, () => { away = !away; if (!away && !T(type)) type = null; pick(); $('sMore').querySelector('.moreT').focus({ preventScroll: true }); }), ...(away ? more : []).map(g => { const n = slots.filter(id => g.list.some(x => x.src === item(id)?.src)).length, b = btn(g.name + (n ? `، ✓ ${n}` : ''), '', () => { type = g.key; $('sq').value = ''; pick(); $('sFill').scrollIntoView({ block: 'start' }); }); b.setAttribute('aria-pressed', g.key === type); return b; }));
    $('sSheets').hidden = !data.sheets.length;
    $('sSheetList').replaceChildren(...data.sheets.map(x => { const n = x.cells.filter(id => id && (data.fills.some(f => f.id === id) || cardSheet.guest(id))).length, b = el('button', { type: 'button', className: 'row', onclick: () => {
      if (items.length && !b.dataset.y) { b.dataset.y = 1; b.querySelector('em').textContent = 'تستبدل الورقة؟ اضغط ثانية'; return; } open(x); } }, el('i', { textContent: '▤' }), el('span', {}, el('b', { textContent: x.name }), el('small', { textContent: n + ' بطاقات' })), el('em', { textContent: x.id === cur ? 'مفتوحة' : 'افتح واطبع' })); return b; }));
  }
  const visitor = src => ({ guest: true, t: '@', src, ar: cardSheet.guest(src).title, en: '-', far: '', fen: '', look: {} });
  const fromFill = f => { const t = T(f.t); return { t: f.t, src: f.id, ar: f.tar || t.ar, en: f.ten || t.en, far: f.ar, fen: f.en, look: { ...(f.look ? { ...PLAIN, ...f.look } : look) } }; };
  function open(x) {
    items.forEach(p => cancel(p.id)); items = []; type = null; look = { ...PLAIN }; cur = x.id; const made = new Map();
    slots = Array.from({ length: MAX }, (_, i) => { const f = data.fills.find(f => f.id === x.cells[i]); if (x.cells[i] && !f && cardSheet.guest(x.cells[i])) { const src = x.cells[i]; if (!made.has(src)) { const p = { id: ++uid, ...visitor(src) }; items.push(p); made.set(src, p.id); } return made.get(src); } if (!f || !T(f.t)) return 0; if (!made.has(f.id)) { const p = { id: ++uid, ...fromFill(f) }; items.push(p); made.set(f.id, p.id); } return made.get(f.id); });
    if (!items.length) { cur = null; pick(); draw(); return say('أصناف هذه الورقة محذوفة'); } sel = -1; shut(2); say('فتحت ورقة ' + x.name);
  }
  function fills() {
    const v = $('sq').value.trim(), words = plain(v).split(' ').filter(Boolean), t = T(type), mine = data.fills.filter(f => f.t === type), ok = x => words.every(w => plain(x).includes(w)), more = cardSheet.others('stuffed').find(g => g.key === type);
    const own = items.filter(p => p.t === type && !p.src), hit = mine.filter(f => ok((f.tar || '') + ' ' + f.ar));
    $('sq').placeholder = more ? 'ابحث بالاسم أو الكود' : 'اكتب حشوة جديدة أو ابحث';
    if (more) { $('sqL').textContent = `ابحث في ${more.name}`; $('sNew').hidden = $('sMany').hidden = true; const hit = more.list.filter(x => ok(x.find)); return $('sList').replaceChildren(...(hit.length ? hit.map(x => row(x.src, x.title, () => add(visitor(x.src)), x.price)) : [el('h2', { textContent: 'ما لقينا بطاقة بهذا الاسم.' })])); }
    $('sMany').hidden = false; $('sqL').textContent = `الحشوة أو نوع المكسرات في ${t.ar}`; $('sNew').textContent = v ? `أضف «${v}»` : 'أضف بدون حشوة'; $('sNew').hidden = !v && (!!has(type + '|') || mine.some(f => !f.ar && !f.tar));
    function row(k, name, put, price = t.price) { const on = has(k), b = el('button', { type: 'button', className: 'row', onclick: () => { on ? remove(on) : put(); const y = b.getBoundingClientRect().top, top = b.dataset.k; pick(); draw(); const now = [...$('sList').querySelectorAll('.row')].find(x => x.dataset.k === top); if (now) { now.focus({ preventScroll: true }); scrollBy({ top: now.getBoundingClientRect().top - y, behavior: 'instant' }); } } }, el('i', { textContent: on ? '✓' : '+' }), el('span', {}, el('b', { textContent: name })), el('em', { textContent: on ? 'مختار، إلغاء' : price + ' ريال' }));   // القائمة: العربي والسعر فقط، والباقي في التعديل
      b.dataset.k = k; b.setAttribute('aria-pressed', !!on); return b; }
    $('sList').replaceChildren(...own.map(p => row(key(p), p.far || 'بدون حشوة', () => {}, worth(p))), ...(mine.length ? [el('h2', { textContent: hit.length ? 'حشوات جاهزة، اختر أكثر من واحدة' : 'ما فيه حشوة جاهزة بهذا الاسم. اضغط زر الإضافة فوق.' })] : []),
      ...hit.map(f => row(f.id, [f.tar, f.ar || 'بدون حشوة'].filter(Boolean).join('، '), () => add(fromFill(f)), cost(f))));
  }
  function remove(p) { cancel(p.id); items = items.filter(x => x !== p); slots = slots.map(s => s === p.id ? 0 : s); say(`شلت ${p.far || p.ar}`); }
  function add(o) {
    const free = slots.indexOf(0); if (free < 0) return say(`الورقة ممتلئة: ${MAX} بطاقات. ألغِ واحدة أو اضغط «خلصت».`);
    const t = T(type) || {}, p = { id: ++uid, t: type, ar: t.ar, en: t.en, far: '', fen: '', look: { ...look }, ...o };
    if (has(key(p))) return say('هذا المنتج مختار من قبل'); items.push(p); slots[free] = p.id; sel = free;
    if (p.far && !p.fen) translate(p.far, p.id, (en, miss) => put(p, en, miss)); return p;
  }
  const put = (p, en, miss) => { p.fen = en; p.miss = miss; if (item(slots[sel]) === p && $('e-fen')) $('e-fen').value = en; if (step === 1 && type === p.t && items.includes(p)) fills(); draw(); };
  $('sq').addEventListener('input', fills);
  $('sNew').addEventListener('click', () => { if (!T(type)) return;
    const far = $('sq').value.trim().replace(/\s+/g, ' '), f = data.fills.find(f => f.t === type && !f.tar && plain(f.ar) === plain(far)), t = T(type);
    const p = add(f ? fromFill(f) : { far }); if (p) { $('sq').value = ''; say(`انضاف: ${far || t.ar}`); } pick(); draw();
  });
  $('sq').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('sNew').click(); } });

  /* الخطوة 2: يختار البطاقة من الورقة نفسها، ويسحبها لتغيير مكانها. النص والسعر لهذه الورقة فقط، والمحفوظ يتغير برقم الإدارة */
  function edit() {
    const p = item(slots[sel]); if (!p) return $('sItems').replaceChildren();
    const f = (k, text, ltr) => { const i = el('input', { id: 'e-' + k, value: p[k] }); if (ltr) i.dir = 'ltr'; i.addEventListener('input', () => {
      p[k] = i.value;
      if (k === 'far') translate(i.value, p.id, (en, miss) => put(p, en, miss));
      if (k === 'fen') { cancel(p.id); p.miss = []; const n = plain(p.far); if (n && i.value.trim()) { learned[n] = i.value.trim(); store('stuffed.words', learned); } }
      draw(); }); return el('div', {}, el('label', { htmlFor: i.id, textContent: text }), i); };
    const slide = (k, text, lo, hi, a, b, by = .1) => cardSheet.slider('e-' + k, [k, text, lo, hi, a, b, by], k => p.look[k], (k, n) => { p.look[k] = n; draw(); });
    /* التعديل المعتاد: الحشوة والأسماء فقط. وأشرطة التنسيق داخل زر «التنسيق» */
    const g = live(p), fields = g ? cardSheet.guestEdit(p, g, draw, () => { edit(); draw(); }) : [f('ar', 'اسم الصنف'), f('far', 'الحشوة أو المكسرات'), f('en', 'اسم الصنف بالإنجليزي', 1), f('fen', 'ترجمة الحشوة، راجعها وعدّلها', 1), (() => { const i = el('input', { id: 'e-price', value: worth(p), inputMode: 'decimal', dir: 'ltr', autocomplete: 'off' }); i.addEventListener('input', () => { p.price = digits(i.value); p.paid = true; draw(); }); return el('div', {}, el('label', { htmlFor: i.id, textContent: 'السعر' }), i); })(),
      el('div', { className: 'fix' }, el('span', { textContent: 'السعر المحفوظ في الموقع' }), el('b', { textContent: (cost(data.fills.find(x => x.id === p.src) || { t: p.t }) || '-') + ' ريال' }))];
    const parts = { ar: ['العربي', () => [slide('ag', 'المسافة بين السطرين', -1.6, 2.4, 'أقرب', 'أبعد'), slide('as', 'حجم الخط', .6, 1.6, 'أصغر', 'أكبر', .01)]],
      en: ['الإنجليزي', () => [slide('eg', 'المسافة بين السطرين', -1.6, 2.4, 'أقرب', 'أبعد'), slide('es', 'حجم الخط', .6, 1.6, 'أصغر', 'أكبر', .01)]],
      pr: ['السعر والكيلو', () => [slide('pg', 'المسافة بين السعر والكيلو', -9, 5, 'أقرب', 'أبعد', .5)]] };
    const view = el('canvas', { id: 'sCard', className: 'one', width: Math.round((g || o).W * 10), height: Math.round((g || o).H * 10) }); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'البطاقة المختارة');
    if (!g) view.addEventListener('click', e => { const y = (e.clientY - view.getBoundingClientRect().top) / view.clientHeight * H; const t = y < 28.5 ? 'ar' : y < 42 ? 'en' : 'pr'; if (styling) { tab2 = t; edit(); draw(); } else $({ ar: 'e-far', en: 'e-fen', pr: 'e-price' }[t])?.focus(); });
    const go = (d, text, name) => { const b = btn(text, '', () => { do sel = (sel + d + MAX) % MAX; while (!slots[sel]); edit(); draw(); }); b.setAttribute('aria-label', name); b.disabled = slots.filter(Boolean).length < 2; return b; };
    $('sItems').replaceChildren(el('section', { className: 'prod' }, el('div', { className: 'big' }, go(-1, '‹', 'البطاقة السابقة'), view, go(1, '›', 'البطاقة التالية')), el('p', { className: 'nth', textContent: `البطاقة ${slots.slice(0, sel + 1).filter(Boolean).length} من ${slots.filter(Boolean).length}` }), el('div', { className: 'three' }, btn('انقلها', '', () => { moving = !moving; draw(); if (moving) { $('sPage').scrollIntoView({ block: 'nearest' }); say('اضغط المكان الجديد في الورقة'); } }), btn('كرّرها', '', () => { const i = slots.indexOf(0); if (i < 0) return say(`الورقة ممتلئة: ${MAX} بطاقات`); slots[i] = p.id; draw(); say('انضافت نسخة ثانية'); }),
        btn('شيلها', 'del', () => { slots[sel] = 0; if (!count(p.id)) { cancel(p.id); items = items.filter(x => x !== p); } sel = slots.findIndex(Boolean); if (items.length) { edit(); draw(); } else shut(1); })), el('p', { className: 'note', id: 'sNote' }), ...fields,
      ...g ? [] : [cardSheet.styleBox('sStyle', styling, () => { styling = !styling; edit(); draw(); if (styling) $('sStyle').scrollIntoView({ block: 'center' }); },
        el('div', { className: 'seg tabs' }, ...Object.entries(parts).map(([k, [name]]) => { const b = btn(name, '', () => { tab2 = k; edit(); draw(); }); b.setAttribute('aria-pressed', k === tab2); return b; })), ...parts[tab2][1](),
        el('div', { className: 'two' }, btn('التنسيق لكل البطاقات', '', () => { look = { ...p.look }; items.forEach(x => x.look = { ...look }); draw(); say('صار التنسيق نفسه لكل البطاقات'); }), btn('رجّع التنسيق الأصلي', '', () => { p.look = { ...PLAIN }; look = { ...PLAIN }; edit(); draw(); })))]));
  }
  const spot = e => { const b = $('sPage').getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 210, y = (e.clientY - b.top) / b.height * 297; return { x, y, i: slots.findIndex((id, i) => { const [a, c, w, h] = box(i, false, id), m = id && item(id)?.guest ? 1 : GX / 2; return x > a - m && x < a + w + m && y > c - m && y < c + h + m; }) }; };
  const swap = (a, b) => { [slots[a], slots[b]] = [slots[b], slots[a]]; sel = b; };
  const page = $('sPage');
  page.addEventListener('pointerdown', e => { if (step !== 2 || moving) return; const s = spot(e); if (s.i < 0 || !slots[s.i]) return; drag = { from: s.i, x0: e.clientX, y0: e.clientY, x: s.x, y: s.y, on: false }; try { page.setPointerCapture(e.pointerId); } catch {} });
  page.addEventListener('pointermove', e => { if (!drag) return; if (!drag.on && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return; const s = spot(e); Object.assign(drag, { on: true, x: s.x, y: s.y }); draw(); });
  page.addEventListener('pointerup', e => { if (!drag) return; const d = drag, s = spot(e); drag = null; if (d.on) { if (s.i >= 0 && s.i !== d.from) swap(d.from, s.i); else sel = d.from; } else sel = d.from; edit(); draw(); page.dataset.done = 1; });
  page.addEventListener('pointercancel', () => { drag = null; draw(); });
  page.addEventListener('click', e => {
    if (page.dataset.done) { delete page.dataset.done; return; } if (step !== 2) return; const s = spot(e); if (s.i < 0) return;
    if (moving) { moving = false; if (s.i !== sel) swap(sel, s.i); edit(); draw(); } else if (!slots[s.i]) say('هذا المكان خالٍ. ارجع إلى «اختر الأصناف» لتعبيه.');
  });
  page.addEventListener('keydown', e => { const n = { ArrowRight: -1, ArrowUp: -2, ArrowLeft: 1, ArrowDown: 2 }[e.key]; if (step !== 2 || !n) return; e.preventDefault(); for (let i = sel + n; i >= 0 && i < MAX; i += n) if (slots[i]) { sel = i; edit(); draw(); break; } });
  $('sT1').addEventListener('click', () => shut(1)); for (const b of ['sT2', 'sNext']) $(b).addEventListener('click', () => items.length ? shut(2) : say('اختر صنفًا أولًا'));
  $('sForm').addEventListener('submit', e => e.preventDefault());

  /* الطباعة: كل بطاقة صورة مستقلة 600 نقطة في البوصة وبدون ضغط يشوّه الحروف */
  const ready = () => { const p0 = items.length; items = items.filter(alive); if (items.length !== p0) { slots = slots.map(s => item(s) ? s : 0); if (!slots[sel]) sel = slots.findIndex(Boolean); if (!items.length) { shut(1); return false; } edit(); draw(); say('انحذفت بطاقة من قسمها. راجع الورقة قبل الطباعة.'); return false; } const p = items.filter(p => !p.guest && lack(p).length); if (p.length) say(`تنبيه فقط: ${[p[0].ar, p[0].far].filter(Boolean).join('، ') || 'منتج'} ناقصه ${lack(p[0]).join(' و')}${p.length > 1 ? `، و${p.length - 1} غيره` : ''}.`); return true; };
  $('sPrint').addEventListener('click', async () => {
    if (!ready()) return; if (kit.inClaude) return say('هذه معاينة. الطباعة المباشرة تشتغل بعد رفع الصفحة على GitHub، واستخدم الآن زر PDF.');
    await cardSheet.print(o, false);
  });
  addEventListener('section', () => { document.body.classList.remove('cards'); $('pg').textContent = ''; });
  $('sPdf').addEventListener('click', async () => {
    if (!ready()) return;
    try {
      await cardSheet.send(o, false, 'تمور محشية.pdf');
    } catch (e) { if (e?.name !== 'AbortError' && e?.code !== 'declined') say('ما انحفظ الملف، جرّب مرة ثانية'); }
  });

  /* الإدارة: التعديل يبقى على هذا الجهاز حتى يُرفع stuffed.json الجديد */
  const keep = () => { store('stuffed.draft', { file, data }); if (kit.admin || !hub.on) hub.queue('stuffed.json'); changed(); pick(); if (step === 2) edit(); draw(); };
  function changed() {
    const same = !saved || JSON.stringify(saved) === JSON.stringify(data), out = [];
    if (!same) { for (const t of data.types) { const o = saved.types.find(x => x.id === t.id); if (!o) out.push('صنف جديد: ' + t.ar); else if (o.price !== t.price) out.push(`${t.ar}: كان ${o.price}، صار ${t.price}`); } for (const o of saved.types) if (!T(o.id)) out.push('محذوف: ' + o.ar);
      const live = saved.fills.filter(f => T(f.t)), a = data.fills.filter(f => !saved.fills.some(o => o.id === f.id)).length, d = live.filter(f => !data.fills.some(o => o.id === f.id)).length; if (a) out.push(`حشوات جديدة: ${a}`); if (d) out.push(`حشوات محذوفة: ${d}`);
      const e = data.fills.filter(f => { const o = saved.fills.find(o => o.id === f.id); return o && JSON.stringify(o) !== JSON.stringify(f); }).length, q = data.sheets.filter(x => JSON.stringify(saved.sheets.find(o => o.id === x.id)) !== JSON.stringify(x)).length, z = saved.sheets.filter(x => !data.sheets.some(o => o.id === x.id)).length;
      if (e) out.push(`بطاقات معدلة: ${e}`); if (q) out.push(`أوراق محفوظة جديدة أو معدلة: ${q}`); if (z) out.push(`أوراق محذوفة: ${z}`); }
    $('sCount').textContent = same ? 'كل الأصناف محدّثة، لا يوجد تعديل جديد.' : 'لم تصل للموظفين بعد. ' + out.join('. '); $('sPublish').disabled = same && !hub.on; $('sUndo').hidden = same || hub.on;
  }
  const sure = (text, cls, act) => { const b = btn(text, cls, () => { if (b.dataset.y) return act(); b.dataset.y = 1; b.classList.add('sure'); b.textContent = 'أكّد الحذف'; }); return b; };
  function typeRow(t, open) {
    const id = 'p' + t.id, price = el('input', { id, value: t.price, inputMode: 'decimal', dir: 'ltr' });
    const f = el('form', { autocomplete: 'off' }, el('div', {}, el('label', { htmlFor: id, textContent: 'سعر النوع كامل' }), price), el('div', { className: 'two' }, btn('احفظ السعر', 'go2', null, 'submit'), sure('احذف الصنف', 'del', () => { data.types = data.types.filter(x => x !== t); data.fills = data.fills.filter(x => x.t !== t.id); const gone = items.filter(p => p.t === t.id).map(p => p.id); items = items.filter(p => p.t !== t.id); slots = slots.map(s => gone.includes(s) ? 0 : s); if (!slots[sel]) sel = slots.findIndex(Boolean); if (!items.length) step = 1; if (type === t.id) type = null; keep(); panel(); say('انحذف: ' + t.ar); })));
    f.addEventListener('submit', e => { e.preventDefault(); const v = digits(price.value); t.price = v; data.fills = data.fills.map(f => { if (f.t !== t.id || f.price !== v) return f; const { price, ...rest } = f; return rest; }); keep(); redo(); say(num(v) > 0 ? `انحفظ سعر ${t.ar}: ${v} ريال` : `انحفظ ${t.ar} بدون سعر. تنبيه فقط.`); });
    const ar = el('input', { id: 'fa' + t.id }), en = el('input', { id: 'fe' + t.id, dir: 'ltr' }), g = el('form', { autocomplete: 'off' }, el('div', {}, el('label', { htmlFor: ar.id, textContent: 'أضف حشوة جاهزة بالعربي' }), ar), el('div', {}, el('label', { htmlFor: en.id, textContent: 'الترجمة بالإنجليزي' }), en), btn('أضف الحشوة', 'go2', null, 'submit'));
    ar.addEventListener('input', () => translate(ar.value, ar.id, v => en.value = v)); en.addEventListener('input', () => cancel(ar.id));
    g.addEventListener('submit', e => { e.preventDefault(); const a = ar.value.trim().replace(/\s+/g, ' '), b = en.value.trim(); if (!a) return say('اكتب الحشوة بالعربي'); if (data.fills.some(f => f.t === t.id && !f.tar && plain(f.ar) === plain(a))) return say('هذه الحشوة موجودة'); data.fills.push({ id: 'n' + Date.now(), t: t.id, ar: a, en: b }); cancel(ar.id); keep(); redo(); say('انضافت: ' + a + (b ? '' : '. تنبيه: بدون ترجمة')); });
    const row = el('details', { className: 'pr', open: !!open }, el('summary', {}, el('span', { textContent: t.ar }), el('em', { textContent: t.price + ' ريال' })), f, g, ...data.fills.filter(x => x.t === t.id).map(x => el('div', { className: 'fl' }, el('span', { textContent: [x.tar, x.ar || 'بدون حشوة'].filter(Boolean).join('، ') }), own(x), sure('حذف', 'del', () => { data.fills = data.fills.filter(y => y !== x); keep(); redo(); }))));
    /* سعر خاص لكل حشوة. إذا انمسح يرجع لسعر النوع */
    function own(x) { const i = el('input', { value: cost(x), inputMode: 'decimal', dir: 'ltr', autocomplete: 'off', className: 'fp' }); i.setAttribute('aria-label', `سعر ${x.ar || t.ar}`); i.addEventListener('change', () => { const v = digits(i.value), at = data.fills.findIndex(f => f.id === x.id); if (at < 0) return; const { price, ...rest } = data.fills[at]; data.fills[at] = num(v) > 0 && v !== t.price ? { ...rest, price: v } : rest; i.value = cost(data.fills[at]); keep(); say(`انحفظ السعر: ${i.value} ريال`); }); return i; }
    const redo = () => row.replaceWith(typeRow(t, true)); return row;
  }
  function panel() { const a = kit.admin; $('sLogin').hidden = a; $('sPanel').hidden = !a; $('sLock').textContent = a ? 'مفتوحة' : 'الإدارة'; if (a) { $('sPrices').replaceChildren(...(data.sheets.length ? [el('details', { className: 'pr' }, el('summary', {}, el('span', { textContent: 'الأوراق المحفوظة' }), el('em', { textContent: data.sheets.length })), ...data.sheets.map(x => el('div', { className: 'fl' }, el('span', { textContent: x.name }), sure('حذف', 'del', () => { data.sheets = data.sheets.filter(y => y !== x); if (cur === x.id) cur = null; keep(); panel(); }))))] : []), ...data.types.map(t => typeRow(t))); changed(); } }
  const tab = n => { $('sPrices').hidden = n !== 1; $('sNewT').hidden = n !== 2; $('sA1').setAttribute('aria-selected', n === 1); $('sA2').setAttribute('aria-selected', n === 2); };
  $('sA1').addEventListener('click', () => tab(1)); $('sA2').addEventListener('click', () => tab(2)); tab(1);
  $('sLock').addEventListener('click', () => { $('sPass').value = $('sWrong').textContent = ''; panel(); $('sAdm').showModal(); });
  $('sAdm').addEventListener('click', e => { if ('close' in e.target.dataset) $('sAdm').close(); });
  $('sLogin').addEventListener('submit', async e => { e.preventDefault(); if (!await kit.check($('sPass').value)) { $('sWrong').textContent = 'الرقم السري غير صحيح'; $('sPass').select(); return; } kit.admin = true; $('sPass').value = ''; tab(1); panel(); });
  $('sOut').addEventListener('click', () => { hub.flush(); kit.admin = false; $('sAdm').close(); panel(); });
  $('nTar').addEventListener('input', () => { const v = $('nTar').value.trim(), full = /محشي/.test(v), core = v.replace(/^(تمر|تمور)\s+/, '').replace(/\s*محشي(ة|ه)?\s*/, ' ').trim(), date = /^(تمر|تمور)(\s|$)/.test(v); translate(core, 'nTar', en => $('nTen').value = en && [full ? 'Stuffed' : '', en.replace(/(^| )[a-z]/g, x => x.toUpperCase()).replace(/ (With|And|Of|In) /g, x => x.toLowerCase()).replace(/( with .*)?$/, (_, w = '') => (date ? ' Dates' : '') + w)].filter(Boolean).join(' ')); }); $('nTen').addEventListener('input', () => cancel('nTar'));
  $('sNewT').addEventListener('submit', e => {
    e.preventDefault(); const ar = $('nTar').value.trim().replace(/\s+/g, ' '), en = $('nTen').value.trim(), price = digits($('nTp').value), unit = $('nTu').value.trim() || '1KG';
    if (!ar) return say('اكتب اسم الصنف'); if (data.types.some(t => plain(t.ar) === plain(ar))) return say('هذا الصنف موجود');
    cancel('nTar'); data.types.push({ id: 't' + Date.now(), ar, en, price, unit }); keep(); e.target.reset(); tab(1); panel(); $('sPrices').scrollTop = 1e6; say(`انضاف: ${ar}` + (en && num(price) ? `، ${price} ريال` : '. تنبيه: فيه حقل ناقص'));
  });
  $('sUndo').addEventListener('click', () => { data = structuredClone(saved); items = items.filter(alive); slots = slots.map(s => item(s) ? s : 0); if (!slots[sel]) sel = slots.findIndex(Boolean); store('stuffed.draft', null); panel(); pick(); if (step === 2) edit(); draw(); say('رجعت الأصناف كما كانت'); });
  const pack2 = d => { const l = a => a.map(x => JSON.stringify(x)).join(',\n'); return `{"types":[\n${l(d.types)}\n],"fills":[\n${l(d.fills)}\n],"sheets":[\n${l(d.sheets)}\n]}\n`; };
  $('sPublish').addEventListener('click', () => kit.give('stuffed.json', new Blob([pack2(data)], { type: 'application/json' })).catch(e => e?.code !== 'declined' && say('ما نزل الملف، جرّب مرة ثانية')));

  /* الحفظ برقم الإدارة: البطاقة تُحفظ كمنتج جاهز بنصها ومسافاتها، والورقة تُحفظ باسم وترتيب بطاقاتها */
  const renamed = p => { const f = data.fills.find(f => f.id === p.src); return !!f && (plain(f.ar) !== plain(p.far) || plain(f.tar || T(f.t).ar) !== plain(p.ar)); };
  function saveCard(p, asNew) {
    const t = T(p.t), old = data.fills.find(f => f.id === p.src), clean = v => v.trim().replace(/\s+/g, ' '), v = { t: p.t, ar: clean(p.far), en: clean(p.fen) };
    if (clean(p.ar) !== t.ar || clean(p.en) !== t.en) Object.assign(v, { tar: clean(p.ar), ten: clean(p.en) }); if (Object.keys(PLAIN).some(k => p.look[k] !== PLAIN[k])) v.look = { ...p.look }; const pay = worth(p); if (pay && pay !== t.price) v.price = pay;
    const twin = data.fills.find(f => f !== old && f.t === v.t && plain(f.ar) === plain(v.ar) && plain(f.tar || '') === plain(v.tar || '')), to = old && !(asNew && renamed(p)) ? old : twin;
    if (to) { const at = data.fills.indexOf(to); data.fills[at] = { id: to.id, ...v }; p.src = to.id; } else { p.src = 'n' + Date.now() + '-' + p.id; data.fills.push({ id: p.src, ...v }); } p.paid = false;
  }
  const scope = () => ($('sW2').checked ? items : [item(slots[sel])]).filter(p => !p.guest);
  function saveForm() {
    const all = $('sW2').checked, same = data.sheets.find(x => plain(x.name) === plain($('sName').value) && plain(x.name)); $('sNameBox').hidden = !all; const loose = all && items.some(p => p.mod); $('sAsNewBox').hidden = !scope().some(renamed);
    $('sSaveTip').textContent = !all ? 'تنحفظ البطاقة بنصها ومسافاتها، وتطلع جاهزة كل مرة تختارها.' : same ? 'فيه ورقة بهذا الاسم، وبيتم تحديثها.' : 'تنحفظ الورقة كاملة بترتيبها، وتفتحها وتطبعها بضغطة.'; if (loose) $('sSaveTip').textContent += ' تعديلك على بطاقات الأقسام الثانية للطباعة الآن فقط، وما ينحفظ مع الورقة.';
  }
  $('sSave').addEventListener('click', () => { if (!ready()) return; $('sKey').value = $('sSaveBad').textContent = ''; $('sName').value = data.sheets.find(x => x.id === cur)?.name || ''; $(cur || item(slots[sel])?.guest ? 'sW2' : 'sW1').checked = true; $('sAsNew').checked = true; saveForm(); $('sSaveBox').showModal(); });
  $('sSaveF').addEventListener('input', saveForm); $('sSaveNo').addEventListener('click', () => $('sSaveBox').close());
  $('sSaveF').addEventListener('submit', async e => {
    e.preventDefault(); const all = $('sW2').checked, name = $('sName').value.trim().replace(/\s+/g, ' '), bad = m => $('sSaveBad').textContent = m;
    if (!all && !scope().length) return bad('هذه البطاقة من قسم ثاني، وتتعدل وتنحفظ من قسمها. اختر الورقة كاملة.');
    if (all && !plain(name)) { bad('اكتب اسم الورقة'); return $('sName').focus(); }
    if (!await kit.check($('sKey').value)) { bad('الرقم السري غير صحيح'); return $('sKey').select(); }
    scope().forEach(p => saveCard(p, $('sAsNew').checked));
    if (all) { const cells = slots.map(id => item(id)?.src || 0), same = data.sheets.find(x => plain(x.name) === plain(name)); if (same) data.sheets[data.sheets.indexOf(same)] = { ...same, name, cells }; else data.sheets.push({ id: 's' + Date.now(), name, cells }); cur = (same || data.sheets.at(-1)).id; }
    $('sKey').value = ''; keep(); $('sSaveBox').close(); say((all ? `انحفظت ورقة ${name}` : 'انحفظت البطاقة') + (hub.on ? '' : ' على هذا الجهاز'));
  });

  /* ملف جديد وصل: يأخذ الجديد، ويبقى ما حُفظ على هذا الجهاز ولم يتغير في الملف */
  const shape = d => ({ types: d.types || [], fills: d.fills || [], sheets: d.sheets || [] }), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function merge(base, mine, next) {
    const out = {};
    for (const k of ['types', 'fills', 'sheets']) {
      const B = new Map(base[k].map(x => [x.id, x])), M = new Map(mine[k].map(x => [x.id, x])), ids = new Set(next[k].map(x => x.id));
      out[k] = next[k].flatMap(n => { const b = B.get(n.id), m = M.get(n.id); return b && eq(b, n) ? (m ? [m] : []) : [n]; }).concat(mine[k].filter(m => !ids.has(m.id) && !B.has(m.id)));
    }
    return out;
  }
  addEventListener('decks', () => { if (step === 1) { pick(); draw(); } });
  function reset() { items.forEach(p => cancel(p.id)); items = []; slots = Array(MAX).fill(0); type = null; away = false; step = 1; cur = null; sel = -1; moving = styling = false; look = { ...PLAIN }; $('sq').value = ''; pick(); draw(); }
  addEventListener('section', e => { if (e.detail === 'stuffed') reset(); });
  async function pull() {
    const t = await hub.read('stuffed.json'); if (t === file) return false;
    const first = !file; file = t; saved = shape(JSON.parse(t)); const d = read('stuffed.draft', null); data = structuredClone(saved);
    if (d) { try { data = d.file === t ? shape(d.data) : merge(shape(JSON.parse(d.file)), shape(d.data), structuredClone(saved)); } catch {} store('stuffed.draft', eq(data, saved) ? null : { file: t, data }); }
    items = items.filter(alive); slots = slots.map(s => item(s) ? s : 0); if (!slots[sel]) sel = slots.findIndex(Boolean); if (!first) { pick(); if (step === 2) edit(); draw(); } return !first;
  }
  cardSheet.decks.stuffed = { W, H, groups: () => [{ key: 'all', name: 'تمور محشية', list: data.fills.filter(f => T(f.t)).map(f => { const t = T(f.t), title = [f.tar || t.ar, f.ar].filter(Boolean).join('، '); return { id: f.id, title, price: cost(f), find: title }; }) }],
    get: id => { const f = data.fills.find(f => f.id === id), t = f && T(f.t); return t ? { title: [f.tar || t.ar, f.ar].filter(Boolean).join('، '), price: cost(f), from: 'تمور محشية' } : null; },
    paint: (c, k, id) => { const f = data.fills.find(f => f.id === id); if (f) card(c, 0, 0, k, { ...fromFill(f), look: { ...PLAIN, ...f.look } }); },
    raw: (c, k, m) => card(c, 0, 0, k, m), copy: id => { const f = data.fills.find(f => f.id === id); return { ...fromFill(f), look: { ...PLAIN, ...f.look }, id, price: cost(f), paid: true }; }, base: () => ({ ...PLAIN }), fixed: () => '', lacks: m => !m.en.trim() || !!m.far.trim() && !m.fen.trim(),
    fields: () => [['ar', 'اسم الصنف'], ['far', 'الحشوة أو المكسرات'], ['en', 'اسم الصنف بالإنجليزي', { ltr: 1 }], ['fen', 'ترجمة الحشوة، راجعها وعدّلها', { ltr: 1 }], ['price', 'السعر', { ltr: 1, num: 1 }]],
    auto: (m, k, done) => { if (k === 'far') translate(m.far, 'g' + m.id, (en, miss) => { m.fen = en; m.miss = miss; done(); }); if (k === 'fen') { cancel('g' + m.id); m.miss = []; } },
    slides: () => [['العربي', ['ag', 'المسافة بين السطرين', -1.6, 2.4, 'أقرب', 'أبعد', .1], ['as', 'حجم الخط', .6, 1.6, 'أصغر', 'أكبر', .01]], ['الإنجليزي', ['eg', 'المسافة بين السطرين', -1.6, 2.4, 'أقرب', 'أبعد', .1], ['es', 'حجم الخط', .6, 1.6, 'أصغر', 'أكبر', .01]], ['السعر والكيلو', ['pg', 'المسافة بين السعر والكيلو', -9, 5, 'أقرب', 'أبعد', .5]]] };
  addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('dialog[open]')) pull().then(n => { if (n && !$('stuffed').hidden) say('تحدّثت الأصناف والأسعار'); }).catch(() => {}); });
  self.stuffed = { pdf: () => cardSheet.pdf(o, false), back, online };
  let sentData = null;
  const link = () => hub.register('stuffed.json', {
    dirty: () => !eq(data, saved),
    build: old => { sentData = structuredClone(data); return eq(shape(JSON.parse(old)), data) ? old : pack2(merge(saved, data, shape(JSON.parse(old)))); },
    done: text => {
      const next = shape(JSON.parse(text)), now = merge(sentData, data, structuredClone(next)); file = text; saved = next;
      if (!eq(now, data)) { data = now; items = items.filter(alive); slots = slots.map(s => item(s) ? s : 0); if (!slots[sel]) sel = slots.findIndex(Boolean); pick(); if (step === 2) edit(); draw(); if ($('sAdm').open) panel(); }
      const left = !eq(data, saved); store('stuffed.draft', left ? { file, data } : null); changed(); if (left) hub.queue('stuffed.json');
    } });
  logo.src = 'assets/logo-dark.png';
  Promise.all([pull(), logo.decode(), ...[700, 900].map(w => document.fonts.load(`${w} 20px ${FONT}`, 'خA1'))]).catch(() => say('ما قدرنا نقرأ أصناف التمور المحشية. حدّث الصفحة.')).then(() => { reset(); dispatchEvent(new Event('decks')); const f = data.fills[0], t = f && T(f.t); if (file) link(); if (t) card($('sMini').getContext('2d'), 0, 0, 426 / W, { t: t.id, ar: t.ar, en: t.en, far: f.ar, fen: f.en }); });
}
