'use strict';
/* أيامي — local-only personal system. Vanilla JS, no build step, no network. */

/* ---------------- utils ---------------- */
const KEY = 'ayyami.v1';
const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = v => String(v).replace(/[0-9]/g, d => AR[+d]);
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayISO = () => iso(new Date());
const parseISO = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((parseISO(a) - parseISO(b)) / 86400000);
const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const WD = ['الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const WD_SHORT = ['أحد','اتنين','تلات','أربع','خميس','جمعة','سبت'];
const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5]; // Saturday first
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const num = n => ar(Math.round(n).toLocaleString('en-US'));
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- icons ---------------- */
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.6 12 4l8 6.6V19a1.4 1.4 0 0 1-1.4 1.4h-4.1v-5.6H9.5v5.6H5.4A1.4 1.4 0 0 1 4 19z"/></svg>',
  habits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4.2V8h-3.8"/><path d="m8.8 12.2 2.2 2.2 4.2-4.4"/></svg>',
  tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="4"/><path d="m8 12.2 2.6 2.6L16.4 9"/></svg>',
  goals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg>',
  money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 8.4A2.4 2.4 0 0 1 6 6h11a2.4 2.4 0 0 1 2.4 2.4v.6H6a2.4 2.4 0 0 0 0 4.8h12.4V16a2.4 2.4 0 0 1-2.4 2.4H6A2.4 2.4 0 0 1 3.6 16z"/><circle cx="16.6" cy="11.8" r="1" fill="currentColor" stroke="none"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.6 4.4 4.4L19 7.4"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10 6 6 6-6 6"/></svg>',
  gear: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2.2"/><circle cx="9" cy="16" r="2.2"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5c3.2 3 5.5 5.3 5.5 8.7a5.5 5.5 0 1 1-11 0c0-1.6.6-3 1.7-4.3.3 1.2 1 2 2 2.4.1-2.4.7-4.5 1.8-6.8z"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9"/><path d="m7.5 13.5 4.5-4.5 4.5 4.5"/><path d="M5 4.5h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7h15"/><path d="M9.5 7V5.2A1.2 1.2 0 0 1 10.7 4h2.6a1.2 1.2 0 0 1 1.2 1.2V7"/><path d="M6.5 7l.8 12a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4L17.5 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  wallet: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="6.5" width="17" height="12" rx="3"/><path d="M3.5 10.5h17"/></svg>',
  flag: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 20V4.5h11l-1.6 3.4L17 11.3H6"/></svg>',
  cal: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.8" y="5.4" width="16.4" height="14.4" rx="3.4"/><path d="M8 3.6v3.4M16 3.6v3.4M3.8 10.2h16.4"/></svg>',
};

/* ---------------- store ---------------- */
let DB = null;
let S = { route: 'home', mOffset: 0, taskTab: 'today', confirmClear: false };
const SEED_V = 2;
const SEED_HABITS = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء', 'ورد القرآن', 'التمر سبع حبات', 'مذاكرة', 'رياضة', 'النوم قبل ١٢'];
function seedDB() {
  return { v: 1, seedV: SEED_V, tasks: [], goals: [], money: [],
    habits: SEED_HABITS.map((n, i) => ({ id: 'hb' + (i + 1), name: n, createdAt: todayISO(), done: {} })) };
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const d = JSON.parse(raw); if (d && d.v === 1 && d.seedV === SEED_V) return d; }
  } catch (e) { /* corrupted store: fall through to seed */ }
  const s = seedDB();
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  return s;
}
function save() { DB.seedV = SEED_V; try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }

/* ---------------- derived ---------------- */
const doneOn = (h, d) => !!(h && h.done && h.done[d]);
function habitsDoneOn(d) { return DB.habits.filter(h => doneOn(h, d)).length; }
function ratioOn(d) { return DB.habits.length ? habitsDoneOn(d) / DB.habits.length : 0; }
function streakOf(h) {
  let n = 0, d = todayISO();
  if (!doneOn(h, d)) d = addDays(d, -1);
  while (doneOn(h, d)) { n++; d = addDays(d, -1); }
  return n;
}
function monthDays(off) {
  const base = new Date();
  const y = base.getFullYear(), m = base.getMonth() + off;
  const first = new Date(y, m, 1);
  const days = new Date(y, m + 1, 0).getDate();
  const lead = WEEK_ORDER.indexOf(first.getDay());
  return { y: first.getFullYear(), m: first.getMonth(), days, lead, label: MONTHS[first.getMonth()] + ' ' + ar(first.getFullYear()) };
}
function monthMoney(off) {
  const base = new Date();
  const y = base.getFullYear(), m = base.getMonth() + off;
  const pre = y + '-' + pad(m + 1);
  let inc = 0, out = 0;
  DB.money.forEach(e => { if (e.date.slice(0, 7) === pre) { if (e.type === 'in') inc += +e.amount; else out += +e.amount; } });
  return { inc, out, net: inc - out };
}
function tasksDueOn(d) { return DB.tasks.filter(t => !t.done && t.due === d); }
function tasksOverdue() { const t = todayISO(); return DB.tasks.filter(x => !x.done && x.due && x.due < t); }
function tasksLater() { const t = todayISO(); return DB.tasks.filter(x => !x.done && x.due && x.due > t); }
function tasksTodayAll() { return DB.tasks.filter(x => x.due === todayISO()); }

