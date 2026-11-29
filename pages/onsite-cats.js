/* שבוע ההכנה באתר: groups the tasks into Ben's categories and shows one category at a time. */
const OC_KEY = "penguin-p2-cat";
/* -> { G: display groups, placed: items per group }, same shape task-boards uses */
function onsiteGroups(pid, groups){
  const where = new Map(), rank = new Map();
  Object.keys(ONSITE_MAP).forEach(c => ONSITE_MAP[c].forEach((t, i) => { if (t !== "@new") { where.set(t, c); rank.set(t, i); } }));
  const items = [];
  groups.forEach(g => g.tasks.forEach((t, i) => {
    const isNew = !!ONSITE_NEW[g.cat] && ONSITE_CATS.includes(g.cat) && !where.has(t.t);
    const dc = where.get(t.t) || g.cat, list = ONSITE_MAP[dc] || [];
    const r = where.has(t.t) ? rank.get(t.t) : (isNew && list.includes("@new") ? list.indexOf("@new") + i / 100 : 1000 + i);
    items.push({ t, id: `${pid}|${g.cat}|${t.t}`, gdl: g.dl, dc, r });
  }));
  const ord = readOrder(), used = new Set(), byCat = new Map();
  const cats = ONSITE_CATS.slice(); items.forEach(x => { if (!cats.includes(x.dc)) cats.push(x.dc); });
  cats.forEach(c => byCat.set(c, []));
  cats.forEach(c => { const l = ord[`${pid}|c:${c}`]; if (Array.isArray(l)) l.forEach(id => { const x = items.find(y => y.id === id); if (x && !used.has(id)) { used.add(id); byCat.get(c).push(x); } }); });
  cats.forEach(c => items.filter(x => x.dc === c && !used.has(x.id)).sort((a, b) => a.r - b.r).forEach(x => { used.add(x.id); byCat.get(c).push(x); }));
  const keep = cats.filter(c => ONSITE_CATS.includes(c) || byCat.get(c).length);
  return { G: keep.map(c => ({ cat: "c:" + c })), placed: keep.map(c => byCat.get(c).map(x => ({ t: x.t, id: x.id, oc: "c:" + c, gdl: x.gdl }))) };
}
function ocCur(cats){ let v = ""; try { v = localStorage.getItem(OC_KEY) || ""; } catch(e){} return cats.includes(v) ? v : cats[0]; }
/* the category buttons above the tasks */
function onsiteBar(G, placed){
  const cats = G.map(g => g.cat), cur = ocCur(cats);
  return `<div class="oc-bar" role="tablist" aria-label="קטגוריות">${G.map((g, i) => {
    const d = placed[i].filter(x => isDone(x.id)).length;
    return `<button type="button" class="oc-chip" role="tab" data-oc="${esc(g.cat)}" aria-selected="${g.cat === cur}">${esc(catLabel(g.cat))}<small data-occ="${esc(g.cat)}">${d}/${placed[i].length}</small></button>`;
  }).join("")}</div>`;
}
function ocShow(host, cat){
  host.querySelectorAll(".oc-chip").forEach(b => b.setAttribute("aria-selected", String(b.dataset.oc === cat)));
  host.querySelectorAll(".cat").forEach(s => s.classList.toggle("off", s.dataset.cat !== cat));
}
function ocApply(){ const host = document.getElementById("view-p2"); if (!host) return;
  const cats = [...host.querySelectorAll(".oc-chip")].map(b => b.dataset.oc); if (cats.length) ocShow(host, ocCur(cats)); ocNav(); }
function ocSetOpen(on, quiet){ const tg = document.getElementById("ocTg"); if (!tg) return;
  tg.setAttribute("aria-expanded", String(on)); tg.setAttribute("aria-label", on ? "סגירת הקטגוריות" : "פתיחת הקטגוריות");
  document.getElementById("ocNav").classList.toggle("open", on); if (!quiet) try { localStorage.setItem(OC_KEY + "-nav", on ? "1" : "0"); } catch(e){} }
/* Ben 29.11: the categories also open in the side menu, under the tab */
function ocNav(){
  const tab = document.querySelector('#boardTabs .tab[data-view="p2"]'), host = document.getElementById("view-p2"); if (!tab || !host) return;
  let nav = document.getElementById("ocNav");
  if (!nav){ nav = document.createElement("div"); nav.id = "ocNav"; nav.className = "oc-nav"; tab.after(nav);
    /* arrow beside the tab opens / closes the list (Ben 29.11), remembered per viewer */
    const tg = document.createElement("button"); tg.type = "button"; tg.id = "ocTg"; tg.className = "oc-tg";
    tg.setAttribute("aria-controls", "ocNav"); tg.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    tab.after(tg); tg.addEventListener("click", () => { ocSetOpen(tg.getAttribute("aria-expanded") !== "true"); });
    let on = true; try { on = localStorage.getItem(OC_KEY + "-nav") !== "0"; } catch(e){} ocSetOpen(on, true); }
  const chips = [...host.querySelectorAll(".oc-chip")];
  const h = chips.map(b => `<button type="button" class="oc-sn" data-oc="${esc(b.dataset.oc)}" aria-current="${b.getAttribute("aria-selected") === "true"}"><span>${esc(catLabel(b.dataset.oc))}</span><small>${esc(b.querySelector("small").textContent)}</small></button>`).join("");
  if (nav.innerHTML !== h) nav.innerHTML = h;
}
/* counts on the buttons follow the ticks */
function ocCounts(){ const host = document.getElementById("view-p2"); if (!host) return;
  host.querySelectorAll(".cat").forEach(s => { const el = host.querySelector(`[data-occ="${CSS.escape(s.dataset.cat)}"]`), b = [...s.querySelectorAll("input[data-id]")];
    if (el) el.textContent = `${b.filter(x => x.checked).length}/${b.length}`; });
  ocApply(); }
/* jump to a task's category (search results, links to a task) */
function ocPick(row){ const s = row && row.closest("#view-p2 .cat"); if (!s) return;
  try { localStorage.setItem(OC_KEY, s.dataset.cat); } catch(e){} ocShow(s.closest(".view"), s.dataset.cat); ocNav(); }
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".oc-chip, .oc-sn"); if (!b) return;
  try { localStorage.setItem(OC_KEY, b.dataset.oc); } catch(e){}
  const host = document.getElementById("view-p2");
  if (b.classList.contains("oc-sn")) go("p2");
  ocShow(host, b.dataset.oc); ocNav();
  const q = host.querySelector("[data-search-input]"); if (q && q.value) { q.value = ""; applyFilter(host); }
});
