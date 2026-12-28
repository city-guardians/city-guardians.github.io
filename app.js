(function () {
'use strict';
var AR = '٠١٢٣٤٥٦٧٨٩';
var ar = function (n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); };
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var reduced = function () { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

/* ---------- storage (always try/catch, memory fallback) ---------- */
var mem = {};
var store = {
  get: function (k, d) { try { var v = window.localStorage.getItem('kh.' + k); if (v != null) return JSON.parse(v); } catch (e) {} return (k in mem) ? mem[k] : d; },
  set: function (k, v) { mem[k] = v; try { window.localStorage.setItem('kh.' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- comic sound words ---------- */
var WORDSND = { "استسلموا!": "whoosh", "بلوب!": "pop", "بلوووب!": "pop", "بوم!": "boom", "بووووم!": "boom", "بوووووم!": "boom", "تشاااك!": "crash", "تيك تاك! تيك تاك!": "tick", "تيك توك!": "tick", "درررااا!": "crash", "دووووينج!": "boing", "زززز!": "whoosh", "ززززز!": "whoosh", "زززززز...": "whoosh", "زوووم!": "whoosh", "زووووش!": "whoosh", "سبالااش!": "splash", "سبلاش!": "splash", "سسسسبلاش!": "splash", "فلااااش!": "splash", "فوووش!": "whoosh", "فووووش!": "whoosh", "فوووووو!": "whoosh", "كراااك!": "crash", "كرااك!": "crash", "كراش!": "crash", "كرررك!": "crash", "ماااتشووو!": "whoosh", "هاااتشووو!": "whoosh", "وووووووش!": "whoosh", "يابودج!": "pop" };
function wordSound(w) {
  w = String(w || '');
  if (WORDSND[w]) return WORDSND[w];
  var n = w.replace(/(.)\1+/g, '$1');
  if (n.indexOf('بوم') >= 0) return 'boom';
  if (n.indexOf('كرا') >= 0 || n.indexOf('كرش') >= 0 || n.indexOf('تشا') >= 0 || n.indexOf('درا') >= 0) return 'crash';
  if (n.indexOf('سبل') >= 0 || n.indexOf('سبال') >= 0 || n.indexOf('فلا') >= 0) return 'splash';
  if (n.indexOf('بلو') >= 0 || n.indexOf('بلب') >= 0) return 'pop';
  if (n.indexOf('زوم') >= 0 || n.indexOf('وش') >= 0 || n.indexOf('زو') >= 0 || n.indexOf('زز') >= 0) return 'whoosh';
  if (n.indexOf('تيك') >= 0 || n.indexOf('تك') >= 0) return 'tick';
  if (n.indexOf('دوج') >= 0 || n.indexOf('وينج') >= 0) return 'boing';
  return 'whoosh';
}

/* ---------- tiny Web Audio sounds (no files) ---------- */
var AC = null;
function acGet() {
  if (AC) return AC;
  var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  try { AC = new C(); } catch (e) { AC = null; }
  return AC;
}
function sfx(kind) {
  var ac = acGet(); if (!ac) return;
  try { if (ac.state === 'suspended' && ac.resume) ac.resume(); } catch (e) {}
  var t = ac.currentTime, g, o;
  try {
    if (kind === 'page') {
      var dur = 0.2, buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) { d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.4); }
      var src = ac.createBufferSource(); src.buffer = buf;
      var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.8;
      g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start(t); src.stop(t + dur + 0.03);
      return;
    }
    if (kind === 'noise' || kind === 'boom' || kind === 'splash' || kind === 'whoosh' || kind === 'crash') {
      var d2 = kind === 'splash' ? 0.34 : (kind === 'boom' || kind === 'crash' ? 0.42 : 0.26);
      var n = Math.ceil(ac.sampleRate * d2), b2 = ac.createBuffer(1, n, ac.sampleRate), ch = b2.getChannelData(0);
      for (var j = 0; j < n; j++) { var x = j / n; ch[j] = (Math.random() * 2 - 1) * Math.pow(1 - x, kind === 'whoosh' ? 1.2 : 2.6); }
      var src2 = ac.createBufferSource(); src2.buffer = b2;
      var f2 = ac.createBiquadFilter();
      if (kind === 'splash') { f2.type = 'lowpass'; f2.frequency.setValueAtTime(2600, t); f2.frequency.exponentialRampToValueAtTime(600, t + d2); }
      else if (kind === 'whoosh') { f2.type = 'bandpass'; f2.Q.value = 1.1; f2.frequency.setValueAtTime(500, t); f2.frequency.exponentialRampToValueAtTime(3200, t + d2); }
      else { f2.type = 'lowpass'; f2.frequency.setValueAtTime(kind === 'boom' ? 420 : 900, t); f2.frequency.exponentialRampToValueAtTime(120, t + d2); }
      var g2 = ac.createGain();
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(kind === 'boom' || kind === 'crash' ? 0.09 : 0.06, t + 0.012); g2.gain.exponentialRampToValueAtTime(0.0001, t + d2);
      src2.connect(f2); f2.connect(g2); g2.connect(ac.destination); src2.start(t); src2.stop(t + d2 + 0.02);
      if (kind === 'boom' || kind === 'crash') {
        var ob = ac.createOscillator(), gb = ac.createGain(); ob.type = 'sine';
        ob.frequency.setValueAtTime(140, t); ob.frequency.exponentialRampToValueAtTime(46, t + 0.3);
        gb.gain.setValueAtTime(0.0001, t); gb.gain.exponentialRampToValueAtTime(0.085, t + 0.02); gb.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
        ob.connect(gb); gb.connect(ac.destination); ob.start(t); ob.stop(t + 0.36);
      }
      return;
    }
    if (kind === 'pop') {
      o = ac.createOscillator(); g = ac.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(340, t); o.frequency.exponentialRampToValueAtTime(950, t + 0.09);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.14); return;
    }
    if (kind === 'boing') {
      o = ac.createOscillator(); g = ac.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(680, t + 0.1); o.frequency.exponentialRampToValueAtTime(300, t + 0.24);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.3); return;
    }
    if (kind === 'tick') {
      for (var ti = 0; ti < 2; ti++) {
        var ot = ac.createOscillator(), gt = ac.createGain(), tt = t + ti * 0.16;
        ot.type = 'square'; ot.frequency.setValueAtTime(1400, tt);
        gt.gain.setValueAtTime(0.0001, tt); gt.gain.exponentialRampToValueAtTime(0.035, tt + 0.004); gt.gain.exponentialRampToValueAtTime(0.0001, tt + 0.05);
        ot.connect(gt); gt.connect(ac.destination); ot.start(tt); ot.stop(tt + 0.06);
      }
      return;
    }
    o = ac.createOscillator(); g = ac.createGain(); o.type = 'sine';
    if (kind === 'open') {
      o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(880, t + 0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.055, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.18);
    } else {
      o.frequency.setValueAtTime(700, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.038, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.07);
    }
  } catch (e) {}
}

/* ---------- data ---------- */
var RED = '#d7261e', YEL = '#ffcc1a', BLUE = '#2a7fd4', GRN = '#2e9e3e', ORG = '#f07c12', INK = '#1b1712';
var stories = [
  { n: 1, t: 'سوبر سينو ضد ميجا-بوت', b: 'روبوت عملاق هرب من مصنع اللعب وماشي ناحية الحضانة... وأصغر بطل لازم يوقفه!', note: 'أصغر بطل... أكبر روبوت!', word: 'بوم!', c: RED, hero: 'sino', hname: 'سوبر سينو',
    q: 'سينو لقى إيه على ضهر الروبوت؟', a: ['شريحة حمرا', 'زرار أزرق', 'بطارية صفرا'], ok: 0 },
  { n: 2, t: 'تيمو وسباق التجميد', b: 'دكتور صقيع جمّد المدينة كلها، وقدام تيمو ٦٠ ثانية بس عشان ينقذها!', note: 'وصل لحد الأهرامات!', word: 'زوووم!', c: '#f2a20c', hero: 'timo', hname: 'تيمو',
    q: 'تيمو جري بسرعة أوي... ووقف فين؟', a: ['في البحر', 'عند الأهرامات', 'فوق القمر'], ok: 1 },
  { n: 3, t: 'نونو ضد تنين اللهب', b: 'تنين نار بيولّع الغابة والحيوانات في خطر... بس هو ليه زعلان كده؟', note: 'مش كل وحش شرير!', word: 'سبلاش!', c: BLUE, hero: 'nono', hname: 'نونو',
    q: 'التنين كان زعلان ليه؟', a: ['كان جعان', 'كان بردان', 'حد سرق بيضته'], ok: 2 },
  { n: 4, t: 'حموزي وجيش الأسمنت', b: 'البارون رمادي عايز يحوّل الجناين أسمنت... وخطف نونو كمان!', note: 'الكبير بيحمي الصغير', word: 'فوووش!', c: GRN, hero: 'hamoza', hname: 'حموزي',
    q: 'حموزي أنقذ مين من القفص؟', a: ['أخوه نونو', 'قطة صغيرة', 'تيمو'], ok: 0 },
  { n: 5, t: 'الخارقون: انتقام الأشرار', b: 'الأشرار اتحالفوا مع بعض... والخارقين لازم يتجمعوا لأول مرة!', note: 'القصة الكبيرة!', word: 'كراش!', c: ORG, hero: 'hamoza', hname: 'الفريق',
    q: 'مين جه يساعد الخارقين في الآخر؟', a: ['دكتور صقيع', 'تنين اللهب', 'البارون رمادي'], ok: 1 },
  { n: 6, t: 'سينو ومستر مغناطيس', b: 'مستر مغناطيس خطف كل حديد المدينة: العربيات والعجل والحلل! بس سينو عنده فكرة أذكى من أي مغناطيس.', note: 'القوة مع الفكرة أحسن!', word: 'دووووينج!', c: RED, hero: 'sino', hname: 'سوبر سينو',
    q: 'إيه اللي غلّب مستر مغناطيس في الآخر؟', a: ['قوة سينو لوحدها', 'فكرة سينو الذكية', 'البوليس'], ok: 1 },
  { n: 7, t: 'سينو وبيضة الديناصور', b: 'بيضة غريبة فقست في المتحف وطلع منها ديناصور بيبي... وسينو مش هيستريح قبل ما يرجّعه لمامته!', note: 'الصغير محتاج حد يحميه!', word: 'كرااك!', c: RED, hero: 'sino', hname: 'سوبر سينو',
    q: 'دينو البيبي طلع منين؟', a: ['من بيضة في المتحف', 'من الغابة', 'من البحر'], ok: 0 },
  { n: 8, t: 'سينو والقمر المسروق', b: 'ملكة الفقاعات بلعت القمر في فقاعة وطارت بيه! سينو لازم يرجّعه للسما قبل ما الضلمة تخوّف الأطفال.', note: 'الحاجة الحلوة لما نشاركها!', word: 'بلوووب!', c: RED, hero: 'sino', hname: 'سوبر سينو',
    q: 'ملكة الفقاعات سرقت القمر ازاي؟', a: ['بالشبكة', 'بالسحر', 'في فقاعة عمالقة'], ok: 2 },
  { n: 9, t: 'سينو من غير قوة', b: 'سينو عنده برد وقوته طارت... بس كلب صغير عالق في منطاد طاير، والبطل مش بيستسلم أبدًا!', note: 'الشجاعة قوة برضه!', word: 'هاااتشووو!', c: RED, hero: 'sino', hname: 'سوبر سينو',
    q: 'سينو أنقذ الكلب وهو إيه؟', a: ['بكامل قوته', 'عيان ومن غير قوته', 'نايم'], ok: 1 },
  { n: 10, t: 'تيمو ضد كابتن ضباب', b: 'ضباب تقيل غطّى المدينة وأتوبيس المدرسة تايه... تيمو البرق هينوّر الطريق بشرارته!', note: 'استنى صحابك يا بطل!', word: 'وووووووش!', c: '#f2a20c', hero: 'timo', hname: 'تيمو',
    q: 'تيمو نوّر الطريق لمين؟', a: ['لأتوبيس المدرسة التايه', 'للقطار', 'لعربية إسعاف'], ok: 0 },
  { n: 11, t: 'نونو وقراصنة البحر', b: 'القبطان شنب بيوسّخ البحر والسلاحف زعلانة... نونو بطل المايه جاي ينضّف كل حاجة!', note: 'البحر بيتنا كلنا!', word: 'سبالااش!', c: BLUE, hero: 'nono', hname: 'نونو',
    q: 'القبطان شنب كان بيرمي إيه في البحر؟', a: ['سمك', 'كنوز', 'أكياس زبالة'], ok: 2 },
  { n: 12, t: 'حموزي وملك الرمل', b: 'ملك الرمل عايز يحوّل كل حاجة صحرا... وحموزي الأخضر هيوقّفه بالشجر والنخل!', note: 'ازرع شجرة... تحمي الدنيا!', word: 'فوووووو!', c: GRN, hero: 'hamoza', hname: 'حموزي',
    q: 'حموزي حمى القرية من إيه؟', a: ['عاصفة رمل', 'موجة كبيرة', 'بركان'], ok: 0 },
  { n: 13, t: 'الخارقون وجيش اللعب', b: 'بالليل في المول اللعب صحيت وبقت جيش! الخارقون الأربعة ضد عم زمبلك ولعبه العمالقة.', note: 'اللعبة صاحبتنا دايمًا!', word: 'تيك تاك! تيك تاك!', c: ORG, hero: 'hamoza', hname: 'الفريق',
    q: 'مين اللي صحّى اللعب في المول؟', a: ['مستر مغناطيس', 'عم زمبلك', 'البارون'], ok: 1 },
  { n: 14, t: 'الخارقون والضيف الفضائي', b: 'سفينة فضاء نزلت في الجنينة وطلع منها ضيف صغير تلات عيون... الخارقون هيساعدوه يرجع لأهله!', note: 'مش لازم يشبهنا!', word: 'بوووووم!', c: ORG, hero: 'hamoza', hname: 'الفريق',
    q: 'بيبو جه منين؟', a: ['من البحر', 'من الغابة', 'من الفضاء'], ok: 2 },
  { n: 15, t: 'الخارقون: اختبار القائد', b: 'الأشرار اتجمعوا ومسكوا حموزي القائد... دلوقتي دور التلاتة الصغيرين يثبتوا إن القائد قلب وفكرة!', note: 'القائد عنده فكرة وقلب!', word: 'تشاااك!', c: ORG, hero: 'hamoza', hname: 'الفريق',
    q: 'مين اللي أنقذ حموزي القائد؟', a: ['التلاتة الصغيرين لوحدهم', 'البارون', 'الشرطة'], ok: 0 },
  { n: 16, t: 'سيد الزمن', pages: 7, cover: '/assets/c16.jpg', b: 'مستر تيك توك لعب في الوقت والمدينة اتجننت! الخارقون الأربعة بيقابلوا بطل جديد غامض اسمه يودا... بس مين هو؟', note: 'الأبطال مش لوحدهم أبدًا!', word: 'تيك توك!', c: '#d9a521', hero: 'yoda', hname: 'يودا',
    q: 'مين الأبطال اللي يودا بيحرس بوابتهم؟', a: ['أبطال تانيين في أزمنة تانية', 'ديناصورات', 'رواد فضاء'], ok: 0 },
  { n: 17, t: 'اللعب مع الزمن', pages: 8, b: 'سينو بيلعب بحاجة ممنوعة في أوضة يودا... والزمن بيتكسر! لازم يودا يصلح اللي حصل.', note: 'يودا بيصلح الغلطة بنفسه!', word: 'زززز!', c: '#d9a521', hero: 'yoda', hname: 'يودا',
    q: 'يودا قرر يعمل إيه بعد ما الحبات طلعت بره؟', a: ['يرجّعهم بنفسه', 'ينام', 'يهرب'], ok: 0 },
  { n: 18, t: 'حمزة والجبل', pages: 8, b: 'جبل بيتحرك والمطر جامد! حمزة الصغير بيتعلم إن العقل أقوى من القوة.', note: 'مش محتاج تكون خارق عشان تبقى بطل!', word: 'كرررك!', c: GRN, hero: 'hamoza', hname: 'حموزي',
    q: 'إيه اللي أنقذ القرية؟', a: ['التفكير والشغل بالعقل', 'قوة خارقة', 'الحظ'], ok: 0 },
  { n: 19, t: 'نوح وبحر الضباب', pages: 8, b: 'ضباب أبيض غطّى البحر! الكابتن نوح بيعلّم نونو أهم قواعد البحر.', note: 'سترة النجاة أول قاعدة!', word: 'سبلاش!', c: BLUE, hero: 'nono', hname: 'نونو',
    q: 'إيه أول قاعدة في البحر؟', a: ['سترة النجاة', 'الأكل', 'النوم'], ok: 0 },
  { n: 20, t: 'تميم وعصابة الأقنعة', pages: 8, b: 'عصابة الأقنعة سرقت «قلب النيل» من المتحف! الظابط تميم بيعلّم تيمو إن التفكير بيسبق الجري.', note: 'الصبر كمان سرعة!', word: 'استسلموا!', c: '#f2a20c', hero: 'timo', hname: 'تيمو',
    q: 'إيه اللي دلّهم على مكان العصابة؟', a: ['رملة حمرا', 'خريطة', 'تليفون'], ok: 0 },
  { n: 21, t: 'ياسين والعاصفة', pages: 8, b: 'عاصفة قوية قدام الطيارة! الكابتن ياسين بيعلّم سينو يفضل هادي.', note: 'الطيارة بتطير بالهدوء!', word: 'كراااك!', c: RED, hero: 'sino', hname: 'سوبر سينو',
    q: 'الكابتن ياسين قال إن الطيارة بتطير إزاي؟', a: ['بالهدوء', 'بالجري', 'بالصويت'], ok: 0 },
  { n: 22, t: 'شفرة چو', pages: 9, b: 'يودا بيقابل چو ويعرف سر الأبواب بين العوالم... والأبطال بيرجعوا أبطال أكتر من الأول!', note: 'لسه فيه باب كمان!', word: 'فووووش!', c: '#d9a521', hero: 'yoda', hname: 'يودا',
    q: 'إيه المفتاح اللي بيفتح باب كل عالم؟', a: ['يوم ميلاد صاحبه', 'كلمة سر', 'ساعة قديمة'], ok: 0 },
  { n: 23, t: 'حموزي والدودة العملاقة', pages: 8, b: 'الجنينة اتاكلت كلها في ليلة... والفاعل دودة عملاقة بتبلع كل حاجة قصادها! حموزي هيعرف سرّها قبل ما يوقّفها.', note: 'اللي جعان... مش شرير!', word: 'درررااا!', c: GRN, hero: 'hamoza', hname: 'حموزي',
    q: 'الدودة العملاقة كانت بتاكل الجنينة ليه؟', a: ['كانت جعانة', 'كانت شريرة', 'كانت بتخبّي كنز'], ok: 0 },
  { n: 24, t: 'نونو والساحرة الناشفة', pages: 8, b: 'النافورة نشفت وكل مية المدينة اختفت... وقوة نونو راحت معاها! مين اللي شرب البحر كله؟', note: 'المية مش مضمونة... حافظ عليها!', word: 'يابودج!', c: BLUE, hero: 'nono', hname: 'نونو',
    q: 'الساحرة الناشفة كانت بتاخد المية بإيه؟', a: ['بالقربة', 'بالإسفنجة السحرية', 'بالمضخة'], ok: 1 },
  { n: 25, t: 'تيمو والفأر فلاش', pages: 8, b: 'سندوتشات المدرسة بتختفي كل يوم! تيمو بيجري ورا الفأر فلاش... ويلاقي حاجة عمره ما توقعها.', note: 'الذكاء أسرع من الجري!', word: 'زووووش!', c: '#f2a20c', hero: 'timo', hname: 'تيمو',
    q: 'الفأر فلاش كان بيسرق السندوتشات ليه؟', a: ['عشان يبيعها', 'عشان يلعب', 'عشان عيلته جعانة'], ok: 2 },
  { n: 26, t: 'سينو ومستر عطسة', pages: 8, b: 'مستر عطسة بيعطس فيقلب السوق كله فوق تحت! سينو لازم يلاقي حل قبل ما العطسة تكبّر المدينة.', note: 'العطسة محتاجة منديل!', word: 'ماااتشووو!', c: RED, hero: 'sino', hname: 'سوبر سينو',
    q: 'سينو وقّف عطسة مستر عطسة بإيه؟', a: ['بالمنديل', 'بالمية', 'بالصوت'], ok: 0 },
  { n: 27, t: 'القوى اتبدلت!', pages: 8, b: 'دكتور لخبطة بدّل قوى الأربعة بفقاعة! كل واحد بقى عنده قوة التاني... ومحدش عارف يستخدمها.', note: 'قوة صاحبك... مش سهلة!', word: 'بلوب!', c: ORG, hero: 'hamoza', hname: 'الفريق',
    q: 'دكتور لخبطة بدّل القوى بإيه؟', a: ['بعصاية', 'بمغناطيس', 'بمسدس الفقاعات'], ok: 2 },
  { n: 28, t: 'حموزي وملكة الدبان', pages: 8, b: 'في عيد ميلاد حموزي، ملكة الدبان وجيشها هجموا على الأكل كله! حموزي لقى طريقة تبعّدهم من غير خناقة.', note: 'الورد أحلى من الخناقة!', word: 'ززززز!', c: GRN, hero: 'hamoza', hname: 'حموزي',
    q: 'حموزي بعّد الدبان عن الأكل بإيه؟', a: ['بالورد', 'بالمية', 'بالصوت'], ok: 0 },
  { n: 29, t: 'نونو والغواصة المسروقة', pages: 8, b: 'غواصة العلماء اختفت في نص الليل! نونو غطس ورا الحرامي، ومعاه أصحابه في البحر: دلفين وسلاحف وأخطبوط.', note: 'البحر فيه أصحاب كتير!', word: 'سسسسبلاش!', c: BLUE, hero: 'nono', hname: 'نونو',
    q: 'مين اللي سرق غواصة العلماء؟', a: ['القرصان شنب', 'الدلفين', 'العلماء'], ok: 0 },
  { n: 30, t: 'تيمو والبرق الأسود', pages: 8, b: 'ساحر المرايا طلّع من المراية تيمو تاني... أسرع وأشرس، وبيعمل مشاكل باسم تيمو! إزاي تيمو الحقيقي يوقفه؟', note: 'اعمل الصح... والناس هتعرفك!', word: 'فلااااش!', c: '#f2a20c', hero: 'timo', hname: 'تيمو',
    q: 'تيمو غلّب تيمو الأسود إزاي؟', a: ['خلّاه يجري وراه جوه المراية', 'ضربه بالقوة', 'نادى البوليس'], ok: 0 },
  { n: 31, t: 'سينو وقراصنة السما', pages: 8, b: 'قراصنة السما خطفوا طيّارات الورق وبرج الساعة! سينو طار وراهم، ووقفهم بشوالات مخدات وحبلة مرساة.', note: 'أصغر بطل... أكبر شجاعة!', word: 'فووووش!', c: RED, hero: 'sino', hname: 'سوبر سينو',
    q: 'سينو وقّف سفينة القراصنة إزاي؟', a: ['شد حبل المرساة', 'خبّى السفينة', 'كسّر الشراع'], ok: 0 },
  { n: 32, t: 'الأربعة ضد حرامي الأحلام', pages: 8, b: 'حرامي الأحلام بيسرق أحلام الأطفال ويحطها في برطمانات! الأربعة ناموا ودخلوا عالم الأحلام... وهناك قوتهم كبرت.', note: 'حلمك ملكك... متسيبوش لحد!', word: 'زززززز...', c: ORG, hero: 'hamoza', hname: 'الفريق',
    q: 'قوة الأربعة جوه عالم الأحلام كانت إيه؟', a: ['كبرت أوي', 'ضعفت', 'اختفت'], ok: 0 }

];
var CHARS = {
  sino: { n: 'سوبر سينو', img: 'sino' }, timo: { n: 'تيمو', img: 'timo' }, nono: { n: 'نونو', img: 'nono' }, hamoza: { n: 'حموزي', img: 'hamoza' },
  mega: { n: 'ميجا-بوت' }, frost: { n: 'دكتور صقيع' }, dragon: { n: 'تنين اللهب' }, baron: { n: 'البارون رمادي' },
  yoda: { n: 'يودا' }, ticktock: { n: 'مستر تيك توك' }, magnet: { n: 'مستر مغناطيس' }, bubble: { n: 'ملكة الفقاعات' }, fog: { n: 'كابتن ضباب' }, dino: { n: 'دينو' }, dinomama: { n: 'ماما ديناصور' }, puppy: { n: 'الكلب الصغير' },
  driver: { n: 'سواق الأتوبيس' }, kids: { n: 'أطفال المدرسة' }, shanab: { n: 'القبطان شنب' }, pirates: { n: 'القراصنة والببغاء' }, dolphin: { n: 'الدلفين' }, turtles: { n: 'السلاحف' },
  sandking: { n: 'ملك الرمل' }, girl: { n: 'بنت القرية' }, zemblek: { n: 'عم زمبلك' }, toys: { n: 'جيش اللعب' }, bibo: { n: 'بيبو' }, biboFam: { n: 'أهل بيبو' },
  worm: { n: 'الدودة العملاقة' }, witch: { n: 'الساحرة الناشفة' }, cat: { n: 'القطة' }, flash: { n: 'الفأر فلاش' }, sneeze: { n: 'مستر عطسة' }, drmix: { n: 'دكتور لخبطة' }, flies: { n: 'ملكة الدبان' }, octopus: { n: 'الأخطبوط' }, scientists: { n: 'العلماء' }, mirror: { n: 'ساحر المرايا' }, ghayma: { n: 'الكابتن غيمة' }, dreamer: { n: 'حرامي الأحلام' }
  /* only the 4 heroes get filter chips; other names are searchable via the search box */
};
var TEAM = ['sino', 'timo', 'nono', 'hamoza'];
var STORY_CHARS = { 1: ['sino', 'mega'], 2: ['timo', 'frost'], 3: ['nono', 'dragon'], 4: ['hamoza', 'nono', 'baron'], 5: TEAM.concat(['baron', 'frost', 'dragon']),
  6: ['sino', 'magnet'], 7: ['sino', 'dino', 'dinomama'], 8: ['sino', 'bubble'], 9: TEAM.concat(['puppy']), 10: ['timo', 'fog', 'driver', 'kids'], 11: ['nono', 'shanab', 'pirates', 'dolphin', 'turtles'],
  12: ['hamoza', 'sandking', 'girl'], 13: TEAM.concat(['zemblek', 'toys']), 14: TEAM.concat(['bibo', 'biboFam']), 15: TEAM.concat(['baron', 'frost', 'magnet']), 16: TEAM.concat(['yoda', 'ticktock']),
  17: TEAM.concat(['yoda']), 18: ['hamoza', 'yoda'], 19: ['nono'], 20: ['timo'], 21: ['sino'], 22: TEAM.concat(['yoda']), 23: ['hamoza', 'worm'], 24: ['nono', 'witch', 'cat'], 25: ['timo', 'flash'], 26: ['sino', 'sneeze'], 27: TEAM.concat(['drmix']),
  28: ['hamoza', 'flies'], 29: ['nono', 'shanab', 'dolphin', 'turtles', 'octopus', 'scientists'], 30: ['timo', 'mirror'], 31: ['sino', 'ghayma', 'pirates'], 32: TEAM.concat(['dreamer']) };
stories.forEach(function (s) { s.chars = s.chars || STORY_CHARS[s.n] || []; });
var normAr = function (s) { return String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[-\s]+/g, ' ').trim(); };
var heroes = [
  { k: 'sino', n: 'سوبر سينو', age: 'سنتين', pw: 'بيطير وأقوى من أي حاجة', say: 'صغنن... بس قوي!', c: RED },
  { k: 'timo', n: 'تيمو البرق', age: '٣ سنين ونص', pw: 'أسرع من البرق', say: 'محدش يقدر يسبقني!', c: '#f2a20c' },
  { k: 'nono', n: 'نونو', age: '٤ سنين', pw: 'بيتحكم في المايه', say: 'يا موج... تعالى معايا!', c: BLUE },
  { k: 'hamoza', n: 'حموزي', age: '٩ سنين', pw: 'بيتحكم في الطبيعة', say: 'يلا يا خارقين!', c: GRN }
];
var heroCards = heroes.concat([{ k: 'yoda', n: 'يودا', pw: 'حارس الزمن', say: 'الوقت... مش لعبة!', c: '#d9a521' }]);
var villains = [
  { n: 'ميجا-بوت', img: 'v1', pw: 'ضخم وأقوى من مية عربية', weak: 'الشريحة الحمرا على ضهره', by: 'سوبر سينو', st: 'بقى صاحبنا!', g: 1, rot: -2 },
  { n: 'دكتور صقيع', img: 'v2', pw: 'بيجمّد أي حاجة في ثانية', weak: 'السرعة... والدفا', by: 'تيمو البرق', st: 'اتمسك!', g: 0, rot: 1.8 },
  { n: 'تنين اللهب', img: 'v3', pw: 'بيطلّع نار من بقه', weak: 'قلبه طيب', by: 'نونو... بالطيبة', st: 'بقى صاحبنا!', g: 1, rot: 2 },
  { n: 'البارون رمادي', img: 'v4', pw: 'جيش خلاطات أسمنت', weak: 'الشجر والمايه مع بعض', by: 'الخارقين كلهم', st: 'اتمسك!', g: 0, rot: -1.6 },
  { n: 'مستر تيك توك', img: 'v5', pw: 'بيلعب في الوقت ويلخبط الساعات', weak: 'لسه بنكتشفها...', by: 'لسه هربان!', st: 'لسه هربان!', g: 0, rot: 1.5 }
];
var candidates = [
  { k: 'm', n: 'مستر مغناطيس', d: 'بيشد أي حاجة حديد في المدينة', c: RED },
  { k: 'b', n: 'ملكة الفقاعات', d: 'بتحبس الناس في فقاعات صابون', c: BLUE },
  { k: 'f', n: 'كابتن ضباب', d: 'بيخبّي المدينة في ضباب تقيل', c: '#6b7a86' }
];
var P = function (n, i) { return '/assets/p/s' + n + '-' + i + '.jpg' + (n === 16 ? (i >= 6 ? '?v=3' : (i >= 4 ? '?v=2' : '')) : (n === 2 ? '?v=2' : '')); };
var T = function (n, i) { return '/assets/t/t' + n + '-' + i + '.jpg'; };
var H = function (k) { return '/assets/' + k + '.jpg'; };
var cfg = window.KH_CFG || {};
var online = !!(cfg.projectId && cfg.apiKey);

/* ---------- shared backend (Supabase REST), optional ---------- */
var SB = online ? 'https://' + cfg.projectId + '.supabase.co/rest/v1' : '';
function sbh(extra) { var h = { apikey: cfg.apiKey, 'Content-Type': 'application/json' }; for (var k in (extra || {})) h[k] = extra[k]; return h; }
function tfetch(url, opts, ms) {
  opts = opts || {}; ms = ms || 4000;
  var ctl = ('AbortController' in window) ? new AbortController() : null;
  if (ctl) opts.signal = ctl.signal;
  var done = false, t = setTimeout(function () { if (!done && ctl) ctl.abort(); }, ms);
  return fetch(url, opts).then(function (r) { done = true; clearTimeout(t); return r; }, function (e) { done = true; clearTimeout(t); netFail(); throw e; });
}
function netFail() { online = false; if (window.__vtimer) { clearInterval(window.__vtimer); window.__vtimer = null; } }
var api = {
  tally: function () {
    return tfetch(SB + '/votes?select=k,n', { headers: sbh() }).then(function (r) { if (!r.ok) throw new Error('tally'); return r.json(); }).then(function (a) {
      var o = { m: 0, b: 0, f: 0 }; a.forEach(function (x) { o[x.k] = x.n; }); return o; });
  },
  vote: function (k) {
    return tfetch(SB + '/rpc/vote', { method: 'POST', headers: sbh(), body: JSON.stringify({ p: k }) }).then(function (r) { if (!r.ok) throw new Error('vote'); });
  },
  drawings: function () {
    return tfetch(SB + '/drawings?select=id,img,rot&order=t.desc&limit=40', { headers: sbh() })
      .then(function (r) { if (!r.ok) throw new Error('list'); return r.json(); })
      .then(function (a) { return a.map(function (d) { return { id: d.id, img: d.img, rot: d.rot || 0 }; }); });
  },
  addDrawing: function (img, rot) {
    return tfetch(SB + '/drawings', { method: 'POST', headers: sbh({ Prefer: 'return=representation' }), body: JSON.stringify({ img: img, rot: rot, t: Date.now() }) })
      .then(function (r) { if (!r.ok) throw new Error('add'); return r.json(); }).then(function (d) { return d[0].id; });
  },
  delDrawing: function (id) { return tfetch(SB + '/drawings?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: sbh() }).then(function (r) { if (!r.ok) throw new Error('del'); }); }
};

/* ---------- helpers ---------- */
function wob(color) {
  return '<svg class="wob" viewBox="0 0 200 14" aria-hidden="true"><path d="M3 8 Q 14 1 26 8 T 50 7 T 76 8 T 102 6 T 128 8 T 154 7 T 180 8 T 197 6" fill="none" stroke="' + color + '" stroke-width="5" stroke-linecap="round"/></svg>';
}
function sec(id, title, color, sub, body) {
  return '<section class="sec" id="' + id + '"><h2>' + title + '</h2>' + wob(color) + (sub ? '<p class="sub">' + sub + '</p>' : '') + body + '</section>';
}
function reveal(el, cls, delay) {
  if (!('IntersectionObserver' in window) || reduced()) { el.classList.add(cls); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { setTimeout(function () { el.classList.add(cls); }, delay || 0); io.disconnect(); } }); }, { threshold: 0.15 });
  io.observe(el);
}
function toTop() { window.scrollTo(0, 0); }
function scrollToId(id) { var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }); }
function showImage(dataUrl, name, msg) {
  var m = $('#modal'); m.hidden = false;
  m.innerHTML = '<div class="mbox"><img alt="" src="' + dataUrl + '"><p>' + (msg || 'اضغط مطولاً على الصورة واحفظها.') + '</p><div class="row"><a class="btn big" download="' + esc(name) + '" href="' + dataUrl + '">نزّل الصورة</a><button type="button" class="btn cream big" id="mclose">قفل</button></div></div>';
  $('#mclose').onclick = function () { m.hidden = true; m.innerHTML = ''; };
  m.onclick = function (e) { if (e.target === m) { m.hidden = true; m.innerHTML = ''; } };
}
function fontsReady() { try { return Promise.all([document.fonts.load('40px Lalezar', 'الخارقون'), document.fonts.load('700 30px "Aref Ruqaa"', 'شهادة'), document.fonts.load('700 20px Cairo', 'ا')]); } catch (e) { return Promise.resolve(); } }