/* ---------------- small views ---------------- */
function ring(done, total) {
  const r = 40, c = 2 * Math.PI * r, pct = total ? done / total : 0;
  return '<div class="ring"><svg viewBox="0 0 96 96">' +
    '<defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F9EDD2"/><stop offset=".5" stop-color="#E3C385"/><stop offset="1" stop-color="#BE9550"/></linearGradient></defs>' +
    '<circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,.10)" stroke-width="7"/>' +
    '<circle cx="48" cy="48" r="40" fill="none" stroke="url(#gold)" stroke-width="7" stroke-linecap="round" stroke-dasharray="' +
    (c * pct).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>' +
    '<div class="val"><b class="num">' + ar(Math.round(pct * 100)) + '٪</b><i class="num">' + ar(done) + '/' + ar(total) + '</i></div></div>';
}
function dots(h) {
  let s = '';
  for (let i = 6; i >= 0; i--) {
    const d = addDays(todayISO(), -i);
    s += '<i class="' + (doneOn(h, d) ? 'on' : 'off') + (i === 0 ? ' today' : '') + '"></i>';
  }
  return '<span class="dots">' + s + '</span>';
}
function prioLabel(p) { return p === 'high' ? 'عالية' : p === 'low' ? 'منخفضة' : 'متوسطة'; }
function habitRow(h) {
  const st = streakOf(h), on = doneOn(h, todayISO());
  return '<div class="row' + (on ? ' done' : '') + '">' +
    '<button class="tick' + (on ? ' on' : '') + '" data-act="toggle-habit" data-id="' + h.id + '" aria-label="' + esc(h.name) + '">' + I.check + '</button>' +
    '<div class="body" data-act="habit-sheet" data-id="' + h.id + '"><div class="title">' + esc(h.name) + '</div>' +
    '<div class="sub">' + dots(h) + (st ? '<span class="streak">' + I.flame + '<span class="num">' + ar(st) + '</span></span>' : '') + '</div></div>' +
    '</div>';
}
function taskRow(t, showDate) {
  const late = !t.done && t.due && t.due < todayISO();
  const dateChip = showDate && t.due ? '<span class="chip">' + (t.done && t.doneAt ? 'خلصت ' + dayLabel(t.doneAt) : dayLabel(t.due)) + '</span>' : '';
  return '<div class="row' + (t.done ? ' done' : '') + '">' +
    '<button class="tick sm' + (t.done ? ' on' : '') + '" data-act="toggle-task" data-id="' + t.id + '" aria-label="' + esc(t.title) + '">' + I.check + '</button>' +
    '<div class="body" data-act="task-sheet" data-id="' + t.id + '"><div class="title">' + esc(t.title) + '</div>' +
    '<div class="sub"><span class="chip p-' + t.priority + '"><i class="dot"></i>' + prioLabel(t.priority) + '</span>' +
    dateChip + (late ? '<span class="late">متأخرة</span>' : '') + '</div></div>' +
    '</div>';
}
function secHead(title, count) {
  return '<div class="sec-head"><h2>' + title + '</h2>' + (count != null ? '<span class="count num">' + ar(count) + '</span>' : '') + '</div>';
}

/* ---------------- topbar / tabbar ---------------- */
function topbar() {
  const t = new Date();
  const dateLine = WD[t.getDay()] + ' ' + ar(t.getDate()) + ' ' + MONTHS[t.getMonth()];
  const map = {
    home: '<div class="brand"><b>أيامي</b><span class="num">' + dateLine + '</span></div><div class="spacer"></div>' +
      '<button class="iconbtn" data-act="settings" aria-label="إعدادات">' + I.gear + '</button>',
    habits: '<div><div class="page-title">عادات</div><div class="page-sub num">' + ar(habitsDoneOn(todayISO())) + ' من ' + ar(DB.habits.length) + '</div></div><div class="spacer"></div>' +
      '<button class="iconbtn gold" data-act="new-habit" aria-label="عادة جديدة">' + I.plus + '</button>',
    tasks: '<div><div class="page-title">مهام</div><div class="page-sub num">' + ar(DB.tasks.filter(x => !x.done).length) + ' مفتوحة</div></div><div class="spacer"></div>' +
      '<button class="iconbtn gold" data-act="new-task" aria-label="مهمة جديدة">' + I.plus + '</button>',
    goals: '<div><div class="page-title">أهداف</div><div class="page-sub num">' + ar(DB.goals.length) + ' ' + goalWord(DB.goals.length) + '</div></div><div class="spacer"></div>' +
      '<button class="iconbtn gold" data-act="new-goal" aria-label="هدف جديد">' + I.plus + '</button>',
    money: '<div><div class="page-title">فلوس</div><div class="page-sub num">' + MONTHS[new Date().getMonth()] + '</div></div><div class="spacer"></div>' +
      '<button class="iconbtn gold" data-act="new-money" aria-label="حركة جديدة">' + I.plus + '</button>',
  };
  return map[S.route] || map.home;
}
const TABS = [
  { r: 'home', t: 'الرئيسية', i: 'home' },
  { r: 'habits', t: 'عادات', i: 'habits' },
  { r: 'tasks', t: 'مهام', i: 'tasks' },
  { r: 'goals', t: 'أهداف', i: 'goals' },
  { r: 'money', t: 'فلوس', i: 'money' },
];
function tabbar() {
  return TABS.map(x => '<a href="#/' + x.r + '" class="' + (S.route === x.r ? 'on' : '') + '">' + I[x.i] + '<span>' + x.t + '</span></a>').join('');
}

