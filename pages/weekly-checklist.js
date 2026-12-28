/* עבודה שוטפת: the side panel that holds a task's list (hotels to ricco, envelope items), so the board columns stay short. */
/* Same saved keys as before: sent[id|item] 1 = sent, 2 = no clients this week; conf[id|item]; sub[id|item]. */
const WkList = (() => {
  const $ = id => document.getElementById(id);
  const E = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const wrap = s => E(s).replace(/\//g, "/<wbr>");   /* long "a/b/c" names may break after a slash */
  const NONE = 2;
  let ctx = null, openId = null;   /* ctx, from weekly-routine.js: get, put, render, edit */

  const rows = x => x.items.length ? x.items : x.k === "recap" ? [x.t] : [];
  const has = x => rows(x).length > 0;

  /* where a task stands: n of need, plus the words the card shows */
  function progress(s, x){
    const its = rows(x);
    if (x.k !== "recap"){
      const n = its.filter(it => s.sub && s.sub[x.id + "|" + it]).length;
      return {n, sent:n, need:its.length, full:n === its.length, text:`${n}/${its.length}`};
    }
    const live = its.map(it => x.id + "|" + it).filter(k => s.sent[k] !== NONE), need = live.length;
    const n = live.filter(k => s.conf[k]).length, sent = live.filter(k => s.sent[k] || s.conf[k]).length;
    if (!need) return {n:0, sent:0, need, full:true, text:"אין לקוחות"};
    return {n, sent, need, full:n === need, text:sent < need ? `נשלחו ${sent}/${need}` : `אושרו ${n}/${need}`};
  }
  const pct = (n, need) => need ? Math.round(n / need * 100) : 100;
  const bar = p => `<span class="wk-bar" aria-hidden="true"><i class="snt" style="width:${pct(p.sent, p.need)}%"></i><i class="ok" style="width:${pct(p.n, p.need)}%"></i></span>`;

  const name = (it, nt) => `<span class="nm">${wrap(it)}${nt ? `<small>${E(nt)}</small>` : ""}</span>`;
  function recapRow(s, x, it){
    const k = x.id + "|" + it, st = s.sent[k] || 0, ok = !!s.conf[k], nm = name(it, WK_RECAP_NOTES[k]), a = E(k), l = E(it);
    /* Ben 29.11: sent + confirmed = one big green tick, not relevant = one big X */
    if (st === NONE) return `<div class="wl-r none"><button type="button" class="wl-big no" data-f="none|${a}" data-none="${a}" aria-label="${l}: אין לקוחות השבוע, לחיצה לביטול">✕</button>${nm}</div>`;
    const no = `<button type="button" class="wl-no" data-f="none|${a}" data-none="${a}" aria-label="${l}: אין לקוחות השבוע" title="אין לקוחות השבוע">✕</button>`;
    if (st === 1 && ok) return `<div class="wl-r"><button type="button" class="wl-big ok" data-f="conf|${a}" data-unconf="${a}" aria-label="${l}: נשלח ואושר, לחיצה לביטול האישור">✓</button>${nm}${no}</div>`;
    return `<div class="wl-r"><label class="wl-t"><input type="checkbox" class="wk-dn" data-f="sent|${a}" data-sent="${a}" ${st === 1 ? "checked" : ""} aria-label="${l}: נשלח"></label>`
      + `<label class="wl-t"><input type="checkbox" class="wk-dn" data-f="conf|${a}" data-conf="${a}" ${ok ? "checked" : ""} aria-label="${l}: אושר"></label>${nm}${no}</div>`;
  }
  function subRow(s, x, it){
    const k = x.id + "|" + it;
    return `<label class="wl-r one"><span class="wl-t"><input type="checkbox" class="wk-dn" data-f="sub|${E(k)}" data-sub="${E(k)}" ${s.sub && s.sub[k] ? "checked" : ""}></span>${name(it)}</label>`;
  }

  function paint(){
    if (!openId) return;
    const s = ctx.get(), x = s.tasks.find(t => t.id === openId);
    if (!x || !has(x)) return close();
    const p = progress(s, x), recap = x.k === "recap";
    $("wkListT").textContent = x.t;
    $("wkListN").innerHTML = `${x.note ? `<span>${E(x.note)}</span>` : ""}<span class="${p.full ? "full" : ""}">${p.text}</span>`;
    $("wkListP").innerHTML = bar(p);
    const act = document.activeElement, f = act && act.dataset && act.dataset.f;
    $("wkListB").innerHTML = (recap ? '<div class="wl-r wl-h" aria-hidden="true"><span>נשלח</span><span>אושר</span><span></span><span>אין</span></div>' : "")
      + rows(x).map(it => recap ? recapRow(s, x, it) : subRow(s, x, it)).join("");
    if (f){ const [kind, key] = [f.slice(0, f.indexOf("|")), f.slice(f.indexOf("|"))], q = v => $("wkListB").querySelector(`[data-f="${CSS.escape(v)}"]`);
      const nb = q(kind + key) || q("conf" + key) || q("none" + key); if (nb) nb.focus(); }
    $("wkListEdit").hidden = !PG_OWNER;
  }
  function open(id){ openId = id; $("wkScrim").hidden = false; $("wkList").hidden = false; paint(); $("wkList").scrollTop = 0; $("wkListClose").focus(); }
  function close(){
    if (!openId) return;
    const id = openId; openId = null; $("wkList").hidden = true; $("wkScrim").hidden = true;
    const c = document.querySelector(`#wkGrid [data-list="${CSS.escape(id)}"]`); if (c) c.focus();
  }
  function init(c){
    ctx = c;
    const set = (box, k, on) => { if (on) box[k] = 1; else delete box[k]; };
    const save = s => { ctx.put(s); ctx.render(); };   /* render() repaints this panel too */
    $("wkListB").addEventListener("change", e => { const d = e.target.dataset, on = e.target.checked, s = ctx.get();
      if (d.sent) set(s.sent, d.sent, on); else if (d.conf) set(s.conf, d.conf, on);
      else if (d.sub) set(s.sub = s.sub || {}, d.sub, on); else return;
      save(s); });
    $("wkListB").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
      const s = ctx.get(), k = b.dataset.none;
      if (b.dataset.unconf) delete s.conf[b.dataset.unconf];
      else if (s.sent[k] === NONE) delete s.sent[k]; else { s.sent[k] = NONE; delete s.conf[k]; }
      save(s); });
    $("wkListClose").onclick = close;
    $("wkListEdit").onclick = () => { const id = openId; close(); ctx.edit(id); };
    $("wkList").addEventListener("keydown", e => { if (e.key !== "Tab") return;   /* keep the keyboard inside the panel */
      const f = [...$("wkList").querySelectorAll("button,input")].filter(b => b.offsetParent), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } });
  }
  return {init, open, close, paint, has, progress, bar, wrap};
})();