/* retry images that fail on a flaky network (once, then twice more with a cache-bust) */
document.addEventListener('error', function (e) {
  var im = e.target; if (!im || im.tagName !== 'IMG' || !im.src || im.src.indexOf('data:') === 0) return;
  var n = +(im.getAttribute('data-rt') || 0); if (n >= 3) return;
  im.setAttribute('data-rt', n + 1);
  var base = im.src.split('?')[0];
  setTimeout(function () { im.src = base + '?r=' + Date.now(); }, 800 * (n + 1));
}, true);

/* ---------- state ---------- */
var state = {
  stickers: store.get('stickers', []),
  last: store.get('last', 1),
  name: store.get('name', ''),
  design: store.get('design', { suit: RED, power: 0, name: '' }),
  vote: store.get('vote', null),
  picks: store.get('picks', {})
}
/* team stories: sticker shows a random hero, fixed per user after first pick */
var TEAM_STORIES = [5, 13, 14, 15, 17, 22], TEAM_HEROES = ['sino', 'timo', 'nono', 'hamoza'];
function stickerHero(s) {
  if (TEAM_STORIES.indexOf(s.n) < 0) return s.hero;
  var p = state.picks[s.n];
  if (TEAM_HEROES.indexOf(p) < 0) { p = TEAM_HEROES[Math.floor(Math.random() * TEAM_HEROES.length)]; state.picks[s.n] = p; store.set('picks', state.picks); }
  return p;
};
function save(k) { store.set(k, state[k]); }

