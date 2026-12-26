/* أقسام البطاقات ذات الشعار: المغلفة والشوكولاتة، وتمور فله وعبوات العلا. نفس الشاشة والإدارة، والفرق في C:
   name اسم القسم وملفه، p بداية معرّفات عناصره في الصفحة، cats قوائمه ومقاس بطاقة كل قائمة وشكلها */
self.productCards = C => {
  const { say, read, store, digits, num, plain, FONT } = kit, FILE = C.name + '.json', DRAFT = C.name + '.draft';
  const I = id => id.replace(/^w(?=[A-Z-]|a-|l-|q$)/, C.p), $ = id => kit.$(I(id)), btn = kit.btn, el = (t, o, ...k) => kit.el(t, o?.id ? { ...o, id: I(o.id) } : o, ...k);
  const MM = 25.4 / 72, OLIVE = '#5f5c3c', SAND = '#cd8440', RED = '#ee0000', CATS = Object.fromEntries(Object.entries(C.cats).map(([k, v]) => [k, v.name])), MAIN = Object.keys(CATS)[0], kind = x => x.cat || MAIN, shape = x => C.cats[kind(x)] || C.cats[MAIN];
  /* بطاقة بدون إنجليزي ولا كود: الاسم ثم الوزن ثم السعر */
  const noEn = x => !!x.rows || !!shape(x).plain || !!shape(x).offer;
  const PLAIN = { ay: 0, as: 1, ey: 0, es: 1, pg: 0, px: 0, py: 0, ps: 1, nx: 0, tx: 0, ...C.more }, logo = new Image(), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  /* ترتيب الورقة حسب أكبر بطاقة فيها: ارتفاع الصف وعدد الصفوف، وثلاثة أعمدة إذا كل البطاقات 6 سم أو أصغر، وعمود واحد إذا فيها بطاقة أعرض من 10 سم */
  const grid = list => { const d = list.length ? list.map(size) : [[C.cats[MAIN].W, C.cats[MAIN].H]], w = Math.max(...d.map(x => x[0])), h = Math.max(...d.map(x => x[1])), [T, rows] = h > 105 ? [208.3, 1] : h > 75 ? [100, 2] : h > 70 ? [72.1, 4] : h > 62 ? [68, 4] : h > 51.5 ? [60, 4] : h > 50.5 ? [51.05, 4] : h > 42 ? [50, 5] : h > 36 ? [40, 6] : [35, 7]; return { T, rows, cols: w > 101 ? 1 : w > 62 ? 2 : 3 }; };
  let data = [], saved = [], file = '', items = [], slots = [], sel = -1, step = 1, tab = 'ar', uid = 0, drag = null, moving = false, whole = false, styling = false, cat = MAIN, away = false;
  const item = id => items.find(p => p.id === id), first = () => slots.findIndex(Boolean), clean = v => v.trim().replace(/\s+/g, ' ');

  /* التنسيق العام لكل قسم محفوظ مع المنتجات بسجل رقمه @dates أو @choc، والمنتج الذي له look تنسيقه خاص */
  const full = v => ({ ...PLAIN, ...v }), goods = () => data.filter(x => x.id[0] !== '@'), G = k => full(data.find(x => x.id === '@' + k)?.look), lookOf = x => x.look ? full(x.look) : G(kind(x));
  const OFFER = [['اسم المنتج', ['as', 'حجم الخط', .5, 2, 'أصغر', 'أكبر', .01], ['nx', 'تحريك يمين ويسار', -25, 25, 'يمين', 'يسار', .5, 1], ['ay', 'تحريك فوق وتحت', -10, 5, 'ارفع', 'نزّل', .1]],
    ['السعر الحالي', ['ps', 'حجم الخط', .5, 1.5, 'أصغر', 'أكبر', .01], ['px', 'تحريك يمين ويسار', -25, 25, 'يمين', 'يسار', .5, 1], ['py', 'تحريك فوق وتحت', -10, 12, 'ارفع', 'نزّل', .1]],
    ['السعر قبل العرض', ['es', 'حجم الخط', .5, 1.8, 'أصغر', 'أكبر', .01], ['tx', 'تحريك يمين ويسار', -14, 25, 'يمين', 'يسار', .5, 1], ['ey', 'تحريك فوق وتحت', -12, 12, 'ارفع', 'نزّل', .1]],
    ['شارة العرض', ['bs', 'الحجم', .5, 1.4, 'أصغر', 'أكبر', .01], ['bx', 'تحريك يمين ويسار', -25, 6, 'يمين', 'يسار', .5, 1], ['by', 'تحريك فوق وتحت', -10, 12, 'ارفع', 'نزّل', .1]]];
  const PARTS = p => shape(p).offer ? OFFER : [['الاسم العربي', ['ay', 'الارتفاع', -3.5, 4, 'ارفع', 'نزّل', .1], ['nx', 'تحريك يمين ويسار', -14, 14, 'يمين', 'يسار', .5, 1], ['as', 'حجم الخط', .6, 1.7, 'أصغر', 'أكبر', .01]],
    [p.rows ? 'سطور الأغلفة' : shape(p).plain ? 'وزن المنتج' : 'الاسم الإنجليزي', ['ey', 'الارتفاع', -4, 5, 'ارفع', 'نزّل', .1], ['tx', 'تحريك يمين ويسار', -14, 14, 'يمين', 'يسار', .5, 1], ['es', 'حجم الخط', .6, 1.9, 'أصغر', 'أكبر', .01]],
    [shape(p).plain ? 'السعر' : 'السعر والكيلو', ['pg', shape(p).plain ? 'المسافة بين الرقم والريال' : 'المسافة بينهما', -12, 13, 'أقرب', 'أبعد', .5], ['px', shape(p).plain ? 'تحريك يمين ويسار' : 'تحريكهما يمين ويسار', -8, 14, 'يمين', 'يسار', .5, 1], ['py', 'الارتفاع', -4, 4, 'ارفع', 'نزّل', .1], ['ps', 'حجم الخط', .7, 1.5, 'أصغر', 'أكبر', .01]]];

  /* الخلفية مرسومة بنفس قياسات قوالب الوورد */
  const back = (c, S = C.cats[MAIN]) => { c.fillStyle = '#f2ecdc'; c.fill(S.cream); c.fillStyle = '#b09a6b'; c.fill(S.gold); if (S.band) c.fillRect(0, S.band, S.W, S.H - S.band); c.drawImage(logo, S.logo[0], S.logo[1], S.logo[2], S.logo[2] * 479 / 900); };
  /* بطاقة العرض، بوحدات 100×50 وتكبر مع عرض المكنوز: السعر الحالي كبير، والسابق مشطوب، والشارة، والاسم تحت */
  /* الشارة: عشرة رؤوس مأخوذة من قياسات صورة القالب. ثلاث طبقات: إطار، ثم خط أبيض، ثم الداخل */
  const BADGE = [[1, .991, .973, .947, .918, .897, .882], [.958, .949, .925, .897, .873, .85, .838], [.918, .907, .882, .853, .829, .81, .8]].map(q => {
    const at = i => { const n = (i + 120) % 12, r = q[n > 6 ? 12 - n : n], t = i * Math.PI / 60; return [Math.sin(t) * r, -Math.cos(t) * r]; }, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], f = p => p.map(v => v.toFixed(4)).join(' ');
    return new Path2D('M' + f(mid(at(-1), at(0))) + Array.from({ length: 120 }, (_, i) => 'Q' + f(at(i)) + ' ' + f(mid(at(i), at(i + 1)))).join('') + 'Z');
  });
  function offer(c, S, p, m) {
    const { wide, put } = cardSheet.text(c), { left, right, lay: A } = S, [bx, by, br] = A.badge, end = S.W / S.k; let small = false;
    if (p.code) put('كود ' + p.code, ...S.code, 700, SAND, 'left', true);
    c.save(); c.translate(bx + m.bx, by + m.by); c.scale(br * m.bs, br * m.bs); BADGE.forEach((q, n) => { c.fillStyle = n === 1 ? '#fff' : '#d99a58'; c.fill(q); }); c.restore();
    const u = br / 11.3 * m.bs; put('عرض', bx + m.bx, by + m.by - .6 * u, 16 * u, 700, S.tag, 'center', true); put('خاص', bx + m.bx, by + m.by + 5.5 * u, 13.5 * u, 700, S.tag, 'center', true);
    /* رقم وبعده «ريال». إذا الرقم طويل يصغر حتى يكفي مكانه */
    const sum = (n, [x, y, pt, unit, room], dx, dy, col, scale) => {
      n = String(n || ''); if (!n) return; const gap = 2 * A.gap, all = z => wide(n, z, 700) + gap + wide('ريال', z * unit, 700); let z = Math.min(pt, pt * room / all(pt)) * scale; const w = wide(n, z, 700), xr = Math.min(end - 2, Math.max(2 + all(z), x + dx));
      put(n, xr, y + dy, z, 700, col, 'right'); put('ريال', xr - w - gap * scale, y + dy, z * unit, 700, col, 'right', true); return [xr - w, xr, y + dy - z * MM * .36];
    };
    const old = sum(p.was, A.old, m.tx, m.ey, OLIVE, m.es), g = A.gap; sum(p.price, A.now, m.px, m.py, SAND, m.ps);
    if (old) { c.save(); c.fillStyle = RED; c.fillRect(old[0] - g, old[2] - .62 * g, old[1] - old[0] + 2.2 * g, 1.24 * g); c.restore(); }
    /* الاسم: سطر واحد، وإذا كبر ينقسم على سطرين */
    const t = String(p.ar || '').trim().replace(/\s+/g, ' '), [nx, ny, npt, room, tall] = A.name, foot = S.H / S.k - .8; if (t) {
      let z = Math.min(npt, npt * room / wide(t, npt, 900)) * m.as, rows = [t]; const ws = t.split(' '), y0 = ny + m.ay, L = left(Math.min(foot, y0 + 1)), R = right(y0 - 3), over = () => Math.max(...rows.map(x => wide(x, z, 900))) / Math.min(end * .78, R - L);
      const long = A.wrap && wide(t, npt, 900) > room * 1.15;                      // لوحة A5 فيها مكان: الطويل ينقسم بدل ما يصغر
      if ((over() > 1 || long) && ws.length > 1) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const two = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')], w = Math.max(...two.map(x => wide(x, 10, 900))); if (w < best) best = w, rows = two; } if (long) z = Math.min(npt, npt * room / (best * npt / 10)) * m.as; }
      if (over() > 1) z /= over(); if (rows.length > 1) z = Math.min(z, tall / MM / 1.15); if (z < 6.3) small = true;
      const step = z * MM * 1.15, down = (rows.length - 1) * step / 2 + z * MM * .4, y = Math.min(y0, foot - down);
      rows.forEach((x, i) => { const w = wide(x, z, 900) / 2; put(x, Math.min(R - w, Math.max(L + w, nx + m.nx)), y + (i - (rows.length - 1) / 2) * step, z, 900, OLIVE, 'center', true); });
    }
    return small;
  }
  function card(c, x0, y0, k, p) {
    const S = shape(p), { W, H, left, right } = S;
    c.save(); c.translate(x0, y0); c.scale(k, k); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    if (S.offer) { c.scale(S.k, S.k); back(c, S); c.textBaseline = 'alphabetic'; const q = offer(c, S, p, { ...PLAIN, ...p.look }); c.restore(); return q; }
    back(c, S);
    let small = false; const m = { ...PLAIN, ...p.look }; c.textBaseline = 'alphabetic';
    const { wide, put } = cardSheet.text(c);
    const rows = (p.rows || []).filter(t => t.trim());
    small = cardSheet.names(c, rows.length ? { ar: p.ar } : S.plain ? { ar: p.ar, en: String(p.unit || '').replace('±', '±\u200f') } : p, { ar: (rows.length ? 16.8 : S.ar) + m.ay, en: S.en + m.ey, arPt: rows.length ? 14 : S.arPt, enPt: S.enPt, as: m.as, es: m.es, arRoom: rows.length ? 56 : S.arRoom, enRoom: S.enRoom, left, right, mid: S.mid, midA: S.mid + m.nx, midE: S.mid + m.tx, top: S.top, enRtl: S.plain, floor: S.py + m.py - S.pt * m.ps * MM * .74 - S.air, ink: OLIVE });
    if (S.plain) { /* الرقم كبير وبعده «ريال» أصغر، والاثنان في الوسط */
      if (!p.price) { c.restore(); return small; } const z = S.pt * m.ps, y = S.py + m.py, n = String(p.price || ''), w1 = wide(n, z, 700), w2 = wide('ريال', z * .8, 700), gap = Math.max(.4, 1.7 + m.pg * .4), all = w1 + gap + w2, x = Math.min(right(y - 4), Math.max(left(y) + all, S.px + m.px + all / 2));
      put(n, x, y, z, 700, SAND, 'right'); put('ريال', x - w1 - gap, y, z * .8, 700, SAND, 'right', true); c.restore(); return small;
    }
    if (p.code) put('كود ' + (p.code || ''), ...S.code, 700, SAND, 'left', true);
    /* سطور الأغلفة: ما بعد الفاصلة بلون السعر */
    rows.forEach((t, i) => {
      const [, a, b = ''] = t.trim().match(/^(.*?[،,])\s*(.*)$/) || [0, t.trim()], ry = 23.6 + m.ey + i * 5.8 * Math.max(1, m.es * .95), room = right(ry - 3) - left(ry + 1); let rz = 10 * m.es; const full = () => wide(a, rz, 700) + (b ? wide(b, rz, 700) + rz * .1 : 0); while (full() > room && rz > 4) rz *= .97; if (rz < 6.3) small = true;
      const w = full(), x = Math.min(right(ry - 3), Math.max(left(ry + 1) + w, 46.7 + m.tx + w / 2)); put(a, x, ry, rz, 700, OLIVE, 'right', true); if (b) put(b, x - w, ry, rz, 700, SAND, 'left', true);
    });
    /* السعر والكيلو: المسافة بينهما، ومكانهما، وارتفاعهما، وحجمهما */
    const y = S.py + m.py, z = S.pt * m.ps, price = p.price ? p.price + ' S.R' : '', kg = p.unit || S.unit, a = Math.max(left(y) - .5, S.px + m.px - S.wide - m.pg), b = Math.min(W - 3, S.px + m.px + S.wide + m.pg), [one, two] = S.flip ? [kg, price] : [price, kg], need = wide(one, z, 700) + wide(two, z, 700) + 3;
    put(one, a, y, z, 700, SAND, 'left'); put(two, Math.max(b, a + need), y, z, 700, SAND, 'right');
    c.restore(); return small;
  }
  /* البطاقة الضيفة من قسم ثاني: guest، ومرجعها في src */
  const live = p => p?.guest ? cardSheet.guest(p.src) : null;
  /* turn: بطاقة طولية تنام في الورقة حتى تكفي اثنتان */
  const size = p => { const g = live(p) || shape(p || {}); return g.turn ? [g.H, g.W] : [g.W, g.H]; }, cap = (list = items) => { const g = grid(list); return g.rows * g.cols; };
  /* مكان كل بطاقة: وسط عمودها ووسط صفها، من اليمين، والقفا معكوس الأعمدة */
  const box = (i, back, id) => {
    const { T, rows, cols } = grid(items), big = T === 72.1, gap = big ? .8 : (296.5 - rows * T) / (rows + 1), y = (big ? 2.85 : gap) + Math.floor(i / cols) * (T + gap), col = back ? cols - 1 - i % cols : i % cols;
    const [w, h] = id ? size(item(id)) : [cols === 3 ? 60 : C.cats[MAIN].W, T]; const tight = T === 51.05 && items.every(p => size(p)[0] < 72) ? 3.7 : 0;   // ورقة كلها محشية: نفس هوامش قسمها
    return [(cols === 1 ? 105 : cols === 3 ? 175 - col * 70 : col ? 54.5 + tight : 155.5 - tight) - w / 2, y + (T - h) / 2, w, h];
  };
  /* إذا تغيّر أطول مقاس في الورقة يتغير عدد الصفوف، والبطاقات تتقدم إذا ما بقي مكانها */
  function fit() {
    const n = cap(); if (n === slots.length) return; const on = slots[sel], last = slots.findLastIndex(Boolean);
    slots = last >= n ? slots.filter(Boolean) : slots.slice(0, n); while (slots.length < n) slots.push(0); sel = on ? slots.indexOf(on) : -1;
  }
  const paint = (c, x, y, k, p) => { if (!p.guest) return card(c, x, y, k, p); const g = live(p); let small = false; if (g) { c.save(); c.translate(x, y); small = !!g.paint(c, k, p.mod); c.restore(); } return small; };
  const lie = (c, x, y, k, p) => { const S = !p.guest && shape(p); if (!S?.turn) return paint(c, x, y, k, p); c.save(); c.translate(x + S.H * k, y); c.rotate(Math.PI / 2); paint(c, 0, 0, k, p); c.restore(); };
  const o = { at: box, size: id => box(0, false, id).slice(2), get slots() { return slots; }, paint: (c, k, id) => lie(c, 0, 0, k, item(id)) };

  /* ترجمة أسماء المغلف بأسلوب الملف: SUKARI AL QASSIM STUFFED WITH ALMOND WRAPPED */
  const WORDS = { 'صقعي': 'SAQAEE', 'سكري': 'SUKARI', 'مجدول': 'MAJDOOL', 'عجوه': 'AJWA', 'خلاص': 'KHALAS', 'صفاوي': 'SAFAWI', 'خضري': 'KHUDRI', 'صفري': 'SUFRI', 'مبروم': 'MABROOM', 'عنبره': 'ANBARA', 'رشوديه': 'RUSHODIAH', 'ونانه': 'WANANA', 'منيفي': 'MUNIFI', 'تمر': 'DATES', 'تمور': 'DATES', 'القصيم': 'AL QASSIM', 'المدينه': 'AL MADINA', 'الخرج': 'AL KHARJ', 'الرياض': 'AL RIYADH', 'حايل': 'HAIL', 'حائل': 'HAIL', 'الزلفي': 'AL ZULFI', 'اشيقر': 'USHAIQER', 'الاحساء': 'AL AHSA', 'فاخر': 'DELUXE', 'فاخره': 'DELUXE', 'جامبو': 'JUMBO', 'جالكسي': 'GALAXY', 'ملكي': 'ROYAL', 'بريميوم': 'PREMIUM', 'حبات': 'PIECES', 'حبه': 'PIECE', 'مشكل': 'MIXED', 'رطب': 'FRESH', 'كبير': 'LARGE', 'وسط': 'MEDIUM', 'صغير': 'SMALL', 'لبانه': 'LUBANA', 'شيشي': 'SHISHI', 'برني': 'BARNI', 'مفتل': 'MUFFTAL', 'ذهبي': 'GOLD', 'العلا': 'AL-ULA', 'وادي': 'WADI', 'الدواسر': 'AL DAWASIR', 'سوبر': 'SUPER', 'معمول': 'MAAMOUL', 'قشد': 'QSHDIA', 'قشديه': 'QSHDIA', 'كليجا': 'KLEIJA', 'بسبوسه': 'BASBOUSA', 'حلقوم': 'HULKUM', 'نوقا': 'NOUGA', 'كروكان': 'CROCAN', 'كوكيز': 'COOKIES', 'كيك': 'CAKE', 'كعك': 'CAKE', 'رهش': 'RAHASH', 'رول': 'ROLL', 'ميني': 'MINI', 'مينى': 'MINI', 'جوزيه': 'JOZEIAH', 'هريسه': 'HARESA', 'فتيت': 'FETIT', 'حساوي': 'HASAWI', 'نجدي': 'NAJDI', 'عقيلي': 'AGHYLEY', 'بر': 'WHOLE WHEAT', 'تمريه': 'TAMREYA' };
  function english(ar) {
    let t = plain(ar).replace(/بدون سكر/g, '@NO_SUGAR').replace(/بدون نوي?ي?/g, '@PITTED').replace(/درجه اولي/g, '@HIGH_QUALITY').replace(/درجه ثانيه/g, '@SECOND_GRADE'), miss = [], fill = ''; const wrap = /مغلف/.test(t); t = t.replace(/\s*مغلفه?\s*/g, ' | ');
    t = t.replace(/(?:محشي(?:ه)?(?: ب)?|حشوه|بحشوه)\s*([^|@]+)/, (_, f) => { const r = stuffedTranslate(f); miss.push(...r.miss); fill = r.en.replace(/^with /i, ''); return ' '; });
    const w = t.split(/[\s|]+/).filter(Boolean).map(x => { if (x[0] === '@') return x.slice(1).replace('_', ' '); if (/^\d+$/.test(x)) return x; const e = WORDS[x] || WORDS['ال' + x]; if (e) return e; const r = stuffedTranslate(x); if (r.miss.length) { miss.push(x); return ''; } return r.en.replace(/^with /i, 'WITH '); });
    return { en: [...w, fill && 'STUFFED WITH ' + fill, wrap && 'WRAPPED'].filter(Boolean).join(' ').toUpperCase(), miss };
  }

  /* عبوة تمر لبانة العلا سوبر ← Super Al-Ula Lubana Dates Pack */
  const packed = ar => { const r = english(plain(ar).replace(/عبوه|تمر|تمور|سوبر|العلا/g, ' ')), has = w => plain(ar).includes(w), t = r.en.toLowerCase().replace(/(^| )[a-z]/g, x => x.toUpperCase()); return { en: [has('سوبر') && 'Super', has('العلا') && 'Al-Ula', t, /تمر|تمور/.test(plain(ar)) && 'Dates', has('عبوه') && 'Pack'].filter(Boolean).join(' '), miss: r.miss }; };
  const cocoa = ar => { const r = stuffedTranslate(ar); return { en: r.en.toUpperCase(), miss: r.miss }; };
  /* السعر قبل العرض لازم يكون أعلى من الحالي */
  const wrong = p => shape(p).offer && num(p.was) > 0 && !(num(p.was) > num(p.price));
  /* الناقص تنبيه فقط، وما يمنع الطباعة ولا الحفظ. وزن منتجات المحل اختياري */
  const lack = p => [!p.ar.trim() && 'الاسم', !p.en.trim() && !noEn(p) && 'الإنجليزي', !p.code && !shape(p).free && !shape(p).plain && 'الكود', !(num(p.price) > 0) && 'السعر'].filter(Boolean);
  const bad = p => wrong(p) || p.miss?.length || lack(p).length;
  function draw() {
    const c = $('wPage').getContext('2d'), k = 6, two = step === 2 && items.length > 0; c.fillStyle = '#fff'; c.fillRect(0, 0, 1260, 1782);
    slots.forEach((id, i) => {
      const [x, y, W, H] = box(i, false, id); if (two && !id) { c.strokeStyle = '#cfc6ae'; c.lineWidth = 3; c.setLineDash([14, 10]); c.strokeRect(x * k + 4, y * k, W * k - 8, H * k); c.setLineDash([]); }
      if (!id) return; c.globalAlpha = drag?.on && drag.from === i ? .25 : 1; lie(c, x * k, y * k, k, item(id)); c.globalAlpha = 1;
      if (two && i === sel) { c.strokeStyle = '#38371f'; c.lineWidth = 12; c.strokeRect(x * k - 3, y * k - 8, W * k + 6, H * k + 16); }
      if (two && bad(item(id))) { c.fillStyle = '#8a2f12'; c.beginPath(); c.arc((x + W) * k - 34, y * k, 34, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = `700 48px ${FONT}`; c.textAlign = 'center'; c.fillText('!', (x + W) * k - 34, y * k + 17); }
    });
    if (drag?.on) { const [, , W, H] = box(0, false, slots[drag.from]); c.save(); c.shadowColor = 'rgb(56 55 31/.5)'; c.shadowBlur = 40; c.fillRect((drag.x - W / 2) * k, (drag.y - H / 2) * k, W * k, H * k); c.restore(); lie(c, (drag.x - W / 2) * k, (drag.y - H / 2) * k, k, item(slots[drag.from])); }
    const p = item(slots[sel]); if (two && p && $('wCard')) { const small = paint($('wCard').getContext('2d'), 0, 0, 8, p); $('wNote').textContent = [!p.guest && lack(p).length ? `ناقص: ${lack(p).join('، ')}. تقدر تطبع عادي.` : '', wrong(p) && num(p.price) > 0 ? 'السعر قبل العرض لازم يكون أعلى من السعر الحالي.' : '', p.miss?.length ? `ما عرفت ترجمة: ${p.miss.join('، ')}. راجع الإنجليزي.` : '', small ? 'النص طويل وخطه صار صغيرًا. اختصره حتى يطلع واضحًا.' : ''].filter(Boolean).join(' '); }
    const used = slots.filter(Boolean).length; $('wNext').textContent = used ? `خلصت، عدّل واطبع (${used} من ${slots.length})` : 'اختر منتجًا أولًا'; $('wNext').disabled = !used;
    $('wPick').hidden = $('wNext').hidden = two; $('wEdit').hidden = $('wPrint').hidden = $('wPdf').hidden = $('wSave').hidden = !two; kit.$(C.name).classList.toggle('editing', two);
    $('wT1').setAttribute('aria-selected', !two); $('wT2').setAttribute('aria-selected', two); $('wLock').textContent = kit.admin ? 'مفتوحة' : 'الإدارة';
    $('wTip').textContent = moving ? 'اضغط المكان الجديد في الورقة' : 'اضغط البطاقة لتعديلها، أو اسحبها لتغيير مكانها';
  }
  const shut = n => { const enter = n === 2 && step !== 2; step = n; moving = false; if (n === 2) { if (enter || !slots[sel]) sel = first(); edit(); } else pick(); draw(); scrollTo({ top: 0 }); };

  /* الخطوة 1: اختيار المنتجات */
  const from = x => ({ src: x.id, cat: x.cat, ...(x.rows ? { rows: [...x.rows] } : {}), code: x.code, ar: x.ar, en: x.en, price: x.price, ...(shape(x).offer ? { was: x.was } : {}), unit: x.unit, look: lookOf(x) }), has = x => items.find(p => p.src === x.id);
  function add(v) { const p = { id: ++uid, ...v }, n = cap([...items, p]); if (slots.filter(Boolean).length >= n) { say(n === 1 && slots.length === 1 ? 'هذه الورقة تكفي لوحة A5 وحدة. ألغِ المختارة أول.' : n === 1 ? 'لوحة A5 تطبع لحالها في الورقة. ألغِ البطاقات المختارة أول.' : n < slots.length ? `هذه البطاقة أكبر، والورقة معها تكفي ${n} فقط. ألغِ واحدة أول.` : `الورقة ممتلئة: ${n} بطاقات. ألغِ واحدة أو اضغط «خلصت».`); return; } items.push(p); fit(); slots[slots.indexOf(0)] = p.id; return p; }
  function drop(p) { items = items.filter(x => x !== p); slots = slots.map(s => s === p.id ? 0 : s); fit(); if (!slots[sel]) sel = first(); }
  function pick() {
    const words = plain($('wq').value).split(' ').filter(Boolean), hit = goods().filter(x => (words.length || kind(x) === cat) && words.every(w => plain(`${x.ar} ${x.en} ${x.code} ${shape(x).plain ? x.unit : ''}`).includes(w) || x.code.startsWith(w)));
    const row = (p, on, act, key) => { const b = el('button', { type: 'button', className: 'row', onclick: () => { act(); pick(); draw(); $('wList').querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true }); } }, el('i', { textContent: on ? '✓' : '+' }), el('span', {}, el('b', { textContent: p.ar || 'منتج جديد' }), ...(p.was && !p.guest ? [el('small', { textContent: 'قبل العرض ' + p.was + ' ريال' })] : p.unit && !p.guest && shape(p).plain ? [el('small', { textContent: p.unit, style: 'direction:rtl' })] : p.code && goods().filter(x => x.ar === p.ar).length > 1 ? [el('small', { textContent: 'كود ' + p.code })] : [])), el('em', { textContent: on ? 'مختار، إلغاء' : p.price ? p.price + ' ريال' : 'بدون سعر' }))   /* القائمة: العربي والسعر فقط. الكود يظهر إذا تكرر الاسم */; b.dataset.k = key; b.setAttribute('aria-pressed', !!on); return b; };
    const more = cardSheet.others(C.name), mine = more.find(g => g.key === cat), left = goods().filter(x => !has(x) && kind(x) === cat), free = slots.filter(s => !s).length; $('wAll').textContent = left.length && free ? (left.length > free ? 'عبّي الورقة' : 'اختر الكل') : 'إلغاء الكل'; $('wAll').hidden = !data.length; $('wHead').hidden = !!mine;
    if (mine) away = true;
    cardSheet.strip($('wPick'), pending(), () => [FILE, pack(data)]);
    $('wCats').replaceChildren(...[...Object.entries(CATS), ...(more.length ? [0] : []), ...(away ? more.map(g => [g.key, g.name]) : [])].map(v => { if (!v) return cardSheet.moreBtn(away, slots.filter(id => id && item(id).guest).length, () => { away = !away; if (!away && mine) { cat = MAIN; $('wq').value = ''; } pick(); $('wCats').querySelector('.moreT').focus({ preventScroll: true }); }); const [k, name] = v; const n = slots.filter(id => id && kind(item(id)) === k).length, b = btn(name + (n ? `، ✓ ${n}` : ''), '', () => { cat = k; $('wq').value = ''; pick(); }); b.setAttribute('aria-pressed', k === cat && (!words.length || !!mine)); return b; }));
    if (mine) { const list = mine.list.filter(x => words.every(w => plain(x.find).includes(w))); return $('wList').replaceChildren(...(list.length ? list.map(x => { const p = items.find(p => p.src === x.src); return row({ ar: x.title, price: x.price }, p, () => p ? drop(p) : add({ guest: true, cat: mine.key, src: x.src, code: '-', ar: x.title, en: '-', price: '1', unit: '-', look: {} }), x.src); }) : [el('p', { textContent: 'ما لقينا بطاقة بهذا الاسم.' })])); }
    $('wList').replaceChildren(...items.filter(p => !p.src).map(p => row(p, true, () => drop(p), 'u' + p.id)), ...(hit.length ? hit.map(x => { const p = has(x); return row(x, p, () => p ? drop(p) : add(from(x)), x.id); }) : [el('p', { textContent: 'ما لقينا منتجًا بهذا الاسم أو الكود.' })]));
  }
  $('wq').addEventListener('input', pick);
  $('wAll').addEventListener('click', () => { const left = goods().filter(x => !has(x) && kind(x) === cat); if (left.length && slots.includes(0)) left.slice(0, slots.filter(s => !s).length).forEach(x => add(from(x))); else { items = []; fit(); slots.fill(0); sel = -1; } pick(); draw(); });
  /* منتجات جديدة بأي عدد: تنحفظ على الجهاز، وتدخل الورقة إذا فيها مكان، وتوصل للكل مع ملف القسم */
  const isNew = x => !saved.some(s => s.id === x.id), pending = () => goods().filter(x => { const s = saved.find(s => s.id === x.id); return !s || !eq(s, x); }).length + saved.filter(s => s.id[0] !== '@' && !data.some(x => x.id === s.id)).length + (data.some(x => x.id[0] === '@' && !eq(x, saved.find(s => s.id === x.id))) ? 1 : 0);
  function addNew(key = cat, then) {
    const S = C.cats[key], num1 = { ltr: 1, num: 1 }, words = { cocoa, box: packed }[S.words] || english, of = () => goods().filter(x => kind(x) === key && isNew(x));
    cardSheet.addMany({ title: `منتجات جديدة في ${S.name}`, list: of, file: () => [FILE, pack(data)], blank: () => ({ code: '', ar: '', en: '', price: '', was: '', unit: S.offer || S.plain ? '' : S.unit }),
      fields: S.offer ? [['ar', 'اسم المنتج', { wide: 1 }], ['price', 'السعر الحالي', num1], ['was', 'السعر قبل العرض', num1], ['code', 'الكود، اختياري', num1]] : S.plain ? [['ar', 'اسم المنتج', { wide: 1 }], ['unit', 'الوزن، اختياري', { hint: '800 جرام' }], ['price', 'السعر', num1]] : [['ar', 'الاسم بالعربي', { wide: 1 }], ['en', 'الاسم بالإنجليزي، راجعه', { wide: 1, ltr: 1 }], ['code', S.free ? 'الكود، اختياري' : 'الكود', num1], ['price', 'السعر', num1], ['unit', S.unitName, { ltr: 1 }]],
      auto: (m, k, done) => { if (k === 'ar' && !S.plain && !S.offer && !m.own) { m.en = words(m.ar).en; done(); } if (k === 'en') m.own = !!m.en.trim(); },
      save: rows => {
        const old = of(), keepIds = new Set(rows.map(r => r.id)), fresh = []; data = data.filter(x => !old.includes(x) || keepIds.has(x.id));
        rows.forEach((r, n) => { const id = r.id || 'n' + Date.now() + '-' + n, x = { id, ...record({ ...r, ...(key !== MAIN ? { cat: key } : {}), look: r.look || G(key) }) }, i = data.findIndex(y => y.id === id); if (i < 0) { data.push(x); fresh.push(x); } else data[i] = x; });
        for (const p of items) { const x = !p.guest && rows.some(r => r.id === p.src) && data.find(x => x.id === p.src); if (x) Object.assign(p, from(x), { paid: false }); }
        if (!then) for (const x of fresh) if (slots.filter(Boolean).length < cap([...items, from(x)])) add(from(x));
        keep(); then?.(); const tip = rows.filter(r => lack({ ...r, cat: key }).length).length, dup = rows.find(r => taken(r.code, r.id) && goods().filter(x => x.code === clean(r.code)).length > 1);
        return [tip && `تنبيه: ${tip === 1 ? 'منتج فيه حقل ناقص' : tip + ' منتجات فيها حقول ناقصة'}.`, dup && `الكود ${dup.code} مكرر.`].filter(Boolean).join(' ');
      } });
  }
  cardSheet.adders[C.name] = addNew; $('wNew').addEventListener('click', () => addNew());

  /* الخطوة 2: التعديل */
  function edit() {
    const p = item(slots[sel]); if (!p) return $('wItems').replaceChildren();
    const f = (k, text, ltr, number) => { const i = el('input', { id: 'w-' + k, value: p[k] }); if (ltr) i.dir = 'ltr'; if (number) i.inputMode = 'decimal'; i.addEventListener('input', () => {
      p[k] = number ? digits(i.value) : i.value;
      if (k === 'price' || k === 'unit') p.paid = true;
      if (k === 'ar' && !p.own && !noEn(p)) { const r = ({ cocoa, box: packed }[shape(p).words] || english)(i.value); p.en = r.en; p.miss = r.miss; if ($('w-en')) $('w-en').value = p.en; }
      if (k === 'en') { p.own = !!i.value.trim(); p.miss = []; } draw(); }); return el('div', {}, el('label', { htmlFor: i.id, textContent: text }), i); };
    const slide = (...v) => cardSheet.slider(I('w-' + v[0]), v, k => p.look[k], (k, n) => { p.look[k] = n; if (whole) items.forEach(x => x.look[k] = n); draw(); });
    const fix = (a, b) => el('div', { className: 'fix' }, el('span', { textContent: a }), el('b', { textContent: b }));
    /* التعديل المعتاد: النصوص والكود فقط. وأشرطة التنسيق داخل زر «التنسيق» */
    const names = p.rows ? [f('ar', 'اسم المنتج بالعربي'), ...p.rows.map((t, n) => { const i = el('input', { id: 'w-row' + n, value: t }); i.addEventListener('input', () => { p.rows[n] = i.value; draw(); }); return el('div', {}, el('label', { htmlFor: i.id, textContent: `السطر ${n + 1}، وما بعد الفاصلة ملوّن` }), i); })] : [f('ar', 'اسم المنتج بالعربي'), f('en', 'اسم المنتج بالإنجليزي', 1)];
    const g = live(p), fields = g ? cardSheet.guestEdit(p, g, draw, () => { edit(); draw(); }) : shape(p).offer ? [f('ar', 'اسم المنتج'), el('div', { className: 'two' }, f('price', 'السعر الحالي', 1, 1), f('was', 'السعر قبل العرض', 1, 1)), f('code', 'رقم الكود، اختياري', 1, 1)] : shape(p).plain ? [f('ar', 'اسم المنتج'), f('unit', 'وزن المنتج'), f('price', 'السعر', 1, 1), ...(p.src ? [fix('السعر المحفوظ في الموقع', (data.find(x => x.id === p.src)?.price || '-') + ' ريال')] : [])] : p.src ? [...names, f('code', shape(p).free ? 'رقم الكود، اختياري' : 'رقم الكود', 1, 1), fix('السعر، يتغير من الإدارة', p.price + ' ريال')] : [f('code', shape(p).free ? 'رقم الكود، اختياري' : 'رقم الكود', 1, 1), f('price', 'السعر', 1, 1), f('unit', shape(p).unitName, 1), ...names];
    const parts = Object.fromEntries(PARTS(p).map((v, n) => [(shape(p).offer ? ['ar', 'pr', 'en', 'bd'] : ['ar', 'en', 'pr'])[n], v]));
    const view = el('canvas', { id: 'wCard', className: 'one', width: Math.round((g || shape(p)).W * 8), height: Math.round((g || shape(p)).H * 8) }); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'البطاقة المختارة'); if (view.height > view.width) view.style.maxWidth = '190px';
    if (!g) view.addEventListener('click', e => { const y = (e.clientY - view.getBoundingClientRect().top) / view.clientHeight, S = shape(p), v = y * S.H, t = S.offer ? S.hit(e.offsetX / view.clientWidth, y) : v < S.ar - 7 ? 'code' : v > S.py - 6 ? 'pr' : v < (S.ar + S.en) / 2 ? 'ar' : 'en'; if (styling && t !== 'code') { tab = t; edit(); draw(); } else $({ code: 'w-code', ar: 'w-ar', en: p.rows ? 'w-row0' : shape(p).offer ? 'w-was' : shape(p).plain ? 'w-unit' : 'w-en', pr: 'w-price' }[t])?.focus(); });
    const go = (d, text, name) => { const b = btn(text, '', () => { do sel = (sel + d + slots.length) % slots.length; while (!slots[sel]); edit(); draw(); }); b.setAttribute('aria-label', name); b.disabled = slots.filter(Boolean).length < 2; return b; };
    $('wItems').replaceChildren(el('section', { className: 'prod' }, el('div', { className: 'big' }, go(-1, '‹', 'البطاقة السابقة'), view, go(1, '›', 'البطاقة التالية')), el('p', { className: 'nth', textContent: `البطاقة ${slots.slice(0, sel + 1).filter(Boolean).length} من ${slots.filter(Boolean).length}` }), el('div', { className: 'three' }, btn('انقلها', '', () => { moving = !moving; draw(); if (moving) { $('wPage').scrollIntoView({ block: 'nearest' }); say('اضغط المكان الجديد في الورقة'); } }), btn('كرّرها', '', () => { const i = slots.indexOf(0); if (i < 0) return say(slots.length === 1 ? 'لوحة A5 تطبع لحالها في الورقة. للنسخ زد العدد في نافذة الطباعة.' : `الورقة ممتلئة: ${slots.length} بطاقات`); slots[i] = p.id; draw(); say('انضافت نسخة ثانية'); }),
        btn('شيلها', 'del', () => { slots[sel] = 0; if (!slots.includes(p.id)) items = items.filter(x => x !== p); fit(); sel = first(); if (items.length) { edit(); draw(); } else shut(1); })), el('p', { className: 'note', id: 'wNote' }), ...fields,
      ...g ? [] : [cardSheet.styleBox(I('wStyle'), styling, () => { styling = !styling; edit(); draw(); if (styling) $('wStyle').scrollIntoView({ block: 'center' }); },
        el('div', {}, el('p', { className: 'scopeT', textContent: 'الارتفاع والحجم والمسافات تتغير في:' }), el('div', { className: 'seg tabs' }, ...[[false, 'هذه البطاقة'], [true, 'كل اللوح']].map(([v, name]) => { const b = btn(name, 'scope', () => { whole = v; if (v) { items.forEach(x => x.look = { ...p.look }); say('أي تغيير الآن ينطبق على كل اللوح'); } edit(); draw(); }); b.setAttribute('aria-pressed', v === whole); return b; }))),
        el('div', { className: 'seg tabs' }, ...Object.entries(parts).map(([k, [name]]) => { const b = btn(name, '', () => { tab = k; edit(); draw(); }); b.setAttribute('aria-pressed', k === tab); return b; })), ...parts[tab].slice(1).map(v => slide(...v)),
        btn('رجّع للتنسيق العام' + (whole ? ' لكل اللوح' : ''), '', () => { for (const x of whole ? items : [p]) x.look = G(kind(x)); edit(); draw(); }))]));
  }
  const page = $('wPage'), spot = e => { const b = page.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 210, y = (e.clientY - b.top) / b.height * 297; return { x, y, i: slots.findIndex((_, i) => { const [a, c, w, h] = box(i); return x > a && x < a + w && y > c - 6 && y < c + h + 6; }) }; };
  const swap = (a, b) => { [slots[a], slots[b]] = [slots[b], slots[a]]; sel = b; };
  page.addEventListener('pointerdown', e => { if (step !== 2 || moving) return; const s = spot(e); if (s.i < 0 || !slots[s.i]) return; drag = { from: s.i, x0: e.clientX, y0: e.clientY, x: s.x, y: s.y, on: false }; try { page.setPointerCapture(e.pointerId); } catch {} });
  page.addEventListener('pointermove', e => { if (!drag || (!drag.on && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8)) return; const s = spot(e); Object.assign(drag, { on: true, x: s.x, y: s.y }); draw(); });
  page.addEventListener('pointerup', e => { if (!drag) return; const d = drag, s = spot(e); drag = null; if (d.on && s.i >= 0 && s.i !== d.from) swap(d.from, s.i); else sel = d.from; edit(); draw(); page.dataset.done = 1; });
  page.addEventListener('pointercancel', () => { drag = null; draw(); });
  page.addEventListener('click', e => { if (page.dataset.done) { delete page.dataset.done; return; } if (step !== 2) return; const s = spot(e); if (s.i < 0) return; if (moving) { moving = false; if (s.i !== sel) swap(sel, s.i); edit(); draw(); } else if (!slots[s.i]) say('هذا المكان خالٍ. ارجع إلى «اختر المنتجات» لتعبيه.'); });
  page.addEventListener('keydown', e => { const cols = grid(items).cols, n = { ArrowRight: -1, ArrowUp: -cols, ArrowLeft: 1, ArrowDown: cols }[e.key]; if (step !== 2 || !n) return; e.preventDefault(); for (let i = sel + n; i >= 0 && i < slots.length; i += n) if (slots[i]) { sel = i; edit(); draw(); break; } });
  $('wT1').addEventListener('click', () => shut(1)); for (const b of ['wT2', 'wNext']) $(b).addEventListener('click', () => items.length ? shut(2) : say('اختر منتجًا أولًا'));
  $('wForm').addEventListener('submit', e => e.preventDefault());

  /* الطباعة */
  function ready() {
    if (items.some(p => p.guest && !live(p))) { sync(); say('انحذفت بطاقة من قسمها. راجع الورقة قبل الطباعة.'); return false; }
    const own = items.filter(p => !p.guest), tip = own.filter(p => lack(p).length).map(p => `${p.ar || 'منتج بدون اسم'} ناقصه ${lack(p).join(' و')}`).concat(own.filter(wrong).map(p => `${p.ar} سعره قبل العرض أقل من الحالي`));
    if (tip.length) say('تنبيه فقط: ' + tip.slice(0, 2).join('، و') + (tip.length > 2 ? `، و${tip.length - 2} غيرها` : '') + '.');
    return true;
  }
  $('wPrint').addEventListener('click', async () => { if (!ready()) return; if (kit.inClaude) return say('هذه معاينة. الطباعة المباشرة تشتغل بعد رفع الصفحة على GitHub، واستخدم الآن زر PDF.'); await cardSheet.print(o, false); });
  $('wPdf').addEventListener('click', () => ready() && cardSheet.send(o, false, C.pdf).catch(e => { if (e?.name !== 'AbortError' && e?.code !== 'declined') say('ما انحفظ الملف، جرّب مرة ثانية'); }));

  /* الحفظ برقم الإدارة */
  const record = p => ({ ...(p.cat ? { cat: p.cat } : {}), code: clean(p.code), ar: clean(p.ar), en: clean(p.en), price: p.price, ...(shape(p).offer ? { was: p.was || '' } : {}), unit: clean(p.unit) || shape(p).unit, ...(p.rows ? { rows: p.rows.map(clean) } : {}), ...(eq(full(p.look), G(kind(p))) ? {} : { look: full(p.look) }) });
  const taken = (code, id) => clean(code) && goods().find(x => x.code === clean(code) && x.id !== id);
  $('wSave').addEventListener('click', () => { if (!ready()) return; $('wKey').value = $('wSaveBad').textContent = ''; $(whole ? 'wW2' : 'wW1').checked = true; $('wSaveBox').showModal(); });
  $('wSaveNo').addEventListener('click', () => $('wSaveBox').close());
  $('wSaveF').addEventListener('submit', async e => {
    e.preventDefault(); const list = ($('wW2').checked ? items : [item(slots[sel])]).filter(p => !p.guest), bad = m => $('wSaveBad').textContent = m; if (!list.length) return bad('هذه البطاقة من قسم ثاني، وتتعدل وتنحفظ من قسمها.');
    const codes = new Map(goods().map(x => [x.id, x.code])); list.forEach(p => codes.set(p.src || p, clean(p.code))); let warn = ''; const dup = list.find(p => clean(p.code) && clean(p.code) !== data.find(x => x.id === p.src)?.code && [...codes].some(([id, code]) => id !== (p.src || p) && code === clean(p.code))); if (dup) warn = `. تنبيه: كود ${dup.code} مستخدم في ${taken(dup.code, dup.src)?.ar || 'منتج ثاني'}`;
    if (!await kit.check($('wKey').value)) { bad('الرقم السري غير صحيح'); return $('wKey').select(); }
    for (const p of list) { const i = data.findIndex(x => x.id === p.src), id = i < 0 ? 'n' + Date.now() + '-' + p.id : p.src; i < 0 ? data.push({ id, ...record(p) }) : data[i] = { id, ...record(p) }; p.src = id; }
    $('wKey').value = ''; keep(); $('wSaveBox').close(); say((list.length > 1 ? 'انحفظت البطاقات' : 'انحفظت البطاقة') + (hub.on ? '' : ' على هذا الجهاز') + warn);
  });

  /* الإدارة */
  const pack = d => `{"items":[\n${d.map(x => JSON.stringify(x)).join(',\n')}\n]}\n`, parse = t => JSON.parse(t).items || [];
  const keep = () => { store(DRAFT, { file, data }); if (kit.admin || !hub.on) hub.queue(FILE); sync(); changed(); };
  /* السعر والكود في الورقة يتبعان الإدارة دائمًا */
  function sync() { for (const p of [...items]) { if (p.guest) { if (!live(p)) drop(p); continue; } const x = p.src && data.find(x => x.id === p.src); if (x) shape(p).offer || shape(p).plain && p.paid || Object.assign(p, { price: x.price, unit: x.unit }); else if (p.src) drop(p); } if (!items.length) step = 1; if (step === 2) edit(); pick(); draw(); }
  function changed() {
    const gen = data.some(x => x.id[0] === '@' && !eq(x, saved.find(s => s.id === x.id)));
    const add = goods().filter(x => !saved.some(s => s.id === x.id)).length, del = saved.filter(s => !data.some(x => x.id === s.id)).length, mod = goods().filter(x => { const s = saved.find(s => s.id === x.id); return s && !eq(s, x); }).length, any = add + del + mod + gen;
    $('wCount').textContent = any ? 'لم تصل للموظفين بعد. ' + [gen && 'التنسيق العام', add && `منتجات جديدة: ${add}`, mod && `معدلة: ${mod}`, del && `محذوفة: ${del}`].filter(Boolean).join('، ') : 'كل المنتجات محدّثة، لا يوجد تعديل جديد.'; $('wPublish').disabled = !any && !hub.on; $('wUndo').hidden = !any || hub.on;
  }
  function line(x, open) {
    const id = k => `wa-${k}-${x.id}`, inp = (k, text, ltr, number) => { const i = el('input', { id: id(k), value: x[k] }); if (ltr) i.dir = 'ltr'; if (number) i.inputMode = 'decimal'; return el('div', {}, el('label', { htmlFor: i.id, textContent: text }), i); };
    const del = btn('احذف المنتج', 'del', () => { if (!del.dataset.y) { del.dataset.y = 1; del.classList.add('sure'); del.textContent = 'أكّد الحذف'; return; } data = data.filter(y => y.id !== x.id); keep(); panel(); say('انحذف: ' + x.ar); });
    const f = el('form', { autocomplete: 'off' }, ...(shape(x).offer ? [el('div', { className: 'two' }, inp('price', 'السعر الحالي', 1, 1), inp('was', 'السعر قبل العرض', 1, 1)), inp('code', 'الكود، اختياري', 1, 1)] : shape(x).plain ? [inp('price', 'السعر', 1, 1)] : [el('div', { className: 'two' }, inp('code', shape(x).free ? 'الكود، اختياري' : 'رقم الكود', 1, 1), inp('price', 'السعر', 1, 1))]), inp('ar', 'الاسم بالعربي'), ...(noEn(x) ? [] : [inp('en', 'الاسم بالإنجليزي', 1)]), ...(shape(x).offer ? [] : [inp('unit', shape(x).unitName, !shape(x).plain)]), el('div', { className: 'two' }, btn('احفظ', 'go2', null, 'submit'), del),
      el('div', { className: 'fix' }, el('span', { textContent: x.look ? 'له تنسيق خاص' : 'على التنسيق العام' }), btn('التنسيق', '', () => { wTab(2); looks.open(data.find(y => y.id === x.id)); $('wAdm').scrollTop = 0; })));
    f.addEventListener('submit', e => {
      e.preventDefault(); const v = Object.fromEntries(['code', 'price', 'was', 'ar', 'en', 'unit'].map(k => [k, clean($(id(k))?.value || '')])); v.code = digits(v.code); v.price = digits(v.price); v.was = digits(v.was);
      const q = { ...x, ...v }, t = v.code !== x.code && taken(v.code, x.id), tip = [lack(q).length && `ناقص: ${lack(q).join('، ')}`, wrong(q) && 'السعر قبل العرض أقل من الحالي', t && `الكود مستخدم في ${t.ar}`].filter(Boolean).join('. ');
      const i = data.findIndex(y => y.id === x.id), now = { id: x.id, ...(x.cat ? { cat: x.cat } : {}), code: v.code, ar: v.ar, en: v.en, price: v.price, ...(shape(x).offer ? { was: v.was } : {}), unit: v.unit || shape(x).unit, ...(x.rows ? { rows: x.rows } : {}), ...(x.look ? { look: x.look } : {}) }; data[i] = now; for (const p of items) if (p.src === x.id) Object.assign(p, { code: now.code, ar: now.ar, en: now.en, ...(shape(x).offer ? { price: now.price, was: now.was } : {}) }); keep(); row.replaceWith(line(now, true)); say('انحفظ: ' + (now.ar || 'منتج بدون اسم') + (tip ? '. تنبيه: ' + tip : ''));
    });
    const row = el('details', { className: 'pr wpr', open: !!open }, el('summary', {}, el('span', { textContent: x.ar }, ), el('em', { textContent: x.price ? `${x.price} ريال` : 'بدون سعر' })), f); row.querySelector('span').append(el('small', { textContent: x.was ? 'قبل العرض ' + x.was + ' ريال' : shape(x).plain ? x.unit : x.code ? 'كود ' + x.code : '' })); row.dataset.id = x.id; return row;
  }
  function panel() { const a = kit.admin; $('wLogin').hidden = a; $('wPanel').hidden = !a; $('wLock').textContent = a ? 'مفتوحة' : 'الإدارة'; if (a) { $('wPrices').replaceChildren(...Object.entries(CATS).flatMap(([k, name]) => { const list = goods().filter(x => kind(x) === k); return list.length ? [el('h3', { textContent: name }), ...list.map(x => line(x))] : []; })); changed(); } }
  /* تنسيق الإدارة: عام لكل قسم، وخاص لمنتج واحد */
  const restyle = () => { for (const p of items) { const x = data.find(x => x.id === p.src); if (x) p.look = lookOf(x); } if (step === 2) edit(); draw(); };
  const looks = cardSheet.lookPanel({ box: $('wLay'), id: I('wl-'), groups: Object.fromEntries(Object.entries(C.cats).map(([k, v]) => [k, v.all])), plain: PLAIN, size: k => [C.cats[k].W, C.cats[k].H], parts: PARTS, list: k => goods().filter(x => kind(x) === k).sort((a, b) => !!a.look - !!b.look), kind, general: G, own: x => x.look ? full(x.look) : null, title: x => x.ar,
    paint: (c, k, x, m) => card(c, 0, 0, k, { ...x, look: m }),
    saveGeneral: (k, m) => { const i = data.findIndex(x => x.id === '@' + k), v = { id: '@' + k, look: m }; i < 0 ? data.unshift(v) : data[i] = v; data = data.map(x => x.look && x.id[0] !== '@' && kind(x) === k && eq(full(x.look), m) ? (({ look, ...y }) => y)(x) : x); keep(); restyle(); say('انطبق على ' + C.cats[k].all); },
    saveItem: (x, m) => { const i = data.findIndex(y => y.id === x.id), { look, ...y } = data[i]; data[i] = m ? { ...y, look: m } : y; keep(); restyle(); say(m ? 'انحفظ تنسيق ' + x.ar : x.ar + ' رجع للتنسيق العام'); return data[i]; },
    back: x => { panel(); wTab(1); const r = [...$('wPrices').querySelectorAll('.wpr')].find(r => r.dataset.id === x.id); if (r) { r.open = true; r.scrollIntoView({ block: 'center' }); } } });
  function wTab(n) { $('wPrices').hidden = n !== 1; $('wLay').hidden = n !== 2; $('wA1').setAttribute('aria-selected', n === 1); $('wA2').setAttribute('aria-selected', n === 2); }
  wTab(1); $('wA1').addEventListener('click', () => { panel(); wTab(1); }); $('wA2').addEventListener('click', () => { wTab(2); looks.open(); });
  $('wLock').addEventListener('click', () => { wTab(1); $('wPass').value = $('wWrong').textContent = ''; panel(); $('wAdm').showModal(); });
  $('wAdm').addEventListener('click', e => { if ('close' in e.target.dataset) $('wAdm').close(); });
  $('wLogin').addEventListener('submit', async e => { e.preventDefault(); if (!await kit.check($('wPass').value)) { $('wWrong').textContent = 'الرقم السري غير صحيح'; $('wPass').select(); return; } kit.admin = true; $('wPass').value = ''; panel(); });
  $('wOut').addEventListener('click', () => { hub.flush(); kit.admin = false; $('wAdm').close(); panel(); });
  $('wUndo').addEventListener('click', () => { data = structuredClone(saved); store(DRAFT, null); sync(); panel(); say('رجعت المنتجات كما كانت'); });
  $('wPublish').addEventListener('click', () => kit.give(FILE, new Blob([pack(data)], { type: 'application/json' })).catch(e => e?.code !== 'declined' && say('ما نزل الملف، جرّب مرة ثانية')));

  /* ملف جديد وصل: يأخذ الجديد، ويبقى ما حُفظ على هذا الجهاز ولم يتغير في الملف */
  const merge = (base, mine, next) => next.flatMap(n => { const b = base.find(x => x.id === n.id), m = mine.find(x => x.id === n.id); return b && eq(b, n) ? (m ? [m] : []) : [n]; }).concat(mine.filter(m => !next.some(n => n.id === m.id) && !base.some(b => b.id === m.id)));
  function reset() { items = []; slots = Array(cap()).fill(0); sel = -1; step = 1; tab = 'ar'; cat = MAIN; away = false; moving = whole = styling = false; $('wq').value = ''; pick(); draw(); }
  async function pull() {
    const t = await hub.read(FILE); if (t === file) return false; const old = file; file = t; saved = parse(t); data = structuredClone(saved); const d = read(DRAFT, null);
    /* مسودة من قبل التنسيق العام: ما يطابقه يصير عامًا، فلا تضيع تعديلات الجهاز */
    const tidy = l => l.map(({ look, ...x }) => look && x.id[0] !== '@' && !eq(full(look), G(kind(x))) || x.id[0] === '@' ? { ...x, look: full(look) } : x);
    if (d) { try { data = d.file === t ? d.data : merge(tidy(parse(d.file)), tidy(d.data), structuredClone(saved)); } catch {} store(DRAFT, eq(data, saved) ? null : { file: t, data }); } if (old) sync(); return !!old;
  }
  addEventListener('section', e => { if (e.detail === C.name) reset(); }); addEventListener('decks', () => { if (step === 1) { pick(); draw(); } });
  const twin = x => shape(x).offer ? 'عرض ' + x.ar : shape(x).plain ? `${x.ar}، ${x.unit}` : goods().filter(y => y.ar === x.ar).length > 1 && x.code ? `${x.ar}، كود ${x.code}` : x.ar;
  cardSheet.decks[C.name] = { groups: () => Object.entries(CATS).filter(([key]) => C.cats[key].share !== false).map(([key, name]) => ({ key, name, list: goods().filter(x => kind(x) === key).map(x => ({ id: x.id, title: twin(x), price: x.price, find: `${x.ar} ${x.en} ${x.code} ${shape(x).plain ? x.unit : ''}` })) })),
    get: id => { const x = goods().find(x => x.id === id); return x ? { title: shape(x).offer ? 'عرض ' + x.ar : shape(x).plain ? [x.ar, x.unit].filter(Boolean).join('، ') : x.ar, price: x.price, from: CATS[kind(x)], W: shape(x).W, H: shape(x).H } : null; },
    paint: (c, k, id) => { const x = goods().find(x => x.id === id); if (x) card(c, 0, 0, k, { ...x, look: lookOf(x) }); },
    /* السعر المقفل يتبع قسمه دائمًا، والمفتوح (العروض وأسعار المحل) ياخذ ما كتبه الموظف */
    raw: (c, k, m) => card(c, 0, 0, k, shape(m).offer || shape(m).plain ? m : { ...m, price: goods().find(x => x.id === m.src)?.price ?? m.price }), copy: id => structuredClone(from(goods().find(x => x.id === id))), all: key => goods().filter(x => kind(x) === key).map(x => structuredClone(from(x))),
    base: m => ({ ...G(kind(m)) }), slides: PARTS, wrong, fixed: m => shape(m).offer || shape(m).plain ? '' : goods().find(x => x.id === m.src)?.price, lacks: m => !(num(m.price) > 0) || wrong(m) || !noEn(m) && !m.en.trim() || !shape(m).free && !shape(m).plain && !m.code,
    fields: m => shape(m).offer ? [['ar', 'اسم المنتج'], ['price', 'السعر الحالي', { ltr: 1, num: 1 }], ['was', 'السعر قبل العرض', { ltr: 1, num: 1 }], ['code', 'رقم الكود، اختياري', { ltr: 1, num: 1 }]] : shape(m).plain ? [['ar', 'اسم المنتج'], ['unit', 'وزن المنتج'], ['price', 'السعر', { ltr: 1, num: 1 }]] : [['ar', 'اسم المنتج بالعربي'], ...(m.rows ? m.rows.map((_, n) => ['rows.' + n, `السطر ${n + 1}، وما بعد الفاصلة ملوّن`]) : [['en', 'اسم المنتج بالإنجليزي', { ltr: 1 }]]), ['code', shape(m).free ? 'رقم الكود، اختياري' : 'رقم الكود', { ltr: 1, num: 1 }]],
    auto: (m, k, done) => { if (k === 'ar' && !m.own && !noEn(m)) { const r = ({ cocoa, box: packed }[shape(m).words] || english)(m.ar); m.en = r.en; m.miss = r.miss; done(); } if (k === 'en') { m.own = !!m.en.trim(); m.miss = []; } } };
  addEventListener('visibilitychange', () => { if (!document.hidden && !document.querySelector('dialog[open]')) pull().then(n => { if (n && !kit.$(C.name).hidden) say('تحدّثت المنتجات والأسعار'); }).catch(() => {}); });
  let sent = null; self[C.name] = { pdf: () => cardSheet.pdf(o, false), english, back };
  logo.src = 'assets/logo-dark.png';
  Promise.all([pull(), logo.decode(), ...[700, 900].map(w => document.fonts.load(`${w} 20px ${FONT}`, 'خA1'))]).catch(() => say('ما قدرنا نقرأ منتجات أحد الأقسام. حدّث الصفحة.')).then(() => {
    reset(); dispatchEvent(new Event('decks')); const x0 = goods()[0]; if (x0) card($('wMini').getContext('2d'), 0, 0, $('wMini').width / shape(x0).W, { ...x0, look: lookOf(x0) });
    if (file) hub.register(FILE, { dirty: () => !eq(data, saved), build: old => { sent = structuredClone(data); return eq(parse(old), data) ? old : pack(merge(saved, data, parse(old))); }, done: t => { const next = parse(t), now = merge(sent, data, structuredClone(next)); file = t; saved = next; if (!eq(now, data)) { data = now; sync(); } const left = !eq(data, saved); store(DRAFT, left ? { file, data } : null); changed(); if (left) hub.queue(FILE); } });
  });
};