/* ---------------- home ---------------- */
function monthEmpty() { const p = todayISO().slice(0, 7); return !DB.money.some(e => e.date.slice(0, 7) === p); }
function homeView() {
  const t = todayISO();
  const done = habitsDoneOn(t), total = DB.habits.length;
  const dueToday = tasksDueOn(t).length, late = tasksOverdue().length;
  const mm = monthMoney(0);
  const openTasks = DB.tasks.filter(x => !x.done && x.due === t).slice(0, 4);
  const goals = DB.goals.slice(0, 2);
  let html = '';

  html += '<div class="glass hero card">' +
    '<div class="hero-top"><span class="lbl">النهاردة</span><span class="day num">' + WD[new Date().getDay()] + '</span></div>' +
    '<div class="hero-body">' + ring(done, total) +
    '<div class="stats">' +
    '<div class="stat"><span class="k">' + I.habits + 'عادات</span><span class="v num">' + ar(done) + '<small>من ' + ar(total) + '</small></span></div>' +
    '<div class="stat"><span class="k">' + I.tasks + 'مهام</span><span class="v num">' + ar(dueToday + late) + '</span></div>' +
    '<div class="stat"><span class="k">' + I.wallet + 'الشهر ده</span>' + (monthEmpty() ? '<span class="v num">—</span>' : '<span class="v num ' + (mm.net >= 0 ? 'pos' : 'neg') + '">' + num(mm.net) + '<small>ج.م</small></span>') + '</div>' +
    '</div></div></div>';

  html += secHead('عادات النهاردة', done + '/' + total);
  html += '<div class="glass card"><div class="rows">' + (DB.habits.length ? DB.habits.map(habitRow).join('') : '<div class="empty">مفيش عادات</div>') + '</div></div>';

  html += secHead('مهام النهاردة', dueToday + late);
  const todayAll = DB.tasks.filter(x => x.due === t);
  const tasksEmpty = todayAll.length ? 'خلصت النهاردة' : 'مفيش مهام النهاردة';
  html += '<div class="glass card"><div class="rows">' + (openTasks.length ? openTasks.map(taskRow).join('') : '<div class="empty">' + tasksEmpty + '</div>') + '</div></div>';

  if (goals.length) {
    html += secHead('أهداف');
    html += '<div class="glass card">' + goals.map(g => {
      const pct = clamp(g.target ? (g.current / g.target) * 100 : 0, 0, 100);
      return '<div style="padding:8px 0">' +
        '<div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:8px">' +
        '<span style="font-size:15.5px;font-weight:600">' + esc(g.title) + '</span>' +
        '<span class="num" style="font-size:12.5px;font-weight:600;color:rgba(246,243,236,.5)">' + ar(Math.round(pct)) + '٪</span></div>' +
        '<div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div></div>';
    }).join('') + '</div>';
  }
  return html;
}