/* ---------- transitions ---------- */
var busy = false;
function navigate(url, info, x, y, replace) {
  if (busy) return;
  if (reduced() || !info) { go(url); return; }
  busy = true;
  var t = $('#trans'); t.classList.add('on'); t.style.setProperty('--tc', info.c);
  var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 2 / 100 + 1.2;
  t.innerHTML = '<div class="tr-burst" style="left:' + x + 'px;top:' + y + 'px"></div><div class="tr-word"><span class="big">' + esc(info.word) + '</span><span class="cap">' + esc(info.cap) + '</span></div>';
  var b = $('.tr-burst', t), w = $('.tr-word', t);
  var a1 = b.animate([{ transform: 'scale(0) rotate(0)' }, { transform: 'scale(' + R + ') rotate(40deg)' }], { duration: 480, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  a1.onfinish = function () {
    w.animate([{ opacity: 0, transform: 'translateY(-50%) scale(4) rotate(-10deg)' }, { opacity: 1, transform: 'translateY(-50%) scale(1) rotate(0)' }], { duration: 420, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'forwards' });
    setTimeout(function () {
      go(url);
      setTimeout(function () {
        var o = t.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-110%)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
        o.onfinish = function () { t.innerHTML = ''; t.classList.remove('on'); t.getAnimations().forEach(function (an) { an.cancel(); }); busy = false; };
      }, 350);
    }, 850);
  };
}
function go(url) { history.pushState({}, '', url); render(); }
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-go]');
  if (!a) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
  e.preventDefault();
  var info = null, u = a.getAttribute('href');
  var m = /^\/story-(\d+)$/.exec(u);
  if (m) { var s = stories[+m[1] - 1]; info = { c: s.c, word: s.word, cap: 'العدد ' + ar(s.n) + ': ' + s.t }; }
  else if (u === '/') info = { c: YEL, word: 'بووووم!', cap: 'الخارقون — حراس المدينة' };
  var x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 2;
  var after = a.getAttribute('data-after'); window.__after = after || null;
  navigate(u, info, x, y);
});
window.addEventListener('popstate', render);

