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
    if (!picked(s, x)) return {n:0, sent:0, need, full:false, text:"לבחור מי השבוע"};
    if (!need) return {n:0, sent:0, need, full:true, text:"אין לקוחות"};
    return {n, sent, need, full:n === need, text:sent < need ? `נשלחו ${sent}/${need}` : `אושרו ${n}/${need}`};
  }
  const pct = (n, need) => need ? Math.round(n / need * 100) : 100;
  const bar = p => `<span class="wk-bar" aria-hidden="true"><i class="snt" style="width:${pct(p.sent, p.need)}%"></i><i class="ok" style="width:${pct(p.n, p.need)}%"></i></span>`;

  const name = it => `<span class="nm">${wrap(it)}</span>`;   /* Ben 28.12: the name only, no details under it */
  function recapRow(s, x, it){
    const k = x.id + "|" + it, st = s.sent[k] || 0, ok = !!s.conf[k], nm = name(it), a = E(k), l = E(it);
    /* Ben 29.11: sent + confirmed = one big green tick */
    if (st === 1 && ok) return `<div class="wl-r"><button type="button" class="wl-big ok" data-f="conf|${a}" data-unconf="${a}" aria-label="${l}: נשלח ואושר, לחיצה לביטול האישור">✓</button>${nm}</div>`;
    return `<div class="wl-r"><label class="wl-t"><input type="checkbox" class="wk-dn" data-f="sent|${a}" data-sent="${a}" ${st === 1 ? "checked" : ""} aria-label="${l}: נשלח"></label>`
      + `<label class="wl-t"><input type="checkbox" class="wk-dn" data-f="conf|${a}" data-conf="${a}" ${ok ? "checked" : ""} aria-label="${l}: אושר"></label>${nm}</div>`;
  }

  /* Ben 28.12: not every hotel has clients each week. First step of a week: untick those without, they leave the list.
     s.pick[id] = 1 once done; "שבוע חדש" clears it. Everything starts ticked, so a forgotten hotel stays visible. */
  let picking = false;
  const isNone = (s, x, it) => s.sent[x.id + "|" + it] === NONE;
  const chosen = (s, x) => !!(s.pick && s.pick[x.id]) || rows(x).length < 3;   /* false: the panel opens on the choice */
  const picked = (s, x) => chosen(s, x) || rows(x).some(it => s.sent[x.id + "|" + it] === 1 || s.conf[x.id + "|" + it]);
  function pickView(s, x){
    const all = rows(x), on = all.filter(it => !isNone(s, x, it)).length;
    return `<div class="wl-ph"><b>למי יש לקוחות השבוע?</b><button type="button" class="wk-btn" data-f="all|" data-all="${on === all.length ? 0 : 1}">${on === all.length ? "ניקוי הכל" : "סימון הכל"}</button></div>`
      + `<div class="wl-pg">${all.map(it => { const k = E(x.id + "|" + it); return `<label class="wl-p"><input type="checkbox" class="wk-dn" data-f="pick|${k}" data-pick="${k}" ${isNone(s, x, it) ? "" : "checked"}>${name(it)}</label>`; }).join("")}</div>`
      + `<button type="button" class="wk-btn wk-pri wl-go" data-go="1">המשך עם ${on}</button>`;
  }
  function recapView(s, x){
    const live = rows(x).filter(it => !isNone(s, x, it)), off = rows(x).filter(it => isNone(s, x, it));
    const pick = `<button type="button" class="wk-btn wl-pick" data-f="more|" data-more="1">${x.t.includes("מלונות") ? "בחירת מלונות השבוע" : "מי השבוע?"}</button>`;
    return pick + (live.length ? '<div class="wl-r wl-h" aria-hidden="true"><span>נשלח</span><span>אושר</span><span></span></div>' : "") + live.map(it => recapRow(s, x, it)).join("")
      + (off.length ? `<div class="wl-off">אין השבוע: ${off.map(it => `<bdi>${wrap(it)}</bdi>`).join(", ")}</div>` : "");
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
    $("wkListB").innerHTML = recap ? (picking ? pickView(s, x) : recapView(s, x)) : rows(x).map(it => subRow(s, x, it)).join("");
    if (f){ const [kind, key] = [f.slice(0, f.indexOf("|")), f.slice(f.indexOf("|"))], q = v => $("wkListB").querySelector(`[data-f="${CSS.escape(v)}"]`);
      const nb = q(kind + key) || q("conf" + key); if (nb) nb.focus(); }
    $("wkListEdit").hidden = !PG_OWNER;
  }
  function open(id){ openId = id; const s = ctx.get(), x = s.tasks.find(t => t.id === id); picking = !!x && x.k === "recap" && !chosen(s, x); $("wkScrim").hidden = false; $("wkList").hidden = false; paint(); $("wkList").scrollTop = 0; $("wkListClose").focus(); }
  function close(){
    if (!openId) return;
    const id = openId; openId = null; $("wkList").hidden = true; $("wkScrim").hidden = true;
    const c = document.querySelector(`#wkGrid [data-list="${CSS.escape(id)}"]`); if (c) c.focus();
  }
  function init(c){
    ctx = c;
    const set = (box, k, on) => { if (on) box[k] = 1; else delete box[k]; };
    const setNone = (s, k, none) => { if (none){ s.sent[k] = NONE; delete s.conf[k]; } else if (s.sent[k] === NONE) delete s.sent[k]; };
    const save = s => { ctx.put(s); ctx.render(); };   /* render() repaints this panel too */
    $("wkListB").addEventListener("change", e => { const d = e.target.dataset, on = e.target.checked, s = ctx.get();
      if (d.sent) set(s.sent, d.sent, on); else if (d.conf) set(s.conf, d.conf, on);
      else if (d.pick) setNone(s, d.pick, !on);
      else if (d.sub) set(s.sub = s.sub || {}, d.sub, on); else return;
      save(s); });
    $("wkListB").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
      const s = ctx.get(), d = b.dataset, x = s.tasks.find(t => t.id === openId);
      if (d.unconf) delete s.conf[d.unconf];
      else if (d.all) rows(x).map(it => x.id + "|" + it).filter(k => d.all === "1" || !(s.sent[k] === 1 || s.conf[k])).forEach(k => setNone(s, k, d.all === "0"));   /* clearing keeps hotels already sent */
      else if (d.go){ picking = false; set(s.pick = s.pick || {}, x.id, true); }
      else if (d.more) picking = true;
      save(s); if (d.go || d.more){ $("wkList").scrollTop = 0; $("wkListB").querySelector("input,button").focus(); } });
    $("wkListClose").onclick = close;
    $("wkListEdit").onclick = () => { const id = openId; close(); ctx.edit(id); };
    $("wkList").addEventListener("keydown", e => { if (e.key !== "Tab") return;   /* keep the keyboard inside the panel */
      const f = [...$("wkList").querySelectorAll("button,input")].filter(b => b.offsetParent), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } });
  }
  return {init, open, close, paint, has, progress, bar, wrap};
})();