/* ---------------- habits ---------------- */
function monthGridHTML(off, pick) {
  const md = monthDays(off), t = todayISO();
  let cells = '';
  for (let i = 0; i < md.lead; i++) cells += '<div class="cell pad"></div>';
  for (let d = 1; d <= md.days; d++) {
    const ds = md.y + '-' + pad(md.m + 1) + '-' + pad(d);
    const r = pick ? (pick(ds) ? 1 : 0) : ratioOn(ds);
    let cls = 'cell';
    if (ds > t) cls += ' future';
    else if (r > 0) cls += ' l' + (r >= 0.99 ? 4 : r >= 0.67 ? 3 : r >= 0.34 ? 2 : 1);
    if (ds === t) cls += ' today';
    cells += '<div class="' + cls + ' num">' + ar(d) + '</div>';
  }
  return '<div class="wd">' + WEEK_ORDER.map(i => '<span>' + WD_SHORT[i] + '</span>').join('') + '</div>' +
    '<div class="grid7">' + cells + '</div>';
}
function monthHead(off) {
  const md = monthDays(off);
  return '<div class="month"><b class="num">' + md.label + '</b><div class="nav">' +
    '<button data-act="month" data-d="-1" aria-label="الشهر اللي فات">' + I.chevR + '</button>' +
    '<button data-act="month" data-d="1" aria-label="الشهر الجاي">' + I.chevL + '</button>' +
    '</div></div>';
}
function habitsView() {
  const t = todayISO(), done = habitsDoneOn(t), total = DB.habits.length;
  let monthDone = 0, elapsed = 0;
  const md = monthDays(S.mOffset);
  for (let d = 1; d <= md.days; d++) {
    const ds = md.y + '-' + pad(md.m + 1) + '-' + pad(d);
    if (ds <= t) { monthDone += habitsDoneOn(ds); elapsed++; }
  }
  const monthMax = elapsed * DB.habits.length;
  let html = '<div class="glass card">' + monthHead(S.mOffset) + monthGridHTML(S.mOffset) +
    '<div class="legend"><span>أقل</span><i class="cell l1" style="aspect-ratio:auto;width:9px;height:9px;border-radius:3px"></i>' +
    '<i style="width:9px;height:9px;border-radius:3px;background:rgba(230,195,133,.33);display:block"></i>' +
    '<i style="width:9px;height:9px;border-radius:3px;background:rgba(230,195,133,.52);display:block"></i>' +
    '<i style="width:9px;height:9px;border-radius:3px;background:linear-gradient(160deg,#F3DFB4,#DDB871);display:block"></i><span>أكتر</span>' +
    '<span style="margin-inline-start:auto;color:rgba(246,243,236,.45)">إجمالي <span class="num" style="color:rgba(246,243,236,.62)">' + ar(monthDone) + '</span> من <span class="num" style="color:rgba(246,243,236,.62)">' + ar(monthMax) + '</span></span></div></div>';

  html += secHead('العادات', total);
  html += '<div class="glass card"><div class="rows">' + (DB.habits.length ? DB.habits.map(habitRow).join('') : '<div class="empty">مفيش عادات</div>') + '</div></div>';
  return html;
}

/* ---------------- shared bits ---------------- */
function dayLabel(d) {
  if (!d) return '';
  const t = todayISO();
  if (d === t) return 'النهاردة';
  if (d === addDays(t, 1)) return 'بكرة';
  if (d === addDays(t, -1)) return 'امبارح';
  const dd = parseISO(d);
  const y = dd.getFullYear() === new Date().getFullYear() ? '' : ' ' + ar(dd.getFullYear());
  return ar(dd.getDate()) + ' ' + MONTHS[dd.getMonth()] + y;
}
function statRow(items) {
  return '<div class="statrow">' + items.map(x =>
    '<div class="cellstat"><span>' + x[0] + '</span><b class="num' + (x[2] ? ' ' + x[2] : '') + '">' + x[1] + '</b></div>').join('') + '</div>';
}

/* ---------------- tasks ---------------- */
function tasksView() {
  const t = todayISO();
  const todayAll = DB.tasks.filter(x => x.due === t);
  const doneToday = todayAll.filter(x => x.done).length;
  const late = tasksOverdue();
  const open = DB.tasks.filter(x => !x.done).length;
  const pct = todayAll.length ? (doneToday / todayAll.length) * 100 : 0;
  const tabs = [['today', 'النهاردة'], ['late', 'متأخرة'], ['next', 'جاي'], ['done', 'خلصت']];

  let html = '<div class="glass card">' +
    statRow([['النهاردة', ar(doneToday) + '/' + ar(todayAll.length)], ['متأخرة', ar(late.length), late.length ? 'late' : ''], ['مفتوحة', ar(open)]]) +
    '<div class="bar" style="margin-top:12px"><i style="width:' + pct.toFixed(1) + '%"></i></div></div>';

  html += '<div class="seg">' + tabs.map(x =>
    '<button data-act="task-tab" data-v="' + x[0] + '" class="' + (S.taskTab === x[0] ? 'on' : '') + '">' + x[1] +
    (x[0] === 'late' && late.length ? ' <span class="num">' + ar(late.length) + '</span>' : '') + '</button>').join('') + '</div>';

  if (S.taskTab === 'today') {
    const list = todayAll.slice().sort((a, b) => (a.done - b.done) || (a.priority === 'high' ? -1 : 1));
    html += '<div class="glass card"><div class="rows">' + (list.length ? list.map(x => taskRow(x)).join('') : '<div class="empty">مفيش مهام النهاردة</div>') + '</div></div>';
  } else if (S.taskTab === 'late') {
    const list = late.slice().sort((a, b) => a.due < b.due ? -1 : 1);
    html += '<div class="glass card"><div class="rows">' + (list.length ? list.map(x => taskRow(x, true)).join('') : '<div class="empty">مفيش متأخرات</div>') + '</div></div>';
  } else if (S.taskTab === 'next') {
    const list = tasksLater().sort((a, b) => a.due < b.due ? -1 : 1);
    if (!list.length) html += '<div class="glass card"><div class="empty">مفيش جاي</div></div>';
    else {
      const groups = {};
      list.forEach(x => { (groups[x.due] = groups[x.due] || []).push(x); });
      html += Object.keys(groups).sort().map(d =>
        secHead(dayLabel(d), groups[d].length) +
        '<div class="glass card"><div class="rows">' + groups[d].map(x => taskRow(x)).join('') + '</div></div>').join('');
    }
  } else {
    const list = DB.tasks.filter(x => x.done).sort((a, b) => (b.doneAt || '') < (a.doneAt || '') ? -1 : 1).slice(0, 50);
    html += '<div class="glass card"><div class="rows">' + (list.length ? list.map(x => taskRow(x, true)).join('') : '<div class="empty">مفيش حاجة خلصت</div>') + '</div></div>';
  }
  return html;
}