/* ---------- home ---------- */
function homeHTML() {
  var posters = '';
  var all = []; for (var n = 1; n <= 5; n++) for (var i = 1; i <= 6; i++) all.push(T(n, i));
  var spots = [[2, 4, -7], [30, 1, 5], [60, 5, -4], [80, 2, 8], [6, 34, 6], [84, 38, -6], [4, 66, -8], [30, 76, 4], [64, 79, -5], [86, 70, 7], [46, 88, 3], [18, 52, -3]];
  spots.forEach(function (s, k) { posters += '<div class="poster" style="left:' + s[0] + '%;top:' + s[1] + '%;--r:' + s[2] + 'deg;animation-delay:-' + (k * 0.7) + 's;transform:rotate(' + s[2] + 'deg)"><img src="' + all[(k * 5 + 3) % all.length] + '" alt="" width="120" height="170"' + (k > 3 ? ' loading="lazy"' : '') + ' decoding="async"></div>'; });
  var s = stories[state.last - 1];
  var hero = '<header class="hero corkboard">' + posters + '<div class="hcard"><h1>الخارقون</h1><div class="torn">حراس المدينة</div><p class="tag">٤ أبطال صغيرين... و' + ar(stories.length) + ' مغامرة أكشن. اختار قصتك وابدأ!</p><div class="hbtns">' +
    '<a class="btn big" data-go href="/story-' + s.n + '">ابدأ القراءة ⚡</a><button type="button" class="btn cream" data-scroll="index">الفهرس</button><button type="button" class="btn cream" data-scroll="album">الستيكرات</button><button type="button" class="btn cream" data-scroll="color">لوّن</button></div></div></header>';
  var cards = stories.map(function (s, i) {
    return '<article class="card" data-chars="' + s.chars.join(' ') + '" data-q="' + esc(normAr(s.t + ' ' + s.chars.map(function (k) { return CHARS[k].n; }).join(' '))) + '" style="--c:' + s.c + ';--rot:' + [-2.4, 1.8, -1.2, 2.3, -1.9][i % 5] + 'deg"><div class="cover" data-pop><img src="' + (s.cover || P(s.n, 1)) + '" alt="غلاف العدد ' + ar(s.n) + ': ' + s.t + '" width="800" height="1135" loading="' + (i < 2 ? 'eager' : 'lazy') + '" decoding="async"><span class="word">' + s.word + '</span><span class="starburst"><b>العدد ' + ar(s.n) + '</b></span><span class="stamp-done' + (state.stickers.indexOf(s.n) >= 0 ? ' on' : '') + '">خلّصتها!</span></div>' +
      '<h3>' + s.t + '</h3><p class="blurb">' + s.b + '</p><p class="note">' + s.note + '</p><a class="btn col" data-go href="/story-' + s.n + '">اقرا القصة ←</a></article>';
  }).join('');
  var used = {}; stories.forEach(function (s) { s.chars.forEach(function (k) { used[k] = 1; }); });
  var chips = TEAM.filter(function (k) { return used[k]; }).map(function (k) { var c = CHARS[k]; return '<button type="button" class="fchip" data-char="' + k + '" aria-pressed="false">' + (c.img ? '<img src="/assets/' + c.img + '.jpg" alt="" width="36" height="36" loading="lazy">' : '<i>' + c.n.charAt(0) + '</i>') + '<span>' + c.n + '</span></button>'; }).join('');
  var fbar = '<div class="fbar paper"><label class="fsearch"><span aria-hidden="true">🔍</span><input id="fq" type="search" placeholder="دوّر على شخصية..." autocomplete="off" aria-label="بحث بالشخصية"></label><div class="fchips">' + chips + '</div></div><p class="fempty" id="fempty" hidden>مفيش قصة بالشخصية دي لسه... 🤔</p>';
  var album = '<div class="album paper tape"><div class="slots">' + stories.map(function (s) {
    var got = state.stickers.indexOf(s.n) >= 0;
    return '<div class="slot' + (got ? ' got' : '') + '" style="--c:' + s.c + '"><div class="disc">' + (got ? '<img src="' + H(stickerHero(s)) + '" alt="ستيكر ' + s.hname + '">' : '؟') + '</div>العدد ' + ar(s.n) + '</div>';
  }).join('') + '</div><div class="prog" id="prog">جمّعت ' + ar(state.stickers.length) + ' من ' + ar(stories.length) + ' ستيكر</div></div><div id="certbox"></div>';
  var hs = heroCards.map(function (h) {
    return '<button type="button" class="hc" data-hc style="--c:' + h.c + '" aria-label="' + h.n + ': ' + h.say + '"><span class="rays"></span><span class="bubble">' + h.say + '</span><img class="himg" src="' + H(h.k) + '" alt="' + h.n + '" width="560" height="747" loading="lazy" decoding="async"><span class="hname">' + h.n + '</span><span class="chip">⚡ ' + h.pw + '</span></button>';
  }).join('');
  var vs = villains.map(function (v) {
    return '<article class="wanted"style="--rot:' + v.rot + 'deg"><h3>مطلوب!</h3><div class="pic"><img src="/assets/' + v.img + '.jpg" alt="' + v.n + '" loading="lazy" decoding="async"><span class="vstamp ' + (v.g ? 'g' : 'r') + '">' + v.st + '</span></div><h4>' + v.n + '</h4>' +
      '<p class="vrow"><span>القوة:</span> ' + v.pw + '</p><p class="vrow"><span>نقطة الضعف:</span> ' + v.weak + '</p><p class="vrow"><span>غلبه:</span> ' + v.by + '</p></article>';
  }).join('');
  var sw = [RED, BLUE, GRN, YEL, ORG, INK].map(function (c) { return '<button type="button" data-suit="' + c + '" style="background:' + c + '" aria-label="لون البدلة"></button>'; }).join('');
  var pws = ['⚡ البرق', '💧 المايه', '🌿 الطبيعة', '⭐ النجوم', '🔥 النار'].map(function (p, i) { return '<button type="button" class="btn sm cream" data-pw="' + i + '">' + p + '</button>'; }).join('');
  var designer = '<div class="designer paper tape"><div class="dview"><div id="dsvg"></div><div class="dline" id="dline"></div></div><div class="dctl"><h4>لون البدلة</h4><div class="sw">' + sw + '</div><h4>القوة</h4><div class="pw">' + pws + '</div><h4>اسم البطل</h4><input class="field" id="dname" maxlength="18" placeholder="اكتب الاسم" autocomplete="off"><div class="row" style="margin-top:16px"><button type="button" class="btn big" id="dsave">حفظ البطل</button></div></div></div>';
  var thumbs = heroes.map(function (h, i) { return '<button type="button" data-ch="' + h.k + '" aria-label="' + h.n + '"><img src="' + H(h.k) + '" alt=""></button>'; }).join('');
  var crayons = ['#d7261e', '#f07c12', '#ffcc1a', '#2e9e3e', '#7ed38a', '#2a7fd4', '#8fcbf5', '#b5651d', '#f2b8c6', '#8a8a8a', '#ffe0bd', '#1b1712'].map(function (c) { return '<button type="button" data-cr="' + c + '" style="background:' + c + '" aria-label="لون"></button>'; }).join('');
  var color = '<div class="colwrap paper tape"><div class="thumbs">' + thumbs + '</div><canvas class="canv" id="canv" width="600" height="800" aria-label="صفحة التلوين"></canvas><div class="crayons">' + crayons + '</div><div class="row"><button type="button" class="btn cream" id="cundo">رجوع خطوة</button><button type="button" class="btn cream" id="cclear">امسح الكل</button><button type="button" class="btn" id="cdone">خلّصت!</button><button type="button" class="btn cream" id="cprint">اطبع</button></div></div>';
  var drawings = '<button type="button" class="btn big" id="dadd" style="display:flex;margin:0 auto 22px">علّق رسمة جديدة 📌</button><input type="file" id="dfile" accept="image/*" hidden><div class="board corkboard" id="board"></div><p class="stat" id="dstat"></p>';
  var video = '<div class="polaroid"><video controls playsinline preload="metadata" poster="/assets/poster.jpg" width="960" height="540"><source src="/assets/intro.mp4" type="video/mp4"></video><div class="cap">إنترو حراس المدينة</div></div><div class="vtxt"><h2>الإنترو!</h2><div class="arrow">← شغّلوا الصوت!</div><p>الأبطال الأربعة بيدخلوا واحد ورا التاني.</p><a class="btn big col" style="--c:' + ORG + '" data-go href="/story-5">اقرا القصة الكبيرة</a></div>';
  var sil = '<svg class="sil" viewBox="0 0 120 160" aria-hidden="true"><path d="M60 8c-20 0-30 16-30 34 0 12 5 20 10 25-18 6-30 20-30 40v53h100v-53c0-20-12-34-30-40 5-5 10-13 10-25C90 24 80 8 60 8z" fill="#000" stroke="#555" stroke-width="3"/><text x="60" y="88" text-anchor="middle" font-family="Lalezar" font-size="70" fill="#ffcc1a">؟</text></svg>';
  var vc = candidates.map(function (c, i) { return '<button type="button" class="vc" data-vote="' + c.k + '" style="--c:' + c.c + ';--rot:' + [-1.5, 1.2, -.8][i] + 'deg"><h4>' + c.n + '</h4><span>' + c.d + '</span><span class="pct" data-pct="' + c.k + '"></span><span class="bar"><i data-bar="' + c.k + '"></i></span></button>'; }).join('');
  var six = '<div class="six"><div class="rays6"></div><h2>العدد ' + ar(stories.length + 1) + '... قريبًا!</h2>' + sil + '<p>مغامرة جديدة جاية للخارقين... وخطر جديد في المدينة! استنونا.</p></div>';
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone ? '<div class="ios">دوس مشاركة ← أضف للشاشة الرئيسية</div>' : '';
  return hero +
    sec('index', 'الفهرس', RED, '', fbar + '<div class="cards">' + cards + '</div>') +
    sec('album', 'ألبوم الستيكرات', ORG, 'اقرا القصة وجاوب على السؤال... وجمّع كل الستيكرات!', album) +
    sec('heroes', 'تعرّف على الأبطال', GRN, 'دوس على البطل وشوف هيقول إيه!', '<div class="heroes">' + hs + '</div>') +
    sec('villains', 'ملفات الأشرار', RED, 'اعرف عدوك! قوته إيه... ونقطة ضعفه فين.', '<div class="wanted-grid">' + vs + '</div>') +
    sec('design', 'صمّم بطلك', BLUE, 'اختار لون البدلة والقوة واكتب اسم البطل... يمكن يطلع في العدد الجاي!', designer) +
    sec('color', 'لوّن بطلك', ORG, 'اختار البطل واللون... ودوس جوه أي حتة تتلوّن!', color) +
    sec('drawings', 'رسومات الأبطال', GRN, 'ارسم بطلك أو شريرك على ورقة، صوّرها... وعلّقها هنا!', drawings) +
    sec('intro', 'الإنترو!', RED, '', video) +
    sec('six', 'قريبًا', YEL, '', six) +
    '<footer class="foot">إهداء لأبطال بيتنا الحقيقيين:<br>سينو، تيمو، نونو، وحموزي<small>موسيقى الإنترو: Black Vortex - Kevin MacLeod (incompetech.com) - CC BY 3.0</small>' + ios + '</footer>';
}

