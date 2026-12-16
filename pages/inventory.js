/* Warehouse inventory: stock list + team edits. */
/* ================= warehouse inventory (doc 'inv'): seed from the 15.12.26 count (by bag) + team edits ================= */
const INV_KEY = "penguin-inv";
const INV_SITES = ["לה דוז", "מונטגנברה", "פליין / אבוריאז", "לה פלאן", "לז ארק"];
/* 15.12.26: full warehouse count by Ben, organized by numbered bag (category = bag), plus the equipment brought from Israel kept apart. Older edits saved before it are ignored. */
const INV_COUNT_AT = Date.UTC(2026, 11, 16, 8, 0);
const INV_CATS = [["שקית לה דוז 1", "שייכת לאתר לה דוז"], ["שקית ציוד 1", ""], ["שקית ציוד 3", ""], ["שק 3 – ורוד כחול", ""], ["שק 4 – קרוע", ""], ["שק 5 – כחול ירוק", ""], ["שק 6 – כחול אדום", ""], ["מחוץ לשקים", ""], ["ציוד מהארץ", "הובא מהארץ (10.11) · בנפרד מהספירה"]];
/* row: [name, qty, note, site, k] — k joins rows of the same item across bags for the "to complete" list */
const INV_SEED = (() => {
  const LD = "לה דוז";
  const L = [
    ["שקית לה דוז 1", [["תיקי טלפון", 44, "", LD], ["שלטי אוטובוס לה דוז", 10, "", LD], ["שלט WELCOME", 1, "", LD], ["תעודות קייטנה", 12, "", LD], ["שלט WELCOME קטן", 4, "", LD], ["פולדר", 2, "", LD], ["באפים", 30, "3 חבילות", LD]]],
    ["שקית ציוד 1", [["דיו למדפסת", "יש"], ["שלט WELCOME קטן", 5], ["פולדר קשיח", 3, "", "", "fold"], ["דפי מדבקות פינגווין", 15], ["חולצת פינגווין שחורה", 1], ["חולצת פינגווין לבנה", 1], ["באפים", 10], ["עכבר למחשב", 1], ["מטען למחשב", 1], ["שדכן", 1], ["מספריים", 1], ["שלט ברוכים הבאים גדול", 1], ["כרטיסי החלמה מהירה", 200, "", "", "heal"], ["דגל פינגווין", 1, "", "", "flag"], ["כיסויי גוגלס", 12]]],
    ["שקית ציוד 3", [["דגלי פינגווין", 2, "", "", "flag"], ["שלט WELCOME קטן", 6], ["ניילוניות", 10], ["סלוטייפ", 1], ["באפים", "21 חבילות"], ["תיקי טלפון", 30], ["כיסויי גוגלס", 6], ["דיו", "יש"]]],
    ["שק 3 – ורוד כחול", [["באפים", 460]]],
    ["שק 4 – קרוע", [["פתקי פורים", 20, "", "", "purim"], ["תעודות קייטנה", 30], ["דגלי פינגווין רגילים", 2, "", "", "flag"], ["באפים", 860]]],
    ["שק 5 – כחול ירוק", [["כיסויי גוגלס", 45], ["תיקי טלפון", 55]]],
    ["שק 6 – כחול אדום", [["כיסויי גוגלס", 319], ["באפים", 110]]],
    ["מחוץ לשקים", [["מעטפות", 2545, "3 שקיות", "", "env"], ["מזוודות גדולות", 2]]],
    ["ציוד מהארץ", [["באפים", 1210], ["מעטפות", 160, "", "", "env"], ["פתקי פורים", 85, "", "", "purim"], ["פתקי יום הולדת", 36, "", "", "bday"], ["פתקי החלמה מהירה", 100, "", "", "heal"], ["פתקי חנוכה", 50, "", "", "hanuka"], ["שלטי WELCOME פינגווין", 6], ["פולדרים קשיחים", 4, "", "", "fold"], ["דגלים קטנים", 4], ["מדבקות פינגווין", 24]]]
  ];
  const o = {}; let i = 0;
  L.forEach(([cat, rows]) => rows.forEach(([n, q, note, site, k]) => { i++; o['b' + String(i).padStart(2, '0')] = { cat, n, q: q === undefined ? '' : String(q), note: note || '', site: site || '', k: k || '', at: i }; }));
  return o;
})();
/* required stock for Val Thorens + Les Menuires, from the company sheet "ציוד לפי אתר – עונת סקי 2027" (4.11.26) */
const INV_NEED = [["env", "מעטפות", 616], ["purim", "פתקי פורים", 170], ["bday", "פתקי יום הולדת", 84], ["heal", "פתקי החלמה מהירה", 173], ["hanuka", "פתקי חנוכה", 123], ["flag", "דגל פינגווין", 6], ["drop", "דגלי טיפה", 1], ["fold", "פולדרים", 4], ["menorah", "חנוכייה + נרות", 3]];
let invFilter = 'all', invPending = false, invEditWas = null;
function invAll(){
  const st = tstore(INV_KEY), o = {};
  Object.keys(INV_SEED).forEach(id => { if (!(st[id] && st[id].gone)) o[id] = Object.assign({}, INV_SEED[id], st[id] || {}); });
  Object.keys(st).forEach(id => { if (!INV_SEED[id] && st[id] && st[id].n && (st[id].at || 0) > INV_COUNT_AT) o[id] = st[id]; });
  return o;
}
function invSave(id, patch){ const st = tstore(INV_KEY); st[id] = Object.assign({}, st[id], patch); tsave(INV_KEY, st); }
const invNum = q => /^\d+$/.test(String(q || '').trim());
const invHave = q => { const m = String(q || '').replace(/,/g, '').match(/\d+/); return m ? +m[0] : NaN; };
/* stock of one need key = sum over our rows (not other sites' bags) */
const invStock = (all, k) => Object.values(all).filter(x => x.k === k && !x.site).reduce((t, x) => t + (invHave(x.q) || 0), 0);
const invSites = all => [...new Set(INV_SITES.concat(Object.values(all).map(x => x.site).filter(Boolean)))];
function invDate(t){ if (!t) return ''; const d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1); }
function renderInv(){
  const host = document.getElementById('invGrid'), hand = document.getElementById('invHand'); if (!host) return;
  const view = document.getElementById('view-inv');
  if (view.contains(document.activeElement) && document.activeElement.matches('input[type=text], select')) { invPending = true; return; }
  invPending = false; invEditWas = PG_EDIT;
  const all = invAll(), ids = Object.keys(all).sort((a, b) => (all[a].at || 0) - (all[b].at || 0));
  const dis = PG_EDIT ? '' : ' disabled', sites = invSites(all);
  const q = (document.getElementById('invQ').value || '').trim().toLowerCase();
  const hit = x => !q || (x.n + ' ' + x.note + ' ' + x.site + ' ' + (x.hoNote || '')).toLowerCase().includes(q);
  const others = ids.filter(id => all[id].site), left = others.filter(id => !all[id].ho).length;
  const pill = document.getElementById('tabInv'); if (pill) pill.textContent = left;
  document.getElementById('invHo').textContent = left;
  document.getElementById('invHoTot').textContent = 'להעביר לאתרים אחרים, מתוך ' + others.length;
  document.getElementById('invBar').style.width = (others.length ? (others.length - left) / others.length * 100 : 0) + '%';
  const f = document.getElementById('invF');
  f.innerHTML = [['all', 'הכל'], ['ours', 'שלנו'], ['others', 'אתרים אחרים']].map(([v, l]) => `<button type="button" data-f="${v}" aria-pressed="${invFilter === v}">${l}</button>`).join('');
  /* to complete: required stock (company sheet) minus what is in the warehouse */
  const sh = INV_NEED.map(([k, n, need]) => ({ n, need, have: invStock(all, k) })).filter(x => x.have < x.need && (!q || x.n.toLowerCase().includes(q)));
  const shHtml = sh.length && invFilter !== 'others' ? `<section class="inv-need"><h3>להשלים</h3><div class="inv-nl">${sh.map(x => `<div class="inv-ni"><b>${esc(x.n)}</b><span>חסר <em>${x.need - x.have}</em> · יש ${x.have} מתוך ${x.need}</span></div>`).join('')}</div></section>` : '';
  /* handover: items of other sites, one card per site */
  const hs = invFilter === 'ours' ? [] : sites.map(s => [s, others.filter(id => all[id].site === s && hit(all[id]))]).filter(([, l]) => l.length);
  hand.innerHTML = shHtml + (hs.length ? `<section class="inv-hand"><h3>להעביר לאתרים אחרים</h3><div class="inv-hg">${hs.map(([s, l]) => `<div class="inv-hc"><div class="inv-hh"><b>${esc(s)}</b><i>${l.filter(id => all[id].ho).length}/${l.length}</i></div>${l.map(id => { const x = all[id]; return `
    <div class="inv-hr${x.ho ? ' done' : ''}" data-iid="${esc(id)}">
      <label class="qs-chk"><input type="checkbox" class="inv-ho" aria-label="הועבר"${x.ho ? ' checked' : ''}${dis}><span></span></label>
      <div class="inv-hm"><div class="inv-hn">${esc(x.n)} <em>${esc(x.q)}</em>${x.ho && x.hoAt ? `<small>הועבר ${invDate(x.hoAt)}</small>` : ''}</div><input type="text" class="inv-hnote" aria-label="למי ומתי" placeholder="למי / מתי…" value="${esc(x.hoNote || '')}"${dis}></div>
    </div>`; }).join('')}</div>`).join('')}</div></section>` : '');
  /* stock by category */
  const cats = [...INV_CATS.map(c => c[0]), ...new Set(ids.map(id => all[id].cat).filter(c => !INV_CATS.some(k => k[0] === c)))];
  host.innerHTML = cats.map(cat => {
    const l = ids.filter(id => all[id].cat === cat && hit(all[id]) && (invFilter === 'all' || (invFilter === 'ours' ? !all[id].site : !!all[id].site)));
    if (!l.length && (q || invFilter !== 'all')) return '';
    const cn = (INV_CATS.find(c => c[0] === cat) || [])[1];
    return `<section class="inv-cat" data-cat="${esc(cat)}"><div class="inv-ch"><b>${esc(cat)}</b>${cn ? `<span>${esc(cn)}</span>` : ''}<i>${l.length}</i></div>
      ${l.map(id => { const x = all[id]; return `<div class="inv-r${x.site ? ' other' : ''}${x.ho ? ' gone' : ''}" data-iid="${esc(id)}">
        <div class="inv-n">${esc(x.n)}${x.site ? `<span class="inv-site">${esc(x.site)}${x.ho ? ' · הועבר' : ''}</span>` : ''}</div>
        <div class="inv-qty">${invNum(x.q) && PG_EDIT ? '<button type="button" class="inv-st" data-d="-1" aria-label="פחות">−</button>' : ''}<input type="text" class="inv-q1" aria-label="כמות" value="${esc(x.q)}" placeholder="—"${dis}>${invNum(x.q) && PG_EDIT ? '<button type="button" class="inv-st" data-d="1" aria-label="יותר">+</button>' : ''}</div>
        <input type="text" class="inv-note" aria-label="הערה" placeholder="הערה" value="${esc(x.note || '')}"${dis}>
        ${PG_EDIT ? '<button type="button" class="inv-del" aria-label="מחיקת פריט" title="מחיקה">×</button>' : ''}
      </div>`; }).join('')}
      ${PG_EDIT ? `<div class="inv-add"><input type="text" class="inv-an" placeholder="פריט חדש"><input type="text" class="inv-aq" placeholder="כמות"><button type="button" class="inv-ab">הוספה</button></div>` : ''}
    </section>`;
  }).join('') || '<p class="inv-none">לא נמצא</p>';
}
document.addEventListener('change', async e => {
  const t = e.target; if (!t.closest || !t.closest('#view-inv') || !PG_EDIT) return;
  const row = t.closest('[data-iid]'); if (!row) return;
  const id = row.dataset.iid;
  if (t.classList.contains('inv-ho')) { invSave(id, { ho: t.checked, hoAt: t.checked ? Date.now() : 0 }); renderInv(); return; }
  if (t.classList.contains('inv-hnote')) invSave(id, { hoNote: t.value.trim() });
  if (t.classList.contains('inv-q1')) invSave(id, { q: t.value.trim() });
  if (t.classList.contains('inv-note')) invSave(id, { note: t.value.trim() });
});
document.addEventListener('focusout', e => { if (invPending && e.target.closest && e.target.closest('#view-inv')) setTimeout(() => { if (invPending) renderInv(); }, 50); });
document.addEventListener('input', e => { if (e.target.id === 'invQ') renderInv(); });
document.addEventListener('click', async e => {
  const t = e.target; if (!t.closest || !t.closest('#view-inv')) return;
  const fb = t.closest('#invF button'); if (fb) { invFilter = fb.dataset.f; renderInv(); return; }
  if (!PG_EDIT) return;
  const st = t.closest('.inv-st');
  if (st) { const row = st.closest('[data-iid]'), x = invAll()[row.dataset.iid]; if (!x || !invNum(x.q)) return; invSave(row.dataset.iid, { q: String(Math.max(0, +x.q + +st.dataset.d)) }); renderInv(); return; }
  const del = t.closest('.inv-del');
  if (del) { const id = del.closest('[data-iid]').dataset.iid, x = invAll()[id]; if (!(await askConfirm('למחוק את "' + (x ? x.n : '') + '"?'))) return; const s = tstore(INV_KEY); if (INV_SEED[id]) s[id] = { gone: 1 }; else delete s[id]; tsave(INV_KEY, s); renderInv(); return; }
  const ab = t.closest('.inv-ab');
  if (ab) {
    const box = ab.closest('.inv-add'), n = box.querySelector('.inv-an').value.trim().replace(/\s+/g, ' '), qq = box.querySelector('.inv-aq').value.trim();
    if (!n) { box.querySelector('.inv-an').focus(); return; }
    const s = tstore(INV_KEY); s['u' + Date.now()] = { cat: ab.closest('.inv-cat').dataset.cat, n, q: qq, note: '', site: '', at: Date.now() }; tsave(INV_KEY, s);
    if (document.activeElement) document.activeElement.blur(); invPending = false; renderInv(); toast('הפריט נוסף');
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest && e.target.closest('.inv-add')) { e.preventDefault(); e.target.closest('.inv-add').querySelector('.inv-ab').click(); } });
new MutationObserver(() => { if (invEditWas !== PG_EDIT) renderInv(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
renderInv();