/* ---------------- goals ---------------- */
function goalPct(g) { return clamp(g.target ? (g.current / g.target) * 100 : 0, 0, 100); }
function goalCard(g) {
  const pct = goalPct(g);
  const left = Math.max(0, g.target - g.current);
  const days = g.due ? diffDays(g.due, todayISO()) : null;
  const status = pct >= 100 ? 'خلص' : days === null ? '' : days < 0 ? 'متأخر ' + ar(-days) + ' يوم' : days === 0 ? 'النهاردة' : 'باقي ' + ar(days) + ' يوم';
  return '<div class="glass card" data-act="goal-sheet" data-id="' + g.id + '">' +
    '<div class="goal-top"><div class="goal-title">' + esc(g.title) + '</div>' +
    '<span class="goal-pct num">' + ar(Math.round(pct)) + '٪</span></div>' +
    '<div class="bar" style="margin:12px 0 10px"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
    '<div class="goal-meta"><span class="num">' + num(g.current) + ' من ' + num(g.target) + '</span>' +
    '<span class="num">' + (pct >= 100 ? 'تم' : 'باقي ' + num(left)) + '</span></div>' +
    '<div class="goal-foot">' +
    '<span class="chip">' + I.cal + (g.due ? dayLabel(g.due) + ' ' + ar(parseISO(g.due).getFullYear()) : '—') + '</span>' +
    (status ? '<span class="chip' + (days < 0 ? ' p-high' : '') + '">' + status + '</span>' : '') +
    '</div></div>';
}
function goalWord(n) { return n === 1 ? 'هدف' : n === 2 ? 'هدفين' : 'أهداف'; }
function goalsView() {
  if (!DB.goals.length) return '<div class="glass card"><div class="empty">مفيش أهداف</div></div>';
  const avg = Math.round(DB.goals.reduce((s, g) => s + goalPct(g), 0) / DB.goals.length);
  const sorted = DB.goals.slice().sort((a, b) => (a.due || '9999-12-31') < (b.due || '9999-12-31') ? -1 : 1);
  const next = sorted.find(g => g.due && g.due >= todayISO());
  const done = DB.goals.filter(g => goalPct(g) >= 100).length;
  let html = '<div class="glass card">' +
    statRow([['الأهداف', ar(DB.goals.length)], ['متوسط التقدم', ar(avg) + '٪'], ['خلص', ar(done) + '/' + ar(DB.goals.length)]]) +
    '<div class="bar" style="margin-top:12px"><i style="width:' + avg + '%"></i></div>' +
    (next ? '<div class="goal-foot" style="margin-top:10px"><span class="chip">' + I.cal + 'أقرب تاريخ ' + dayLabel(next.due) + '</span></div>' : '') +
    '</div>';
  return html + sorted.map(goalCard).join('');
}