/* ---------- certificate ---------- */
function initFilter() {
  var q = $('#fq'); if (!q) return;
  var sel = {};
  var cards = $$('.card[data-chars]');
  function apply() {
    var t = normAr(q.value), shown = 0;
    cards.forEach(function (c) {
      var cs = c.getAttribute('data-chars').split(' ');
      var okSel = Object.keys(sel).every(function (k) { return cs.indexOf(k) >= 0; });
      var okQ = !t || c.getAttribute('data-q').indexOf(t) >= 0;
      var ok = okSel && okQ; c.hidden = !ok; if (ok) { shown++; c.classList.add('in'); }
    });
    $('#fempty').hidden = shown > 0;
  }
  q.oninput = apply;
  $$('.fchip').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-char'); var was = !!sel[k]; sel = {}; if (!was) sel[k] = 1; $$('.fchip').forEach(function (x) { var on = !!sel[x.getAttribute('data-char')]; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); apply(); }; });
}
function renderCert() {
  var box = $('#certbox'); if (!box) return;
  if (state.stickers.length < stories.length) { box.innerHTML = ''; return; }
  box.innerHTML = '<div class="cert tape"><div class="cert-in"><h3>شهادة رسمية</h3><p>نشهد إن البطل</p><input id="cname" maxlength="20" placeholder="اكتب اسمك" value="' + esc(state.name) + '" autocomplete="off"><p>بقى عضو رسمي في حراس المدينة!</p><div class="cglogo"><span class="cglogo-w">حراس</span><span class="cglogo-b">المدينة</span></div><button type="button" class="btn big" id="csave">حفظ الشهادة</button></div></div>';
  $('#cname').oninput = function (e) { state.name = e.target.value; save('name'); };
  $('#csave').onclick = function () {
    fontsReady().then(function () {
      var c = document.createElement('canvas'); c.width = 1000; c.height = 700; var x = c.getContext('2d');
      x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 1000, 700);
      x.strokeStyle = INK; x.lineWidth = 8; x.strokeRect(18, 18, 964, 664); x.strokeStyle = RED; x.lineWidth = 4; x.strokeRect(36, 36, 928, 628); x.strokeRect(46, 46, 908, 608);
      x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = RED; x.font = '84px Lalezar'; x.fillText('شهادة رسمية', 500, 150);
      x.fillStyle = INK; x.font = '700 44px "Aref Ruqaa"'; x.fillText('نشهد إن البطل', 500, 235);
      x.fillStyle = BLUE; x.font = '700 76px "Aref Ruqaa"'; x.fillText(state.name || '..............', 500, 340);
      x.strokeStyle = INK; x.setLineDash([10, 8]); x.lineWidth = 3; x.beginPath(); x.moveTo(250, 362); x.lineTo(750, 362); x.stroke(); x.setLineDash([]);
      x.fillStyle = INK; x.font = '700 44px "Aref Ruqaa"'; x.fillText('بقى عضو رسمي في حراس المدينة!', 500, 450);
      x.save(); x.translate(500, 562); x.rotate(-0.05);
      x.fillStyle = INK; x.fillRect(-252, -62, 504, 124);
      x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '86px Lalezar';
      var hw = x.measureText('حراس').width, hx = 82;
      x.fillText('حراس', hx, 32);
      x.fillRect(hx - hw / 2 - 16, -50, hw + 32, 6); x.fillRect(hx - hw / 2 - 16, 46, hw + 32, 6);
      x.font = '48px Lalezar'; var mw = x.measureText('المدينة').width, bw = mw + 34, bx = -222;
      x.fillStyle = RED; x.fillRect(bx, -42, bw, 84);
      x.fillStyle = '#fff'; x.fillText('المدينة', bx + bw / 2, 20);
      x.restore();
      showImage(c.toDataURL('image/png'), 'شهادة-حراس-المدينة.png');
    });
  };
}
function refreshAlbum(fresh) {
  $$('.slot').forEach(function (el, i) {
    var s = stories[i], got = state.stickers.indexOf(s.n) >= 0;
    el.className = 'slot' + (got ? ' got' : '') + (fresh === s.n ? ' fresh' : '');
    $('.disc', el).innerHTML = got ? '<img src="' + H(stickerHero(s)) + '" alt="ستيكر ' + s.hname + '">' : '؟';
  });
  var p = $('#prog'); if (p) p.textContent = 'جمّعت ' + ar(state.stickers.length) + ' من ' + ar(stories.length) + ' ستيكر';
  $$('.stamp-done').forEach(function (el, i) { el.classList.toggle('on', state.stickers.indexOf(i + 1) >= 0); });
  renderCert();
}

/* ---------- hero designer ---------- */
var POW = ['⚡', '💧', '🌿', '⭐', '🔥'], POWN = ['البرق', 'المايه', 'الطبيعة', 'النجوم', 'النار'];
function heroSVG(suit, pw) {
  var dark = suit === INK;
  var cape = dark ? '#6b1511' : RED; if (suit === RED) cape = '#8d1611';
  var em = dark ? '#ffcc1a' : '#fffaf0';
  return '<svg id="hsvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 340" width="520" height="680" font-family="Lalezar, sans-serif">' +
    '<rect width="260" height="340" fill="#fff7e2"/>' +
    '<path d="M80 128 L24 300 Q130 322 236 300 L180 128Z" fill="' + cape + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<rect x="96" y="226" width="26" height="74" rx="8" fill="' + suit + '" stroke="' + INK + '" stroke-width="5"/><rect x="138" y="226" width="26" height="74" rx="8" fill="' + suit + '" stroke="' + INK + '" stroke-width="5"/>' +
    '<path d="M88 296h42v24H80z M130 296h42l8 24h-50z" fill="' + INK + '"/>' +
    '<path d="M88 130 H172 L178 232 H82Z" fill="' + suit + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M88 138 L52 196" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M88 138 L52 196" stroke="' + suit + '" stroke-width="14" stroke-linecap="round"/>' +
    '<path d="M172 138 L208 196" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/><path d="M172 138 L208 196" stroke="' + suit + '" stroke-width="14" stroke-linecap="round"/>' +
    '<circle cx="50" cy="200" r="11" fill="#f2c9a0" stroke="' + INK + '" stroke-width="4"/><circle cx="210" cy="200" r="11" fill="#f2c9a0" stroke="' + INK + '" stroke-width="4"/>' +
    '<rect x="82" y="212" width="96" height="16" fill="' + YEL + '" stroke="' + INK + '" stroke-width="4"/><rect x="120" y="209" width="20" height="22" rx="3" fill="' + YEL + '" stroke="' + INK + '" stroke-width="4"/>' +
    '<circle cx="130" cy="170" r="25" fill="' + (dark ? '#3a342c' : '#fffaf0') + '" stroke="' + INK + '" stroke-width="4"/><text x="130" y="181" text-anchor="middle" font-size="30" fill="' + em + '">' + POW[pw] + '</text>' +
    '<circle cx="130" cy="84" r="42" fill="#f2c9a0" stroke="' + INK + '" stroke-width="5"/>' +
    '<path d="M88 78 Q94 36 130 34 Q166 36 172 78 Q150 56 130 60 Q110 56 88 78Z" fill="#3a2a1c" stroke="' + INK + '" stroke-width="4"/>' +
    '<path d="M92 80 Q130 66 168 80 L164 98 Q146 90 130 100 Q114 90 96 98Z" fill="' + suit + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<circle cx="113" cy="87" r="6" fill="#fff"/><circle cx="147" cy="87" r="6" fill="#fff"/><circle cx="114" cy="88" r="3" fill="' + INK + '"/><circle cx="148" cy="88" r="3" fill="' + INK + '"/>' +
    '<path d="M114 112 Q130 126 146 112" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/></svg>';
}
function initDesigner() {
  var d = state.design;
  function redraw() {
    $('#dsvg').innerHTML = heroSVG(d.suit, d.power);
    $('#dline').textContent = (d.name || 'البطل') + '... قوته ' + POWN[d.power] + '!';
    $$('[data-suit]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-suit') === d.suit); });
    $$('[data-pw]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-pw') === d.power); });
    $('#dname').value = d.name || '';
    state.design = d; save('design');
  }
  $$('[data-suit]').forEach(function (b) { b.onclick = function () { d.suit = b.getAttribute('data-suit'); redraw(); }; });
  $$('[data-pw]').forEach(function (b) { b.onclick = function () { d.power = +b.getAttribute('data-pw'); redraw(); }; });
  $('#dname').oninput = function (e) { d.name = e.target.value; $('#dline').textContent = (d.name || 'البطل') + '... قوته ' + POWN[d.power] + '!'; state.design = d; save('design'); };
  $('#dsave').onclick = function () {
    fontsReady().then(function () {
      var svg = $('#hsvg').outerHTML.replace('<svg', '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = 520; c.height = 780; var x = c.getContext('2d');
        x.fillStyle = '#fff7e2'; x.fillRect(0, 0, 520, 780); x.drawImage(img, 0, 0, 520, 680);
        x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = BLUE; x.font = '700 40px "Aref Ruqaa"'; x.fillText((d.name || 'البطل') + '... قوته ' + POWN[d.power] + '!', 260, 740);
        showImage(c.toDataURL('image/png'), 'بطلي.png');
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  };
  redraw();
}

/* ---------- coloring ---------- */
var colorState = { hero: 'sino', color: '#d7261e', undo: [] };
function initColoring() {
  var cv = $('#canv'), cx = cv.getContext('2d', { willReadFrequently: true });
  var img = new Image(), fl = document.createElement('canvas'), fx = fl.getContext('2d', { willReadFrequently: true }), wallMap = null;
  function redraw() { cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(fl, 0, 0); cx.globalCompositeOperation = 'multiply'; cx.drawImage(img, 0, 0); cx.globalCompositeOperation = 'source-over'; }
  function load(k) {
    colorState.hero = k; colorState.undo = [];
    $$('[data-ch]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ch') === k); });
    var im = new Image();
    im.onload = function () {
      img = im; cv.width = fl.width = im.width; cv.height = fl.height = im.height;
      fx.fillStyle = '#fff'; fx.fillRect(0, 0, fl.width, fl.height);
      var t = document.createElement('canvas'); t.width = im.width; t.height = im.height; var tx = t.getContext('2d'); tx.drawImage(im, 0, 0);
      var d = tx.getImageData(0, 0, t.width, t.height).data; wallMap = new Uint8Array(t.width * t.height);
      for (var i = 0; i < wallMap.length; i++) wallMap[i] = d[i * 4] < 200 ? 1 : 0;
      redraw();
    };
    im.src = '/assets/line2-' + k + '.png';
  }
  $$('[data-ch]').forEach(function (b) { b.onclick = function () { load(b.getAttribute('data-ch')); }; });
  $$('[data-cr]').forEach(function (b) { b.onclick = function () { colorState.color = b.getAttribute('data-cr'); $$('[data-cr]').forEach(function (o) { o.classList.toggle('on', o === b); }); }; });
  $('[data-cr]').classList.add('on');
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function fill(px, py) {
    if (!wallMap) return;
    var w = fl.width, h = fl.height;
    if (wallMap[py * w + px]) { /* tapped on a line: use nearest open pixel */
      var found = -1; for (var r = 1; r <= 6 && found < 0; r++) for (var dy = -r; dy <= r && found < 0; dy++) for (var dx = -r; dx <= r; dx++) { var X = px + dx, Y = py + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && !wallMap[Y * w + X]) { found = Y * w + X; break; } }
      if (found < 0) return; px = found % w; py = (found - px) / w;
    }
    var id = fx.getImageData(0, 0, w, h), d = id.data, rgb = hex(colorState.color), i0 = (py * w + px) * 4;
    if (d[i0] === rgb[0] && d[i0 + 1] === rgb[1] && d[i0 + 2] === rgb[2]) return;
    var t0 = [d[i0], d[i0 + 1], d[i0 + 2]];
    colorState.undo.push(fx.getImageData(0, 0, w, h)); if (colorState.undo.length > 15) colorState.undo.shift();
    var seen = new Uint8Array(w * h), stack = [px, py], region = [];
    while (stack.length) {
      var y = stack.pop(), x = stack.pop(), p = y * w + x;
      if (x < 0 || y < 0 || x >= w || y >= h || seen[p] || wallMap[p]) continue;
      seen[p] = 1; region.push(p);
      stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }
    for (var j = 0; j < region.length; j++) {
      var q = region[j], x2 = q % w, y2 = (q - x2) / w;
      for (var oy = -3; oy <= 3; oy++) for (var ox = -3; ox <= 3; ox++) { var X2 = x2 + ox, Y2 = y2 + oy; if (X2 >= 0 && Y2 >= 0 && X2 < w && Y2 < h) { var qq = Y2 * w + X2; if (qq === q || wallMap[qq]) { var k4 = qq * 4; d[k4] = rgb[0]; d[k4 + 1] = rgb[1]; d[k4 + 2] = rgb[2]; } } }
    }
    fx.putImageData(id, 0, 0); redraw();
  }
  cv.addEventListener('click', function (e) {
    var r = cv.getBoundingClientRect();
    fill(Math.max(0, Math.min(cv.width - 1, Math.floor((e.clientX - r.left) * cv.width / r.width))), Math.max(0, Math.min(cv.height - 1, Math.floor((e.clientY - r.top) * cv.height / r.height))));
  });
  $('#cundo').onclick = function () { var u = colorState.undo.pop(); if (u) { fx.putImageData(u, 0, 0); redraw(); } };
  $('#cclear').onclick = function () { load(colorState.hero); };
  $('#cdone').onclick = function () { showImage(cv.toDataURL('image/png'), 'تلوين-' + colorState.hero + '.png'); };
  $('#cprint').onclick = function () { var pa = $('#print-area'); pa.innerHTML = '<img alt="" src="' + cv.toDataURL('image/png') + '">'; setTimeout(function () { try { window.print(); } catch (e) {} }, 150); };
  load('sino');
}

