/* ترجمة الحشوات من العربي للإنجليزي: قاموس تمور ومكسرات وشوكولاتة، يعمل بدون إنترنت.
   لإضافة كلمة: العربي (بدون ال) = الإنجليزي المفرد|الجمع */
self.stuffedTranslate = (() => {
  const norm = s => s.replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/لاتيه$/, 'لاتيه').trim();
  const table = t => Object.fromEntries(t.trim().split(/\s*[\n؛]\s*/).map(x => { const [a, e] = x.split('='); return [norm(a), e.trim()]; }));
  const N = table(`لوز=almond|almonds؛لوز صنوبري=pine nut|pine nuts؛فستق صنوبري=pine nut|pine nuts؛صنوبر=pine nut|pine nuts؛فستق=pistachio|pistachios؛فستق حلبي=pistachio|pistachios؛بستاشيو=pistachio|pistachios؛بيستاشيو=pistachio|pistachios؛كاجو=cashew|cashews؛بندق=hazelnut|hazelnuts؛جوز=walnut|walnuts؛عين الجمل=walnut|walnuts؛عين جمل=walnut|walnuts؛بيكان=pecan|pecans؛مكاديميا=macadamia؛مكسرات=nut|nuts؛فول سوداني=peanut|peanuts؛فول السوداني=peanut|peanuts؛سوداني=peanut|peanuts
جوز الهند=coconut؛جوز هند=coconut؛سمسم=sesame؛طحينه=tahini؛بذور القرع=pumpkin seed|pumpkin seeds؛بذور قرع=pumpkin seed|pumpkin seeds؛بذور=seed|seeds؛قرع=pumpkin؛شيا=chia؛كينوا=quinoa؛حب=seed|seeds؛دوار الشمس=sunflower
شوكولاته=chocolate؛شوكولاتة=chocolate؛شكولاته=chocolate؛شوكلاته=chocolate؛شوكلت=chocolate؛شوكلته=chocolate؛شوكولا=chocolate؛شوكو=choco؛دارك شوكلت=dark chocolate؛ميلك شوكلت=milk chocolate؛وايت شوكلت=white chocolate؛دارك شوكولاته=dark chocolate؛وايت شوكولاته=white chocolate؛ميلك شوكولاته=milk chocolate؛روبي شوكلت=ruby chocolate؛كاكاو=cocoa؛نوتيلا=Nutella؛كيندر=Kinder؛روشيه=Rocher؛فيريرو=Ferrero؛سنكرس=Snickers؛سنيكرز=Snickers؛اوريو=Oreo؛لوتس=Lotus؛رافيلو=Raffaello؛كيت كات=KitKat؛كتكات=KitKat؛باونتي=Bounty؛تويكس=Twix؛جالكسي=Galaxy؛هيرشي=Hershey
بسكويت=biscuit؛بسكوت=biscuit؛بسكوته=biscuit؛كوكيز=cookie|cookies؛ويفر=wafer؛بريتزل=pretzel|pretzels؛كورن فليكس=cornflakes؛رايس كرسبي=Rice Krispy؛كرانش=crunch؛كرنش=crunch؛فيوتين=feuilletine؛فيليتين=feuilletine؛برالين=praline؛نوغا=nougat؛نوجا=nougat؛سبيكولوز=speculoos؛شعيريه=vermicelli؛كنافه=kunafa؛بقلاوه=baklava؛معمول=maamoul؛شوفان=oat|oats؛جرانولا=granola؛قرانولا=granola؛براونيز=brownie|brownies؛كيك=cake؛تشيز كيك=cheesecake؛تيراميسو=tiramisu؛رد فيلفت=red velvet؛مارشميلو=marshmallow؛غزل البنات=cotton candy؛حلاوه طحينيه=halva؛حلاوه=halva
كراميل=caramel؛توفي=toffee؛دبس=date molasses؛دبس التمر=date molasses؛عسل=honey؛سكر=sugar؛ملح=salt؛ملح البحر=sea salt؛ملح بحري=sea salt؛حليب=milk؛قشطه=cream؛جبن=cheese؛جبنه=cheese؛جبن كريمي=cream cheese؛ماسكربوني=mascarpone؛زبده=butter
قهوه=coffee؛قهوه سعوديه=Saudi coffee؛قهوه عربيه=Arabic coffee؛قهوه تركيه=Turkish coffee؛كابتشينو=cappuccino؛كابوتشينو=cappuccino؛لاتيه=latte؛اسبريسو=espresso؛اسبرسو=espresso؛موكا=mocha؛ماتشا=matcha؛شاي=tea؛زعفران=saffron؛هيل=cardamom؛قرفه=cinnamon؛زنجبيل=ginger؛ورد=rose؛ماء الورد=rose water؛فانيليا=vanilla؛فانيلا=vanilla؛نعناع=mint؛لافندر=lavender؛يانسون=anise؛قرنفل=clove|cloves
توت=berry|berries؛توت بري=cranberry؛توت ازرق=blueberry؛بلوبيري=blueberry؛كرانبيري=cranberry؛فراوله=strawberry؛توت العليق=raspberry؛راسبيري=raspberry؛كرز=cherry؛مانجو=mango؛مانجا=mango؛موز=banana؛برتقال=orange؛قشر البرتقال=orange peel؛ليمون=lemon؛باشن فروت=passion fruit؛اناناس=pineapple؛رمان=pomegranate؛مشمش=apricot؛تين=fig|figs؛زبيب=raisin|raisins؛تفاح=apple؛خوخ=peach؛فواكه=fruit؛فواكه مجففه=dried fruit؛تمر=date|dates؛تمور=date|dates؛سكري=Sukkari؛مجدول=Medjool؛عجوه=Ajwa؛صقعي=Sagai؛صفاوي=Safawi؛خضري=Khodari؛خلاص=Khalas؛كروكان=croquant؛ماكرون=macaron|macarons؛روكيت=rocket؛المن والسلوي=manna and salwa؛من والسلوي=manna and salwa؛ترفل=truffle؛تروفل=truffle`);
  const H = table(`كريمه=cream؛كريم=cream؛حشوه=filling؛محشي=filling؛زبده=butter؛صوص=sauce؛صلصه=sauce؛نكهه=flavor؛بنكهه=flavor؛عجينه=paste؛معجون=paste؛قطع=pieces؛رقائق=flakes؛شرائح=slices؛حبيبات=granules؛فتات=crumbs؛مسحوق=powder؛بودره=powder؛كرات=balls؛مكعبات=cubes؛طبقه=layer؛طبقات=layers؛خليط=mix؛ميكس=mix؛نودل=noodle؛بار=bar؛تارت=tart؛ديلايت=delight؛زيت=oil؛بشر=zest؛مربي=jam؛موس=mousse؛جناش=ganache؛غاناش=ganache`);
  const A = table(`مكرمل=caramelized؛مكرمله=caramelized؛محمص=roasted؛محمصه=roasted؛مجروش=ground؛مجروشه=ground؛مطحون=ground؛مملح=salted؛مملحه=salted؛مدخن=smoked؛مقرمش=crunchy؛مقرمشه=crunchy؛مجفف=dried؛مجففه=dried؛محلي=sweetened؛مغلف=coated؛مغطي=coated؛مغطاه=coated؛احمر=red؛حمراء=red؛اسود=dark؛سوداء=dark؛داكنه=dark؛داكن=dark؛ابيض=white؛بيضاء=white؛اخضر=green؛دارك=dark؛وايت=white؛ميلك=milk؛بلاك=black؛ماربل=marble؛فاخر=premium؛فاخره=premium؛بريميوم=premium؛سعودي=Saudi؛سعوديه=Saudi؛عربي=Arabic؛عربيه=Arabic؛تركي=Turkish؛بلجيكي=Belgian؛بلجيكيه=Belgian؛ايراني=Iranian؛امريكي=American؛طازج=fresh؛ساده=plain؛خام=raw؛ني=raw؛نيء=raw؛حار=spicy؛بري=wild؛كامل=whole؛كامله=whole؛سايح=melted؛ذائب=melted؛كثيفه=rich؛خفيفه=light؛ميني=mini؛مشكل=mixed؛مشكله=mixed؛منوعه=assorted؛متنوعه=assorted`);
  const P = { مع: 'with', و: 'and', علي: 'on', '&': '&', '+': '&', بدون: 'without', من: 'of', او: 'or' };
  const all = w => N[w] ? ['n', N[w]] : H[w] ? ['h', H[w]] : A[w] ? ['a', A[w]] : null;
  const look = w => { const d = /^ال/.test(w) && w.length > 4; return all(w) ? [...all(w), false] : d && all(w.slice(2)) ? [...all(w.slice(2)), true] : null; };
  return text => {
    const ws = norm(text).replace(/[،,]/g, ' & ').split(/\s+/).filter(Boolean), miss = [], parts = [[]];
    const at = (w, i) => {                                        // أطول تطابق: ثلاث كلمات ثم اثنتان ثم واحدة
      for (let n = 3; n; n--) { if (i + n > ws.length) continue; const t = [w, ...ws.slice(i + 1, i + n)], f = look(t.join(' ')) || (n > 1 && look(t.map(x => x.replace(/^ال(?=..)/, '')).join(' '))); if (f) return [f, n, /^ال/.test(w)]; }
    };
    for (let i = 0; i < ws.length;) {
      const w = ws[i]; let link = P[w];
      if (link) { parts.push([link]); i++; continue; }
      let hit = at(w, i);
      if (!hit) for (const [re, to, l] of [[/^وبال/, 'ال', 'and'], [/^وب/, '', 'and'], [/^وال/, 'ال', 'and'], [/^و/, '', 'and'], [/^بال/, 'ال', 'with'], [/^ب/, '', 'with'], [/^لل/, 'ال', 'for']]) if (re.test(w) && (hit = at(w.replace(re, to), i))) { link = l; break; }
      if (link) parts.push([link]);
      if (!hit) { miss.push(text.trim().split(/\s+/)[i] || w); i++; continue; }
      const [[kind, en], n, def] = hit; parts.at(-1).push([kind, en, def]); i += n;
    }
    const out = [];
    parts.forEach((p, k) => {
      const link = typeof p[0] === 'string' ? p.shift() : ''; if (!p.length) return;
      const nouns = []; let last = 0, head = false;                // المضاف إليه يسبق المضاف في الإنجليزي
      for (const [kind, en, def] of p) {
        if (kind === 'a') { nouns.splice(nouns.length ? last : 0, 0, en); if (nouns.length > 1) last++; continue; }
        const before = nouns.length && (head || def); last = before ? 0 : nouns.length; nouns.splice(last, 0, en); head = kind === 'h' || (head && before);
      }
      const phrase = nouns.map((x, i) => x.split('|')[i === nouns.length - 1 ? 1 : 0] || x.split('|')[0]).join(' ');
      const seen = out.some(x => x.startsWith('with ')); out.push((link === 'with' && seen ? 'and' : link) + (link ? ' ' : '') + phrase);
    });
    if (/ filling$/.test(out[0]) && /^and /.test(out[1] || '')) { out[0] = out[0].replace(/ filling$/, ''); let i = 1; while (/^and /.test(out[i + 1] || '')) i++; out[i] += ' filling'; }
    const en = out.join(' ').replace(/^and /, '').trim();
    return { en: en && en[0].toUpperCase() + en.slice(1), miss };
  };
})();