/* ---------------- money ---------------- */
const CATS = {
  out: ['أكل', 'مواصلات', 'بيت', 'نت', 'صحة', 'تعليم', 'لبس', 'ترفيه', 'ديون', 'تاني'],
  in: ['الشغل', 'فريلانس', 'بيع', 'هدية', 'تاني'],
};
function moneyView() {
  const mm = monthMoney(S.mOffset);
  const md = monthDays(S.mOffset);
  const pre = md.y + '-' + pad(md.m + 1);
  const list = DB.money.filter(e => e.date.slice(0, 7) === pre).sort((a, b) => a.date < b.date ? 1 : -1);

  const none = !list.length;
  const cell = (lbl, v, cls) => none ? [lbl, '—', ''] : [lbl, v, cls];
  let html = '<div class="glass hero card">' + monthHead(S.mOffset) +
    statRow([cell('دخل', num(mm.inc), 'pos'), cell('مصروف', num(mm.out), 'neg'), cell('الصافي', num(mm.net), mm.net >= 0 ? 'pos' : 'neg')]) + '</div>';

  const cats = {};
  list.filter(e => e.type === 'out').forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + (+e.amount); });
  const arr = Object.keys(cats).map(k => [k, cats[k]]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (arr.length) {
    const max = arr[0][1], tot = mm.out || 1;
    html += '<div class="glass card"><div class="card-head"><span>المصروف بالتصنيف</span><span class="num">' + num(mm.out) + '</span></div>' +
      arr.map(c => '<div class="catrow"><span class="name">' + esc(c[0]) + '</span>' +
        '<span class="minibar"><i style="width:' + ((c[1] / max) * 100).toFixed(1) + '%"></i></span>' +
        '<span class="amt num">' + num(c[1]) + ' <em>' + ar(Math.round((c[1] / tot) * 100)) + '٪</em></span></div>').join('') + '</div>';
  }

  if (!list.length) return html + '<div class="glass card"><div class="empty">مفيش حركات الشهر ده</div></div>';

  let last = '';
  html += '<div class="glass card"><div class="rows">' + list.map(e => {
    const dd = parseISO(e.date);
    const head = e.date !== last ? (last = e.date, dayLabel(e.date)) : '';
    return (head ? '<div class="ghead num">' + head + '</div>' : '') +
      '<div class="row" data-act="money-sheet" data-id="' + e.id + '">' +
      '<div class="body"><div class="title">' + esc(e.cat) + '</div>' +
      '<div class="sub">' + (e.note ? esc(e.note) : (e.type === 'in' ? 'دخل' : 'مصروف')) + '</div></div>' +
      '<span class="num ' + (e.type === 'in' ? 'pos' : 'neg') + '" dir="ltr" style="font-size:16px;font-weight:700">' +
      (e.type === 'in' ? '+' : '−') + num(e.amount) + '</span></div>';
  }).join('') + '</div></div>';
  return html;
}

/* ---------------- sheets ---------------- */
const sheetRoot = () => document.getElementById('sheetRoot');
function openSheet(inner) {
  const r = sheetRoot();
  r.innerHTML = '<div class="scrim" data-act="close-sheet"></div><div class="panel"><div class="grab"></div>' + inner + '</div>';
  r.classList.add('open');
  r.setAttribute('aria-hidden', 'false');
}
function closeSheet() {
  const r = sheetRoot();
  r.classList.remove('open');
  r.setAttribute('aria-hidden', 'true');
  setTimeout(() => { if (!r.classList.contains('open')) r.innerHTML = ''; }, 300);
}
function val(id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; }

function habitSheet(h) {
  const st = streakOf(h), done = doneOn(h, todayISO());
  const total = Object.keys(h.done || {}).length;
  openSheet('<h3>' + esc(h.name) + '</h3>' +
    '<div class="glass card" style="padding:14px;margin-bottom:14px">' +
    '<div class="month"><b class="num">' + monthDays(0).label + '</b><span class="streak num">' + I.flame + ar(st) + '</span></div>' +
    monthGridHTML(0, ds => doneOn(h, ds)) + '</div>' +
    '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;color:rgba(246,243,236,.5);margin-bottom:16px">' +
    '<span class="num">الشهر: ' + ar(total) + '</span><span class="num">السلسلة: ' + ar(st) + '</span></div>' +
    '<button class="btn gold" data-act="toggle-habit" data-id="' + h.id + '">' + (done ? 'شيل علامة النهاردة' : 'علّم النهاردة') + '</button>' +
    '<div class="actions" style="margin-top:10px"><button class="btn danger" data-act="del-habit" data-id="' + h.id + '">حذف العادة</button></div>');
}

function newHabitSheet() {
  openSheet('<h3>عادة جديدة</h3><div class="field"><label>الاسم</label><input id="hName" placeholder="مثال: قراءة ٢٠ صفحة" maxlength="40"></div>' +
    '<button class="btn gold" data-act="save-habit">حفظ</button>');
}

function newTaskSheet(t) {
  const editing = !!t;
  const due = editing ? (t.due || todayISO()) : todayISO();
  const p = editing ? t.priority : 'med';
  openSheet('<h3>' + (editing ? 'تعديل مهمة' : 'مهمة جديدة') + '</h3>' +
    '<div class="field"><label>المهمة</label><input id="tName" maxlength="70" placeholder="اكتب المهمة" value="' + (editing ? esc(t.title) : '') + '"></div>' +
    '<div class="field"><label>الأولوية</label><div class="seg" id="tPrio">' +
    ['high', 'med', 'low'].map(k => '<button data-pick="' + k + '" class="' + (p === k ? 'on' : '') + '">' + prioLabel(k) + '</button>').join('') + '</div></div>' +
    '<div class="field"><label>الميعاد</label><input id="tDue" type="date" value="' + due + '"></div>' +
    '<button class="btn gold" data-act="save-task" data-id="' + (editing ? t.id : '') + '">حفظ</button>' +
    (editing ? '<div class="actions" style="margin-top:10px"><button class="btn danger" data-act="del-task" data-id="' + t.id + '">حذف</button></div>' : ''));
}