/* ---------- drawings ---------- */
var localDraw = store.get('draws', []);
function initDrawings() {
  var board = $('#board'), stat = $('#dstat'), mine = store.get('mydraw', []);
  var list = [];
  function paint() {
    if (!list.length) { board.innerHTML = '<div class="empty">لسه مفيش رسومات معلّقة.<br>كن أول واحد يعلّق رسمة! 🎨</div>'; return; }
    board.innerHTML = list.map(function (d, i) { return '<figure class="dr pin blue" style="margin:0;--rot:' + (d.rot || 0) + 'deg"><img src="' + d.img + '" alt="رسمة"><button type="button" class="btn cream" data-rm="' + i + '">شيل</button></figure>'; }).join('');
    $$('[data-rm]', board).forEach(function (b) { b.onclick = function () {
      var d = list[+b.getAttribute('data-rm')];
      if (online && d.id) { api.delDrawing(d.id).then(function () { list = list.filter(function (x) { return x !== d; }); paint(); }).catch(function () { stat.textContent = 'مش قادر أشيل الرسمة دلوقتي.'; }); }
      else { list = list.filter(function (x) { return x !== d; }); store.set('draws', list.filter(function (x) { return !x.id; })); paint(); }
    }; });
  }
  if (online) { stat.textContent = 'الرسومات مشتركة: أي حد يفتح الموقع هيشوفها.'; api.drawings().then(function (a) { list = a; paint(); }).catch(function () { stat.textContent = 'مش قادر أحمّل الرسومات دلوقتي.'; paint(); }); }
  else { stat.textContent = 'الرسومات هنا على جهازك بس.'; list = localDraw.slice(); paint(); }
  $('#dadd').onclick = function () { $('#dfile').click(); };
  $('#dfile').onchange = function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(1, 700 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        var q = 0.78, url = c.toDataURL('image/jpeg', q); while (url.length > 700000 && q > 0.3) { q -= 0.1; url = c.toDataURL('image/jpeg', q); }
        var rot = Math.round((Math.random() * 10 - 5) * 10) / 10;
        if (online) { stat.textContent = 'بنعلّق الرسمة...'; api.addDrawing(url, rot).then(function (id) { list.unshift({ id: id, img: url, rot: rot }); paint(); stat.textContent = 'الرسمة اتعلّقت وبقت ظاهرة لكل الناس!'; }).catch(function () { stat.textContent = 'مقدرتش أعلّق الرسمة. جرّب تاني.'; }); }
        else { list.unshift({ img: url, rot: rot }); try { store.set('draws', list.slice(0, 6)); } catch (e2) {} paint(); }
      };
      im.src = rd.result;
    };
    rd.readAsDataURL(f); e.target.value = '';
  };
}

/* ---------- vote ---------- */
function initVote() {
  if (!$('#vstat')) return;
  var tally = null, stat = $('#vstat');
  function paint() {
    var tot = tally ? (tally.m + tally.b + tally.f) : 0;
    $$('[data-vote]').forEach(function (b) {
      var k = b.getAttribute('data-vote'); b.classList.toggle('mine', state.vote === k);
      var old = $('.mine-sticker', b); if (old) old.remove();
      if (state.vote === k) b.insertAdjacentHTML('afterbegin', '<span class="mine-sticker">صوتك!</span>');
      if (tally && state.vote) { var p = tot ? Math.round(tally[k] * 100 / tot) : 0; $('[data-pct="' + k + '"]', b).textContent = ar(p) + '٪'; $('[data-bar="' + k + '"]', b).style.width = p + '%'; }
      else { $('[data-pct="' + k + '"]', b).textContent = ''; $('[data-bar="' + k + '"]', b).style.width = '0'; }
    });
    stat.textContent = state.vote ? (online ? 'شكرًا على صوتك! النسب بتتحدّث لحظيًا.' : 'صوتك اتسجّل على جهازك بس.') : 'اختار شرير واحد... صوت واحد لكل جهاز.';
  }
  function refresh() { if (!online) return; api.tally().then(function (t) { tally = t; paint(); }).catch(function () { paint(); }); }
  $$('[data-vote]').forEach(function (b) { b.onclick = function () {
    if (state.vote) { stat.textContent = 'صوّتّ قبل كده... صوت واحد لكل جهاز.'; return; }
    var k = b.getAttribute('data-vote'); state.vote = k; save('vote');
    if (online) api.vote(k).then(refresh).catch(function () { stat.textContent = 'صوتك اتحفظ عندك، بس مقدرتش أبعته للسيرفر.'; }); else { tally = null; }
    paint();
  }; });
  paint(); refresh();
  if (online) window.__vtimer = setInterval(function () { if (state.vote) refresh(); }, 15000);
}