/* الأشكال: من ملفات الوورد. left وright حدود الكتابة عند كل ارتفاع حتى لا تدخل في الزاويتين */
{
  const PRODUCT = { unit: '1KG', unitName: 'الوزن', px: 47.5, wide: 22.5, air: 1.4 };
  const WRAP = { ...PRODUCT, W: 100, H: 50, cream: new Path2D('M0 0H100V39.95L79.6 14.9Q72.9 6.64 64.5 6.64H0Z'), gold: new Path2D('M0 25.7Q2.6 27.4 4.4 29.7L18.2 46.7Q20 48.9 21.8 50H0Z'), logo: [78.9, 3.4, 19.4],
    right: y => Math.max(66, 79.6 + (y - 14.9) * .8144) - 1.5, left: y => (y < 25.7 ? 0 : y < 29.7 ? (y - 25.7) * 1.1 : 4.4 + (y - 29.7) * .812) + 3,
    code: [3, 12, 9.5], ar: 21, en: 31, arPt: 16, enPt: 9.4, arRoom: 65, enRoom: 76, mid: 46.7, top: 7.6, py: 43.6, pt: 13 };
  const LOOSE = { ...PRODUCT, W: 90, H: 60, cream: new Path2D('M0 0H90V47.1L71 15.6Q66.2 7.75 58.5 7.75H0Z'), gold: new Path2D('M0 30.8Q1.6 31.9 2.6 33.6L16.6 57Q17.9 59 19.2 60H0Z'), logo: [69.6, 2.6, 18.6],
    right: y => Math.max(61, 71 + (y - 15.6) * .603) - 1.5, left: y => (y < 30.8 ? 0 : y < 33.6 ? (y - 30.8) * .93 : 2.6 + (y - 33.6) * .598) + 3,
    code: [3.5, 15.5, 9.5], ar: 27, en: 37, arPt: 16, enPt: 9.4, arRoom: 66, enRoom: 68, mid: 43.5, top: 9, px: 46, wide: 20.5, py: 49.6, pt: 13.5 };
  const BOX = { ...PRODUCT, W: 70, H: 35, cream: new Path2D('M0 0H70V27.7L54.9 9.2Q51.2 4.7 45 4.7H0Z'), gold: new Path2D('M0 17.9Q1.4 18.6 2.5 20L13.1 33.1Q14.2 34.5 15.2 35H0Z'), logo: [55.4, 2.5, 13.4],
    right: y => Math.max(51.5, 54.9 + (y - 9.2) * .816) - .8, left: y => (y < 17.9 ? 0 : y < 20 ? (y - 17.9) * 1.2 : 2.5 + (y - 20) * .81) + 2,
    code: [2, 8.6, 7], ar: 13.2, en: 20.4, arPt: 12.5, enPt: 8, arRoom: 46, enRoom: 48, mid: 31.4, top: 5.4, px: 33.2, wide: 19.8, py: 30.7, pt: 12, air: 1, flip: true, free: true, unit: '1 PCS', unitName: 'الكمية' };
  productCards({ name: 'wrapped', p: 'w', pdf: 'تمور مغلفة.pdf', cats: { dates: { ...WRAP, name: 'التمور المغلفة', all: 'كل المغلفة' }, choc: { ...WRAP, name: 'الشوكولاتة', all: 'كل الشوكولاتة', words: 'cocoa' } } });
  productCards({ name: 'loose', p: 'q', pdf: 'تمور فله وعبوات العلا.pdf', cats: { fallah: { ...LOOSE, name: 'تمور فله', all: 'كل الفله' }, box: { ...BOX, name: 'عبوات العلا', all: 'كل العبوات', words: 'box' } } });
  /* المعاميل: نفس البطاقة، وتحتها فراغ أبيض ينتهي بخط بني */
  const MAAM = { ...WRAP, H: 72.1, band: 71.1 };
  productCards({ name: 'sweets', p: 'k', pdf: 'معاميل وتمريات.pdf', cats: { maam: { ...MAAM, name: 'المعاميل', all: 'كل المعاميل' }, tamr: { ...WRAP, name: 'التمريات', all: 'كل التمريات' } } });
  /* أسعار منتجات المحل: الاسم ثم الوزن ثم السعر، ثلاث بطاقات في الصف */
  const SHOP = { ...PRODUCT, plain: true, free: true, W: 60, H: 40, cream: new Path2D('M0 0H60V32.1L46.6 9.8Q43.9 5.3 39 5.3H0Z'), gold: new Path2D('M0 20.8Q1 21.5 1.7 22.9L11 38.2Q11.8 39.5 12.7 40H0Z'), logo: [45, 1.5, 13.7],
    right: y => Math.max(43.8, 46.6 + (y - 9.8) * .601) - .8, left: y => (y < 20.8 ? 0 : y < 22.9 ? (y - 20.8) * .8 : 1.7 + (y - 22.9) * .608) + 2,
    code: [2, 9, 7], ar: 12.2, en: 20.3, arPt: 12, enPt: 11, arRoom: 41, enRoom: 40, mid: 24.5, top: 6, px: 25, wide: 0, py: 30.6, pt: 20, air: .6, unit: '', unitName: 'وزن المنتج' };
  productCards({ name: 'shop', p: 'v', pdf: 'أسعار منتجات المحل.pdf', cats: { shop: { ...SHOP, name: 'منتجات المحل', all: 'كل منتجات المحل' } } });
  /* العروض: الصغير 10×5 سم، وعرض المكنوز 13.6×6.8 سم بنفس الرسم مكبّرًا. الموظف يكتب الاسم والسعرين */
  /* lay: أماكن العناصر. now وold = [يمين الرقم، السطر، حجمه، نسبة «ريال»، أقصى عرض]، name = [الوسط، السطر، الحجم، العرض، ارتفاع السطر]، badge = [المركز، نصف القطر] */
  const flat = (now, rNow, old, pt) => ({ gap: 1, badge: [87, 26, 11.3], now: [68, 33.3, now, rNow, 33.5], old: [31.5, 32.8, old, .42, 22.5], name: [54, 42.4, pt, 70, 6.2] });
  const DEAL = { ...WRAP, offer: true, free: true, k: 1, tag: '#ee0000', lay: flat(50, .29, 29, 13), unit: '-', hit: (x, y) => y < .26 ? 'code' : y > .72 ? 'ar' : x < .37 ? 'en' : x > .75 ? 'bd' : 'pr' };
  const BIG = { ...DEAL, W: 136, H: 68, k: 1.36, lay: flat(59, .21, 22, 11.5), share: false };
  const WIDE = { ...DEAL, W: 200, H: 100, k: 2, tag: '#ee0000', lay: flat(60, .21, 27, 11.5), share: false };
  /* لوحة A5 الطولية، بالملم. وحدة في وسط الورقة */
  const A5 = { ...DEAL, W: 147.3, H: 208.3, tag: '#ee0000', share: false, logo: [98, 10.7, 37.4], code: [7, 40, 17],
    cream: new Path2D('M0 0H147.3V100.8C138 100.5 131 97 125.6 90.2L85 40.5C79 33 72 29.6 64 29.6H0Z'), gold: new Path2D('M0 148.6C3.8 150 7 152.3 9.6 155.7L45.8 200.5C49 204.4 52.5 207 56.4 208.3H0Z'),
    right: y => (y > 99 ? 147.3 : Math.max(85, 85 + (y - 40.5) * .817)) - 5, left: y => (y < 148.6 ? 0 : y < 155.7 ? (y - 148.6) * 1.35 : 9.6 + (y - 155.7) * .808) + 5,
    lay: { gap: 2, wrap: true, badge: [73.4, 40.6, 19.2], now: [109, 131.3, 130, .28, 97], old: [101, 160.5, 70, .34, 74], name: [82, 183, 23, 92, 11.5] }, hit: (x, y) => y < .3 ? (x < .3 ? 'code' : 'bd') : y < .65 ? 'pr' : y < .79 ? 'en' : 'ar' };
  productCards({ name: 'offers', p: 'x', pdf: 'العروض.pdf', more: { bx: 0, by: 0, bs: 1 }, cats: { small: { ...DEAL, name: 'عروض صغيرة', all: 'كل العروض الصغيرة' }, big: { ...BIG, name: 'عروض المكنوز', all: 'كل عروض المكنوز' }, wide: { ...WIDE, name: 'لوحة 20×10 سم', all: 'كل لوحات 20×10' }, a5: { ...A5, name: 'لوحة A5', all: 'كل لوحات A5' } } });
}
