/* الربط مع GitHub: كل حفظ من الإدارة يعدّل products.json أو stuffed.json في المستودع تلقائيًا.
   مفتاح الربط يبقى في متصفح جهاز الإدارة فقط، ولا يُكتب في ملفات الموقع أبدًا */
self.hub = (() => {
  const KEY = 'hub.link', API = 'https://api.github.com/repos/', inClaude = !!self.claude, jobs = {}, waiting = new Set();
  let link = null, timer = 0, chain = Promise.resolve(), state = '', tell = () => {};
  try { link = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const set = (text, kind = '') => { state = text; tell(text, kind); };
  const enc = t => { const b = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const dec = t => new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const why = s => s === 401 ? 'مفتاح الربط غير صحيح أو انتهت مدته. اربط من جديد.' : s === 403 ? 'المفتاح ما عنده صلاحية التعديل. لازم تكون Contents على Read and write.' : s === 404 ? 'ما لقينا المشروع أو الملف. تأكد من الاسم، وأن المفتاح مسموح له على هذا المشروع.' : s ? `GitHub رد بخطأ ${s}` : 'ما فيه اتصال بالإنترنت';
  async function call(l, path, body) {
    let r; try { r = await fetch(API + l.repo + path, { method: body ? 'PUT' : 'GET', cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + l.token }, body: body && JSON.stringify(body) }); } catch { throw Object.assign(Error(why(0)), { status: 0 }); }
    if (!r.ok) throw Object.assign(Error(why(r.status)), { status: r.status }); return r.json();
  }
  const file = (l, name) => call(l, `/contents/${l.dir}${name}?ref=${encodeURIComponent(l.branch)}`);
  /* اسم المشروع من رابط الصفحة: name.github.io/repo */
  const guess = () => { const h = location.hostname, u = h.match(/^([\w-]+)\.github\.io$/)?.[1], p = location.pathname.split('/')[1]; return u ? `${u}/${p && !/\.html?$/.test(p) ? p : h}` : ''; };
  async function connect(repo, token) {
    repo = repo.trim().replace(/^https?:\/\/github\.com\//, '').replace(/(\.git)?\/?$/, ''); token = token.trim();
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw Error('اكتب المشروع بهذا الشكل: الحساب/المشروع'); if (!token) throw Error('الصق مفتاح الربط');
    const l = { repo, token, dir: '', branch: (await call({ repo, token }, '')).default_branch };
    try { await file(l, 'products.json'); } catch (e) { if (e.status !== 404) throw e; l.dir = 'docs/'; try { await file(l, 'products.json'); } catch (x) { throw x.status === 404 ? Error('ما لقينا products.json في المشروع. ارفع ملفات الموقع أولًا.') : x; } }
    link = l; try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {} set('مربوط. كل حفظ من الإدارة يوصل للموظفين تلقائيًا.', 'ok'); check();
  }
  const off = () => { link = null; waiting.clear(); clearTimeout(timer); try { localStorage.removeItem(KEY); } catch {} set(''); };
  const on = () => !!link && !inClaude;
  async function push(name) {
    const job = jobs[name]; if (!on() || !job?.dirty()) return;
    set('جاري الإرسال إلى GitHub…');
    for (let i = 0; ; i++) {
      try {
        const now = await file(link, name), old = dec(now.content), text = job.build(old);
        if (text !== old) await call(link, `/contents/${link.dir}${name}`, { message: 'تحديث من صفحة الإدارة: ' + name, content: enc(text), sha: now.sha, branch: link.branch });
        job.done(text); set(`انحفظ في GitHub الساعة ${new Date().toLocaleTimeString('ar', { hour: 'numeric', minute: '2-digit' })}. يظهر عند الموظفين خلال دقيقة أو دقيقتين.`, 'sent'); return;
      } catch (e) {
        if (e.status === 409 && i < 3) { await new Promise(r => setTimeout(r, 600 * (i + 1))); continue; }   // جهاز ثانٍ حفظ في نفس اللحظة
        waiting.add(name); set('ما وصل التعديل، وهو محفوظ على جهازك. ' + (e.status === undefined ? 'حاول مرة ثانية.' : e.message), 'bad'); return;
      }
    }
  }
  const flush = () => { clearTimeout(timer); const names = [...waiting]; waiting.clear(); for (const n of names) chain = chain.then(() => push(n)); return chain; };
  const queue = name => { if (!on()) return; waiting.add(name); set('فيه تعديل جديد، بيتم إرساله…'); clearTimeout(timer); timer = setTimeout(flush, 4000); };
  const check = () => { for (const n in jobs) if (on() && jobs[n].dirty()) queue(n); };
  addEventListener('online', check);
  return {
    connect, off, guess, flush, queue, check, inClaude, get on() { return on(); }, get repo() { return link?.repo || ''; }, get state() { return state || (on() ? 'مربوط. كل حفظ من الإدارة يوصل للموظفين تلقائيًا.' : ''); }, set tell(f) { tell = f; },
    register: (name, job) => { jobs[name] = job; if (on() && job.dirty()) queue(name); },
    /* جهاز الإدارة يقرأ من GitHub مباشرة، لأن الموقع يتأخر دقيقة بعد كل حفظ */
    read: async name => { if (on()) try { return dec((await file(link, name)).content); } catch {} const r = await fetch(name, { cache: 'no-cache' }); if (!r.ok) throw Error(name); return r.text(); }
  };
})();