/* ---------- reader ---------- */
function readerHTML(n) {
  var s = stories[n - 1], nx = stories[n];
  var NP = s.pages || 6, slides = ''; for (var i = 1; i <= NP; i++) slides += '<section class="slide" style="--tilt:' + (i % 2 ? 2 : -2) + 'deg" aria-label="صفحة ' + ar(i) + '"><img src="' + P(n, i) + '" alt="العدد ' + ar(n) + ' صفحة ' + ar(i) + '" width="800" height="1135" loading="' + (i < 3 ? 'eager' : 'lazy') + '" decoding="async" draggable="false"></section>';
  var answers = s.a.map(function (a, i) { return '<button type="button" data-a="' + i + '">' + a + '</button>'; }).join('');
  var end = '<section class="slide" style="--tilt:2deg"><div class="endcard long"><h2>النهاية!</h2><div class="q">' + s.q + '</div><div class="ans">' + answers + '</div><div class="fb" id="fb"></div><div id="gs"></div>' +
    (nx ? '<a class="nxt" data-go href="/story-' + nx.n + '"><img src="' + (nx.cover || P(nx.n, 1)) + '" alt="" loading="lazy"><span>القصة الجاية<br>العدد ' + ar(nx.n) + ': ' + nx.t + '</span></a><a class="btn big col" style="--c:' + nx.c + '" data-go href="/story-' + nx.n + '">القصة الجاية ⚡</a>' : '<p class="hand" style="font-size:24px">كمّلت كل المغامرات! الخارقون بيشكروك 🎉</p>') +
    '<a class="btn cream" data-go data-after="album" href="/">الفهرس</a></div></section>';
  return '<div class="reader" style="--c:' + s.c + '"><header class="bar-top"><a class="btn cream sm" data-go href="/">الفهرس</a><h1>العدد ' + ar(n) + ': ' + s.t + '</h1><span class="counter" id="cnt">١ / ' + ar(NP) + '</span><button type="button" class="btn cream sm tvbtn" id="tvbtn" aria-pressed="false">وضع التلفزيون</button></header>' +
    '<div class="stage"><div class="car" id="car" tabindex="0" aria-label="صفحات القصة">' + slides + end + '</div></div>' +
    '<nav class="ctrl" aria-label="التنقل"><button type="button" class="btn cream" id="prev" aria-label="الصفحة السابقة">→</button><div class="dots" id="dots">' + Array(NP + 2).join('x').split('').map(function (_, i) { return '<button type="button" class="dot" data-d="' + i + '" aria-label="' + (i < NP ? 'صفحة ' + ar(i + 1) : 'النهاية') + '"></button>'; }).join('') + '</div><button type="button" class="btn cream" id="next" aria-label="الصفحة التالية">←</button></nav></div>';
}
function initReader(n) {
  var s = stories[n - 1], NP = s.pages || 6, car = $('#car'), slides = $$('.slide', car), active = 0;
  var tvOn = false, tvBtn = $('#tvbtn'), tvNum = null, tvChips = null, tvFsBtn = null, tvExit = null;
  var tvProg = null, tvBar = null, tvStrip = null, tvRow = null, tvZoomBtn = null, tvNightBtn = null, tvAutoBtn = null;
  var stripOn = false, stripIdx = 0, cuePage = -1, cueAt = 0;
  var zoomOn = false, zx = 0, zy = 0, autoOn = false, autoTimer = null;
  state.last = n; save('last');
  function set(i) {
    active = i;
    slides.forEach(function (el, k) { var d = Math.abs(k - i); el.classList.toggle('cur', d === 0); el.classList.toggle('d2', d > 1); });
    $$('.dot').forEach(function (b, k) { b.classList.toggle('on', k === i); });
    $('#cnt').textContent = i < NP ? ar(i + 1) + ' / ' + ar(NP) : 'النهاية';
    if (tvOn) { store.set('pg.' + n, i); tvProgPaint(i); tvZoomApply(); }
    $('#prev').disabled = i === 0; $('#next').disabled = i === NP;
    var nx = slides[i + 1]; if (nx) { var im = $('img', nx); if (im) { im.loading = 'eager'; var pre = new Image(); pre.src = im.src; } }
  }
  function goTo(i) { var from = active; i = Math.max(0, Math.min(NP, i)); if (i !== active) sfx('page'); if (tvOn) { set(i); tvPaint(i); tvPreload(i); tvCue(from, i); return; } slides[i].scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); set(i); }
  var raf = 0;
  car.addEventListener('scroll', function () {
    cancelAnimationFrame(raf); raf = requestAnimationFrame(function () {
      if (tvOn) return;
      var cr = car.getBoundingClientRect(), mid = cr.left + cr.width / 2, best = 0, bd = 1e9;
      slides.forEach(function (el, k) { var r = el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = k; } });
      if (best !== active) set(best);
    });
  }, { passive: true });
  $('#prev').onclick = function () { goTo(active - 1); };
  $('#next').onclick = function () { goTo(active + 1); };
  $$('.dot').forEach(function (b) { b.onclick = function () { goTo(+b.getAttribute('data-d')); }; });
  window.__key = function (e) { if (tvOn) return; if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active + 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active - 1); } };
  document.addEventListener('keydown', window.__key);
  /* ---------- TV mode (opt-in, reader only) ---------- */
  function tvFocus(el) { try { el.focus(); el.scrollIntoView({ block: 'nearest', behavior: 'auto' }); } catch (err) { try { el.focus(); } catch (e2) {} } }
  function tvEndMove(dir) {
    if (active !== NP) return false;
    var items = $$('.endcard button, .endcard a'); if (!items.length) return false;
    var i = items.indexOf(document.activeElement);
    if (dir > 0) tvFocus(items[(i + 1) % items.length]); else tvFocus(items[(i <= 0 ? items.length - 1 : i - 1)]);
    return true;
  }
  function tvPreload(i) {
    for (var k = i + 1; k <= i + 2; k++) {
      var sl = slides[k]; if (!sl) continue;
      var im = $('img', sl); if (!im || im.getAttribute('data-pre')) continue;
      im.setAttribute('data-pre', '1'); im.loading = 'eager';
      var p = new Image(); p.src = im.src;
    }
  }
  function tvPaint(i) { if (tvNum) tvNum.textContent = i < NP ? ar(i + 1) + ' / ' + ar(NP) : 'النهاية'; }
  function tvProgPaint(i) { if (tvProg) tvProg.style.width = Math.round(((i + 1) / (NP + 1)) * 100) + '%'; tvStripPaint(i); }
  function tvStripPaint(i) {
    if (!tvStrip) return;
    var ths = $$('.tvth', tvStrip);
    ths.forEach(function (el, k) { el.classList.toggle('on', k === i); el.classList.toggle('f', stripOn && k === stripIdx); });
    if (stripOn && ths[stripIdx]) { try { ths[stripIdx].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {} }
  }
  function tvCue(from, to) {
    if (!tvOn) return;
    if (Math.abs(to - from) !== 1) return;
    var now = Date.now(); if (now - cueAt < 420) return;
    if (to !== 1 && to !== NP - 1) return;
    if (to === cuePage) return;
    cuePage = to; cueAt = now;
    sfx(wordSound(stories[n - 1].word));
  }
  function tvFullscreen() {
    var d = document, el = d.documentElement;
    try {
      if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
      else if (el.requestFullscreen) { var pr = el.requestFullscreen(); if (pr && pr.catch) pr.catch(function () {}); }
      else if (el.webkitRequestFullscreen) { el.webkitRequestFullscreen(); }
      else if (tvFsBtn) { tvFsBtn.textContent = 'المتصفح مش بيدعم ملء الشاشة'; }
    } catch (e) { if (tvFsBtn) tvFsBtn.textContent = 'المتصفح مش بيدعم ملء الشاشة'; }
  }
  function tvBuild() {
    if (tvNum) return;
    var r = $('.reader'); if (!r) return;
    tvProg = document.createElement('div'); tvProg.className = 'tvprog';
    tvBar = document.createElement('div'); tvBar.className = 'tvbar';
    tvStrip = document.createElement('div'); tvStrip.className = 'tvstrip tvrail'; tvStrip.setAttribute('aria-label', 'صفحات العدد');
    for (var ti = 0; ti < NP; ti++) (function (k) {
      var th = document.createElement('button'); th.type = 'button'; th.className = 'tvth'; th.setAttribute('data-p', k);
      var im = document.createElement('img'); im.src = P(n, k + 1); im.alt = 'صفحة ' + ar(k + 1); im.loading = 'lazy'; im.width = 44; im.height = 62;
      th.appendChild(im);
      th.onclick = function () { stripOn = false; goTo(k); };
      tvStrip.appendChild(th);
    })(ti);
    tvRow = document.createElement('div'); tvRow.className = 'tvrow';
    tvNum = document.createElement('div'); tvNum.className = 'tvnum'; tvNum.setAttribute('aria-hidden', 'true');
    tvChips = document.createElement('div'); tvChips.className = 'tvchips';
    function mk(label, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn cream'; b.textContent = label; b.onclick = fn; tvChips.appendChild(b); return b; }
    tvExit = mk('وضع التلفزيون ✓', function () { tvSet(false); });
    tvFsBtn = mk('⛶ ملء الشاشة', function () { tvFullscreen(); });
    tvZoomBtn = mk('🔍 تكبير', function () { tvZoom(!zoomOn); });
    tvNightBtn = mk('🌙 ليلي', function () { tvNight(!document.body.classList.contains('tvnight')); });
    tvAutoBtn = mk('▶ تلقائي', function () { tvAuto(!autoOn); });
    document.body.appendChild(tvProg);
    tvRow.appendChild(tvNum); tvRow.appendChild(tvChips);
    tvBar.appendChild(tvRow); document.body.appendChild(tvBar);
    document.body.appendChild(tvStrip);
    tvHint('الأسهم أو زرار القنوات لتقليب الصفحات، OK للتالي');
  }
  function tvHint(text) {
    var h = document.querySelector('.tvhint');
    if (!h) { h = document.createElement('div'); h.className = 'tvhint'; document.body.appendChild(h); }
    h.textContent = text; h.classList.add('on');
    clearTimeout(h.__t); h.__t = setTimeout(function () { h.classList.remove('on'); }, 5000);
  }
  function tvNight(on) {
    document.body.classList.toggle('tvnight', !!on);
    store.set('tvnight', !!on);
    if (tvNightBtn) tvNightBtn.textContent = on ? '☀️ نهاري' : '🌙 ليلي';
  }
  function tvZoom(on) {
    zoomOn = !!on; zx = 0; zy = 0;
    if (tvZoomBtn) tvZoomBtn.textContent = zoomOn ? '🔍 عادي' : '🔍 تكبير';
    tvZoomApply();
  }
  function tvZoomApply() {
    slides.forEach(function (sl) { var im = $('img', sl); if (im) { im.style.transform = ''; } });
    var img = slides[active] ? $('img', slides[active]) : null;
    if (img && zoomOn) { img.style.transformOrigin = 'center center'; img.style.transform = 'translate(' + zx + 'px,' + zy + 'px) scale(1.5)'; }
  }
  function tvPan(dx, dy) {
    if (!zoomOn) return;
    var img = slides[active] ? $('img', slides[active]) : null; if (!img) return;
    var w = img.offsetWidth || 0, h = img.offsetHeight || 0;
    var maxX = Math.max(0, (w * 1.5 - window.innerWidth) / 2), maxY = Math.max(0, (h * 1.5 - window.innerHeight) / 2);
    zx = Math.max(-maxX, Math.min(maxX, zx + dx));
    zy = Math.max(-maxY, Math.min(maxY, zy + dy));
    tvZoomApply();
  }
  function tvAuto(on) {
    autoOn = !!on;
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
    if (autoOn) autoTimer = setInterval(function () { if (!tvOn) { tvAuto(false); return; } if (active >= NP) { tvAuto(false); return; } goTo(active + 1); }, 11000);
    if (tvAutoBtn) tvAutoBtn.textContent = autoOn ? '⏸ التلقائي' : '▶ تلقائي';
  }
  function tvSet(on) {
    tvOn = !!on;
    document.body.classList.toggle('tv', tvOn);
    document.documentElement.classList.toggle('tv', tvOn);
    if (tvBtn) tvBtn.setAttribute('aria-pressed', tvOn ? 'true' : 'false');
    store.set('tv', tvOn);
    if (tvOn) {
      tvBuild(); slides.forEach(function (sl) { var im = $('img', sl); if (im) im.loading = 'eager'; });
      set(active); tvPaint(active); tvPreload(active); toTop(); tvProgPaint(active);
      tvNight(store.get('tvnight', false));
      try { car.focus(); } catch (e) {}
      tvFullscreenTry();
      tvAuto(true);
    }
    else { tvAuto(false); tvZoom(false); var i = active; slides[i].scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' }); set(i); }
  }
  if (tvBtn) tvBtn.onclick = function () { tvSet(!tvOn); };
  function tvAct(e) {
    var c = e.keyCode || e.which || 0, k = e.key || '';
    if (c === 37 || k === 'ArrowLeft' || c === 33 || k === 'PageUp' || c === 427 || c === 176 || k === 'ChannelUp' || k === 'MediaTrackNext') return 'next';
    if (c === 39 || k === 'ArrowRight' || c === 34 || k === 'PageDown' || c === 428 || c === 177 || k === 'ChannelDown' || k === 'MediaTrackPrevious') return 'prev';
    if (c === 38 || k === 'ArrowUp') return 'up';
    if (c === 40 || k === 'ArrowDown') return 'down';
    if (c === 13 || k === 'Enter' || k === 'OK' || k === 'Select' || k === 'Accept' || c === 16777221) return 'ok';
    if (k === 't' || k === 'T') return 'toggle';
    if (k === 'f' || k === 'F') return 'fs';
    return '';
  }
  var tvDown = {}, tvLastId = '', tvLastAt = 0;
  function tvKey(e) {
    if (!tvOn) return;
    var act = tvAct(e); if (!act) return;
    var t = e.target, tag = (t && t.tagName) ? t.tagName : '';
    var interactive = /^(BUTTON|A|INPUT|TEXTAREA|SELECT|OPTION)$/.test(tag);
    var id = act + '|' + (e.keyCode || 0) + '|' + (e.key || '');
    var now = Date.now();
    if (e.type === 'keydown') {
      if (e.repeat) { if (!interactive) e.preventDefault(); return; }
      tvDown[id] = now;
      if (id === tvLastId && now - tvLastAt < 250) { if (!interactive) e.preventDefault(); return; }
    } else {
      if (tvDown[id] && now - tvDown[id] < 600) return;
      if (id === tvLastId && now - tvLastAt < 250) return;
    }
    tvLastId = id; tvLastAt = now;
    if (autoOn) tvAuto(false);
    if (act === 'toggle') { e.preventDefault(); tvSet(false); return; }
    if (act === 'fs') { e.preventDefault(); tvFullscreen(); return; }
    if (stripOn && (act === 'next' || act === 'prev' || act === 'ok' || act === 'up' || act === 'down')) {
      if (act === 'down') { stripIdx = Math.min(NP - 1, stripIdx + 1); tvStripPaint(active); return; }
      if (act === 'up') { stripIdx = Math.max(0, stripIdx - 1); tvStripPaint(active); return; }
      if (act === 'ok') { var jump = stripIdx; stripOn = false; goTo(jump); return; }
      stripOn = false; tvStripPaint(active); return;
    }
    if ((act === 'up' || act === 'down') && !zoomOn) { stripOn = true; stripIdx = active; tvStripPaint(active); return; }
    if (act === 'ok') {
      if (interactive) return;
      e.preventDefault();
      if (active === NP) { var its = $$('.endcard button, .endcard a'); if (its[0]) { tvFocus(its[0]); return; } }
      goTo(active + 1); return;
    }
    e.preventDefault();
    if (zoomOn && (act === 'next' || act === 'prev' || act === 'up' || act === 'down')) {
      var step = 140;
      if (act === 'next') tvPan(step, 0); else if (act === 'prev') tvPan(-step, 0);
      else if (act === 'up') tvPan(0, step); else tvPan(0, -step);
      return;
    }
    if (act === 'next') { if (!tvEndMove(1)) goTo(active + 1); }
    else if (act === 'prev') { if (!tvEndMove(-1)) goTo(active - 1); }
  }
  window.__tvkeys = [];
  [['keydown', true], ['keyup', true], ['keypress', true]].forEach(function (pair) {
    var type = pair[0], cap = pair[1];
    window.addEventListener(type, tvKey, cap);
    document.addEventListener(type, tvKey, cap);
    car.addEventListener(type, tvKey, false);
    window.__tvkeys.push([window, type, cap], [document, type, cap], [car, type, false]);
  });

  // quiz
  var done = state.stickers.indexOf(n) >= 0;
  function showSticker() { $('#gs').innerHTML = '<div class="got-sticker"><img src="' + H(stickerHero(s)) + '" alt=""><span>كسبت ستيكر ' + s.hname + '!</span></div>'; }
  if (done) { $$('[data-a]').forEach(function (b) { if (+b.getAttribute('data-a') === s.ok) b.classList.add('right'); }); $('#fb').textContent = 'برافو عليك!'; showSticker(); }
  $$('[data-a]').forEach(function (b) { b.onclick = function () {
    var i = +b.getAttribute('data-a');
    if (i === s.ok) {
      b.classList.add('right'); $('#fb').textContent = 'برافو عليك!';
      if (state.stickers.indexOf(n) < 0) { state.stickers.push(n); save('stickers'); window.__fresh = n; }
      showSticker();
    } else { b.classList.add('wrong'); $('#fb').textContent = 'قرّبت... جرّب تاني!'; }
  }; });
  set(0); toTop();
  var qp = parseInt((location.search.match(/[?&]p=(\d+)/) || [])[1], 10), lp = store.get('pg.' + n, 0);
  if (store.get('tv', false)) tvSet(true);
  if (qp > 0 && qp <= NP) goTo(qp - 1);
  else if (lp > 0 && lp <= NP) goTo(lp);
}

/* ---------- shared TV helpers ---------- */
function tvHintBar(text) {
  var h = document.querySelector('.tvhint');
  if (!h) { h = document.createElement('div'); h.className = 'tvhint'; document.body.appendChild(h); }
  h.textContent = text; h.classList.add('on');
  clearTimeout(h.__t); h.__t = setTimeout(function () { h.classList.remove('on'); }, 5000);
}
function tvFullscreenTry() {
  var d = document, el = d.documentElement;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) return;
    if (el.requestFullscreen) { var pr = el.requestFullscreen(); if (pr && pr.catch) pr.catch(function () {}); }
    else if (el.webkitRequestFullscreen) { el.webkitRequestFullscreen(); }
  } catch (e) {}
}