function newGoalSheet(g) {
  const editing = !!g;
  openSheet('<h3>' + (editing ? 'تعديل هدف' : 'هدف جديد') + '</h3>' +
    '<div class="field"><label>الهدف</label><input id="gName" maxlength="50" placeholder="مثال: توفير ٥٠ ألف" value="' + (editing ? esc(g.title) : '') + '"></div>' +
    '<div class="pair"><div class="field"><label>الرقم الحالي</label><input id="gCur" type="number" inputmode="decimal" value="' + (editing ? g.current : '') + '"></div>' +
    '<div class="field"><label>المطلوب</label><input id="gTarget" type="number" inputmode="decimal" value="' + (editing ? g.target : '') + '"></div></div>' +
    '<div class="field"><label>تاريخ الهدف</label><input id="gDue" type="date" value="' + (editing ? g.due || '' : addDays(todayISO(), 90)) + '"></div>' +
    '<button class="btn gold" data-act="save-goal" data-id="' + (editing ? g.id : '') + '">حفظ</button>' +
    (editing ? '<div class="actions" style="margin-top:10px"><button class="btn danger" data-act="del-goal" data-id="' + g.id + '">حذف</button></div>' : ''));
}

function newMoneySheet(e) {
  const editing = !!e;
  const type = editing ? e.type : 'out';
  const cats = CATS[type];
  openSheet('<h3>' + (editing ? 'تعديل حركة' : 'حركة جديدة') + '</h3>' +
    '<div class="field"><label>النوع</label><div class="seg" id="mType">' +
    '<button data-pick="out" class="' + (type === 'out' ? 'on' : '') + '">مصروف</button>' +
    '<button data-pick="in" class="' + (type === 'in' ? 'on' : '') + '">دخل</button></div></div>' +
    '<div class="field"><label>المبلغ</label><input id="mAmount" type="number" inputmode="decimal" placeholder="0" value="' + (editing ? e.amount : '') + '"></div>' +
    '<div class="field"><label>التصنيف</label><select id="mCat">' + cats.map(c => '<option' + (editing && e.cat === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></div>' +
    '<div class="field"><label>التاريخ</label><input id="mDate" type="date" value="' + (editing ? e.date : todayISO()) + '"></div>' +
    '<button class="btn gold" data-act="save-money" data-id="' + (editing ? e.id : '') + '">حفظ</button>' +
    (editing ? '<div class="actions" style="margin-top:10px"><button class="btn danger" data-act="del-money" data-id="' + e.id + '">حذف</button></div>' : ''));
}

function settingsSheet() {
  openSheet('<h3>إعدادات</h3><div class="sheet-list">' +
    '<button data-act="export">' + I.down + '<span>تصدير البيانات</span><span class="hint num">JSON</span></button>' +
    '<button data-act="import">' + I.up + '<span>استيراد البيانات</span></button>' +
    '<button data-act="clear" class="del">' + I.trash + '<span>مسح كل البيانات</span></button>' +
    '</div><div class="footnote num">أيامي · نسخة ١ · البيانات على الجهاز</div>');
}

/* ---------------- data ops ---------------- */
function toggleHabit(id) {
  const h = DB.habits.find(x => x.id === id); if (!h) return;
  const d = todayISO(); h.done = h.done || {};
  if (h.done[d]) delete h.done[d]; else h.done[d] = 1;
  save(); render();
}
function toggleTask(id) {
  const t = DB.tasks.find(x => x.id === id); if (!t) return;
  t.done = !t.done; t.doneAt = t.done ? todayISO() : null;
  save(); render();
}
function saveHabit() {
  const n = val('hName'); if (!n) return;
  DB.habits.push({ id: uid(), name: n, createdAt: todayISO(), done: {} });
  save(); closeSheet(); render();
}
function saveTask(id) {
  const n = val('tName'); if (!n) return;
  const p = (document.querySelector('#tPrio .on') || {}).dataset ? document.querySelector('#tPrio .on').dataset.pick : 'med';
  const due = val('tDue') || todayISO();
  if (id) { const t = DB.tasks.find(x => x.id === id); if (t) { t.title = n; t.priority = p; t.due = due; } }
  else DB.tasks.push({ id: uid(), title: n, priority: p, due, done: false });
  save(); closeSheet(); render();
}
function saveGoal(id) {
  const n = val('gName'); if (!n) return;
  const cur = parseFloat(val('gCur')) || 0, target = parseFloat(val('gTarget')) || 0, due = val('gDue') || '';
  if (id) { const g = DB.goals.find(x => x.id === id); if (g) { g.title = n; g.current = cur; g.target = target; g.due = due; } }
  else DB.goals.push({ id: uid(), title: n, current: cur, target, due });
  save(); closeSheet(); render();
}
function saveMoney(id) {
  const amt = parseFloat(val('mAmount')); if (!amt) return;
  const type = (document.querySelector('#mType .on') || {}).dataset ? document.querySelector('#mType .on').dataset.pick : 'out';
  const cat = val('mCat'), date = val('mDate') || todayISO();
  if (id) { const e = DB.money.find(x => x.id === id); if (e) { e.amount = amt; e.type = type; e.cat = cat; e.date = date; } }
  else DB.money.push({ id: uid(), type, amount: amt, cat, date, note: '' });
  save(); closeSheet(); render();
}
function exportData() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'ayyami-' + todayISO() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------------- interaction ---------------- */
document.addEventListener('click', e => {
  const pick = e.target.closest('[data-pick]');
  if (pick) {
    const seg = pick.parentElement;
    seg.querySelectorAll('[data-pick]').forEach(b => b.classList.toggle('on', b === pick));
    if (seg.id === 'mType') {
      const t = pick.dataset.pick, sel = document.getElementById('mCat');
      if (sel) sel.innerHTML = CATS[t].map(c => '<option>' + c + '</option>').join('');
    }
    return;
  }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act, id = el.dataset.id;
  switch (act) {
    case 'toggle-habit':
      toggleHabit(id);
      if (sheetRoot().classList.contains('open')) closeSheet();
      break;
    case 'toggle-task': toggleTask(id); break;
    case 'habit-sheet': { const h = DB.habits.find(x => x.id === id); if (h) habitSheet(h); break; }
    case 'task-sheet': { const t = DB.tasks.find(x => x.id === id); if (t) newTaskSheet(t); break; }
    case 'goal-sheet': { const g = DB.goals.find(x => x.id === id); if (g) newGoalSheet(g); break; }
    case 'money-sheet': { const e2 = DB.money.find(x => x.id === id); if (e2) newMoneySheet(e2); break; }
    case 'new-habit': newHabitSheet(); break;
    case 'new-task': newTaskSheet(null); break;
    case 'new-goal': newGoalSheet(null); break;
    case 'new-money': newMoneySheet(null); break;
    case 'save-habit': saveHabit(); break;
    case 'save-task': saveTask(id); break;
    case 'save-goal': saveGoal(id); break;
    case 'save-money': saveMoney(id); break;
    case 'del-habit': DB.habits = DB.habits.filter(x => x.id !== id); save(); closeSheet(); render(); break;
    case 'del-task': DB.tasks = DB.tasks.filter(x => x.id !== id); save(); closeSheet(); render(); break;
    case 'del-goal': DB.goals = DB.goals.filter(x => x.id !== id); save(); closeSheet(); render(); break;
    case 'del-money': DB.money = DB.money.filter(x => x.id !== id); save(); closeSheet(); render(); break;
    case 'month': S.mOffset += parseInt(el.dataset.d, 10); render(); break;
    case 'task-tab': S.taskTab = el.dataset.v; render(); break;
    case 'settings': settingsSheet(); break;
    case 'close-sheet': closeSheet(); break;
    case 'export': exportData(); break;
    case 'import': document.getElementById('importFile').click(); break;
    case 'clear':
      if (S.confirmClear) { DB = { v: 1, seedV: SEED_V, habits: [], tasks: [], goals: [], money: [] }; save(); S.confirmClear = false; closeSheet(); render(); }
      else { S.confirmClear = true; el.querySelector('span').textContent = 'اضغط تاني للتأكيد'; el.classList.add('armed'); }
      break;
  }
});

document.getElementById('importFile').addEventListener('change', ev => {
  const f = ev.target.files && ev.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      if (!d || d.v !== 1 || !Array.isArray(d.habits)) throw new Error('bad file');
      DB = { v: 1, seedV: SEED_V, habits: d.habits || [], tasks: d.tasks || [], goals: d.goals || [], money: d.money || [] };
      save(); closeSheet(); render();
    } catch (err) { alert('الملف مش صالح'); }
  };
  rd.readAsText(f);
  ev.target.value = '';
});

/* ---------------- router / boot ---------------- */
const views = { home: homeView, habits: habitsView, tasks: tasksView, goals: goalsView, money: moneyView };
function routeFromHash() {
  const h = (location.hash || '').replace(/^#\/?/, '');
  return views[h] ? h : 'home';
}
function render() {
  const y = window.scrollY;
  document.getElementById('topbar').innerHTML = topbar();
  document.getElementById('view').innerHTML = views[S.route]();
  document.getElementById('tabbar').innerHTML = tabbar();
  window.scrollTo(0, y);
}
window.addEventListener('hashchange', () => {
  const r = routeFromHash();
  if (r !== S.route) { S.route = r; window.scrollTo(0, 0); }
  render();
});

const themeParam = (new URLSearchParams(location.search).get('theme') || 'warm').toLowerCase();
document.documentElement.dataset.theme = themeParam === 'cool' ? 'cool' : 'warm';

DB = load();
S = { route: routeFromHash(), mOffset: 0, taskTab: 'today', confirmClear: false };
render();

if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