/* ---------- TV focus navigation on the home page ---------- */
function initHomeTV() {
  var chip = document.createElement('button');
  chip.type = 'button'; chip.className = 'btn cream tvhome-btn';
  document.body.appendChild(chip);
  var items = [], idx = -1, on = !!store.get('tv', false);
  var idleTimer = null, attract = null, attractTimer = null;
  function coversList() { return stories.map(function (st) { return st.cover || P(st.n, 1); }); }
  function tvWarmCovers() { $$('.card img').forEach(function (im) { im.loading = 'eager'; }); }
  function tvResumeCard() {
    if (document.getElementById('resume')) return;
    var last = store.get('last', 0); if (!last || !stories[last - 1]) return;
    var st = stories[last - 1], pg = store.get('pg.' + last, 0);
    var d = document.createElement('section'); d.className = 'sec'; d.id = 'resume';
    d.innerHTML = '<h2>كمّل قراءة</h2><a class="btn big col tvresume" style="--c:' + st.c + '" href="/story-' + last + '"><img src="' + (st.cover || P(last, 1)) + '" alt="" width="90" height="128" loading="eager"><span>العدد ' + ar(last) + ': ' + st.t + '<br><small>كنت عند صفحة ' + ar(pg + 1) + '</small></span></a>';
    var app = $('#app'); if (app) app.insertBefore(d, app.firstChild);
  }
  function killAttract() { if (attract && attract.parentNode) attract.parentNode.removeChild(attract); attract = null; if (attractTimer) { clearInterval(attractTimer); attractTimer = null; } }
  function startAttract() {
    if (!on || attract) return;
    var list = coversList(); if (!list.length) return;
    attract = document.createElement('div'); attract.className = 'tvattract';
    attract.innerHTML = '<img alt="" src="' + list[0] + '">';
    document.body.appendChild(attract);
    var im = attract.querySelector('img'), i = 0;
    attractTimer = setInterval(function () { i = (i + 1) % list.length; im.src = list[i]; }, 4000);
  }
  function idleReset() { killAttract(); if (idleTimer) clearTimeout(idleTimer); idleTimer = setTimeout(startAttract, 60000); }
  function tvIdle(active) { killAttract(); if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; } if (active) idleReset(); }
  function setChip() { chip.textContent = on ? 'وضع التلفزيون ✓' : 'وضع التلفزيون'; chip.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  function collect() {
    var raw = $$('.card, .hc, .wanted, .btn, .fchip'), keep = [];
    raw.forEach(function (el) {
      if (el === chip) return;
      if (keep.some(function (k) { return k.contains(el); })) return;
      var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (r.width < 8 || r.height < 8 || cs.display === 'none' || cs.visibility === 'hidden') return;
      keep.push(el);
    });
    return keep;
  }
  function paint(play) {
    items.forEach(function (el, i) { el.classList.toggle('tvf', i === idx); });
    document.body.classList.toggle('tvf-on', idx >= 0);
    var el = items[idx]; if (!el) return;
    el.setAttribute('tabindex', '-1');
    try { el.focus({ preventScroll: true }); } catch (e) {}
    try { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
    if (play) sfx('move');
  }
  function move(dir) {
    items = collect(); if (!items.length) return;
    if (idx < 0 || idx >= items.length) { idx = 0; paint(true); return; }
    var cur = items[idx]; if (!cur) { idx = 0; paint(true); return; }
    var cr = cur.getBoundingClientRect(), cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
    var best = -1, bestScore = Infinity;
    for (var i = 0; i < items.length; i++) {
      if (i === idx) continue;
      var r = items[i].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var dx = x - cx, dy = y - cy, prim, sec;
      if (dir === 'left') { if (dx > -16) continue; prim = -dx; sec = Math.abs(dy); }
      else if (dir === 'right') { if (dx < 16) continue; prim = dx; sec = Math.abs(dy); }
      else if (dir === 'up') { if (dy > -16) continue; prim = -dy; sec = Math.abs(dx); }
      else { if (dy < 16) continue; prim = dy; sec = Math.abs(dx); }
      var sc = prim + sec * 2.2;
      if (sc < bestScore) { bestScore = sc; best = i; }
    }
    if (best >= 0) { idx = best; paint(true); }
  }
  function open() {
    items = collect(); var el = items[idx]; if (!el) return;
    sfx('open');
    var t = (el.matches && el.matches('a[href],button')) ? el : el.querySelector('a[href],button');
    try { (t || el).click(); } catch (e) {}
  }
  function keyDir(e) {
    var c = e.keyCode || e.which || 0, k = e.key || '';
    if (c === 37 || k === 'ArrowLeft' || c === 177 || k === 'MediaTrackPrevious') return 'left';
    if (c === 39 || k === 'ArrowRight' || c === 176 || k === 'MediaTrackNext') return 'right';
    if (c === 38 || k === 'ArrowUp' || c === 427 || c === 33 || k === 'ChannelUp' || k === 'PageUp') return 'up';
    if (c === 40 || k === 'ArrowDown' || c === 428 || c === 34 || k === 'ChannelDown' || k === 'PageDown') return 'down';
    if (c === 13 || k === 'Enter' || k === 'OK' || k === 'Select' || k === 'Accept') return 'ok';
    return '';
  }
  var down = {}, lastId = '', lastAt = 0;
  function onKey(e) {
    if (!on) return;
    idleReset();
    var act = keyDir(e); if (!act) return;
    var t = e.target, tag = (t && t.tagName) ? t.tagName : '';
    var interactive = /^(BUTTON|A|INPUT|TEXTAREA|SELECT|OPTION)$/.test(tag);
    var id = act + '|' + (e.keyCode || 0) + '|' + (e.key || '');
    var now = Date.now();
    if (e.type === 'keydown') {
      if (e.repeat) { if (!interactive) e.preventDefault(); return; }
      down[id] = now;
      if (id === lastId && now - lastAt < 250) { if (!interactive) e.preventDefault(); return; }
    } else {
      if (down[id] && now - down[id] < 600) return;
      if (id === lastId && now - lastAt < 250) return;
    }
    lastId = id; lastAt = now;
    if (act === 'ok') { if (interactive) return; e.preventDefault(); open(); return; }
    e.preventDefault(); move(act);
  }
  window.__homekeys = [];
  [['keydown', true], ['keyup', true], ['keypress', true]].forEach(function (pair) {
    window.addEventListener(pair[0], onKey, pair[1]);
    document.addEventListener(pair[0], onKey, pair[1]);
    window.__homekeys.push([window, pair[0], pair[1], onKey], [document, pair[0], pair[1], onKey]);
  });
  function apply() {
    document.body.classList.toggle('hometv', on);
    store.set('tv', on); setChip();
    if (on) { items = collect(); idx = -1; tvResumeCard(); tvWarmCovers(); tvHintBar('الأسهم أو زرار القنوات للتنقل، OK للفتح'); tvFullscreenTry(); tvIdle(true); }
    else { items.forEach(function (el) { el.classList.remove('tvf'); el.removeAttribute('tabindex'); }); idx = -1; document.body.classList.remove('tvf-on'); tvIdle(false); var rc = document.getElementById('resume'); if (rc && rc.parentNode) rc.parentNode.removeChild(rc); }
  }
  chip.onclick = function () { on = !on; apply(); idleReset(); if (on) move('down'); };
  apply();
}

/* ---------- router ---------- */
function cleanup() { if (window.__key) { document.removeEventListener('keydown', window.__key); window.__key = null; } if (window.__tvkeys) { window.__tvkeys.forEach(function (r) { try { r[0].removeEventListener(r[1], tvKey, r[2]); } catch (e) {} }); window.__tvkeys = null; } if (window.__vtimer) { clearInterval(window.__vtimer); window.__vtimer = null; } if (window.__homekeys) { window.__homekeys.forEach(function (r) { try { r[0].removeEventListener(r[1], r[3], r[2]); } catch (e) {} }); window.__homekeys = null; } document.body.classList.remove('tv'); document.documentElement.classList.remove('tv'); document.body.classList.remove('hometv'); document.body.classList.remove('tvf-on'); document.body.classList.remove('tvnight'); var tp = document.querySelector('.tvprog'); if (tp && tp.parentNode) tp.parentNode.removeChild(tp); var tb = document.querySelector('.tvbar'); if (tb && tb.parentNode) tb.parentNode.removeChild(tb); var th = document.querySelector('.tvhint'); if (th && th.parentNode) th.parentNode.removeChild(th); }
function render() {
  cleanup();
  var path = location.pathname.replace(/\/+$/, '') || '/', app = $('#app'), m = /^\/story-(\d+)$/.exec(path); if (m && (+m[1] < 1 || +m[1] > stories.length)) m = null;
  if (m) { var n = +m[1]; app.innerHTML = readerHTML(n); document.title = 'العدد ' + ar(n) + ': ' + stories[n - 1].t + ' — الخارقون'; initReader(n); return; }
  document.title = 'الخارقون — حراس المدينة';
  app.innerHTML = homeHTML();
  $$('[data-scroll]').forEach(function (b) { b.onclick = function () { scrollToId(b.getAttribute('data-scroll')); }; });
  $$('.card').forEach(function (c, i) { reveal(c, 'in', 0); });
  initFilter();
  $$('.wanted').forEach(function (c) { reveal(c, 'in', 150); });
  $$('[data-pop]').forEach(function (c) { var t; var on = function () { c.classList.add('pop'); clearTimeout(t); t = setTimeout(function () { c.classList.remove('pop'); }, 1100); }; c.addEventListener('pointerdown', on); c.addEventListener('mouseenter', on); });
  $$('[data-hc]').forEach(function (c) { var t; c.onclick = function () { c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); clearTimeout(t); t = setTimeout(function () { c.classList.remove('on'); }, 2800); }; });
  initDesigner(); initColoring(); initDrawings(); initVote(); renderCert(); initHomeTV();
  var fresh = window.__fresh, after = window.__after; window.__fresh = null; window.__after = null;
  if (after === 'album' || fresh) { setTimeout(function () { scrollToId('album'); if (fresh) setTimeout(function () { refreshAlbum(fresh); }, 500); }, 80); } else toTop();
}

/* ---------- boot ---------- */
/* ---------- intro overlay ---------- */
function introOverlay() {
  if (window.__introDone) return; window.__introDone = true;
  /* TV mode: go straight to the page, no intro on the reader. Home and normal mode keep it. */
  try {
    var pth = location.pathname.replace(/\/+$/, '') || '/';
    if (/^\/story-\d+$/.test(pth) && store.get('tv', false)) return;
  } catch (e) {}
  var ov = document.createElement('div'); ov.id = 'introov'; ov.setAttribute('dir', 'rtl');
  ov.innerHTML = '<video playsinline webkit-playsinline preload="auto"></video><button type="button" class="intro-skip">تخطّي ›</button><button type="button" class="intro-snd" hidden><span>🔊</span>اضغط للصوت</button>';
  document.body.appendChild(ov); document.documentElement.classList.add('intro-on');
  var v = ov.querySelector('video'), skip = ov.querySelector('.intro-skip'), snd = ov.querySelector('.intro-snd'), done = false, started = false;
  function finish() { if (done) return; done = true; try { v.pause(); } catch (e) {} ov.classList.add('out'); document.documentElement.classList.remove('intro-on'); setTimeout(function () { if (ov.parentNode) ov.remove(); }, 450); }
  skip.onclick = finish; v.addEventListener('ended', finish); v.addEventListener('error', finish);
  v.addEventListener('playing', function () { started = true; });
  snd.onclick = function () { v.muted = false; v.volume = 1; snd.hidden = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  var unArm = false, unFired = false;
  function armUnmute() {
    if (unArm || unFired || done) return; unArm = true;
    var types = ['keydown', 'keyup', 'click', 'touchstart', 'pointerdown'];
    function off() { types.forEach(function (t) { window.removeEventListener(t, on, true); document.removeEventListener(t, on, true); }); }
    function on() {
      if (unFired) return; unFired = true; unArm = false; off();
      if (done) return;
      try { v.muted = false; v.volume = 1; var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () {}); } catch (e) {}
    }
    types.forEach(function (t) { window.addEventListener(t, on, true); document.addEventListener(t, on, true); });
  }
  setTimeout(function () { if (!started) finish(); }, 10000);
  var NCH = 8, parts = [], got = 0;
  function begin() {
    if (done) return;
    var bin = atob(parts.join('')), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    v.src = URL.createObjectURL(new Blob([u], { type: 'video/mp4' }));
    v.muted = false; v.volume = 1;
    var p = v.play();
    if (p && p.catch) p.catch(function () { if (done) return; v.muted = true; var q = v.play(); armUnmute(); if (q && q.catch) q.catch(function () { finish(); }); });
  }
  for (var k = 0; k < NCH; k++) (function (k) {
    fetch('/assets/iv/c' + k + '.txt').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { parts[k] = t.trim(); if (++got === NCH) begin(); }).catch(finish);
  })(k);
}
try { introOverlay(); } catch (e) { document.documentElement.classList.remove('intro-on'); }

if (history.scrollRestoration) history.scrollRestoration = 'manual';
render();
var ld = $('#loading'); function hideLoad() { ld.classList.add('done'); setTimeout(function () { ld.remove(); }, 500); }
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(hideLoad, 250); });
setTimeout(hideLoad, 2500);
/* auto-update: always re-check the worker, and reload once when a new worker takes over */
if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  var hadCtl = !!navigator.serviceWorker.controller, reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () { if (!hadCtl || reloaded) return; reloaded = true; location.reload(); });
  window.addEventListener('load', function () {
    navigator.serviceWorker.getRegistration('/').then(function (r) {
      if (!r) return navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
      r.update().catch(function () {});
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') r.update().catch(function () {}); });
    }).catch(function () {});
  });
}
window.addEventListener('load', function () { setTimeout(function () { var s = document.createElement('script'); s.src = '/push.js'; s.async = true; document.body.appendChild(s); }, 1500); });
})();
