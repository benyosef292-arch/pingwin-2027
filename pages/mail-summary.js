/* Home-screen box "סיכום בוקר מהמייל": decrypts mail.enc.json with the team key and shows it in clear sections. */
/* Sections, top to bottom: 🔴 cancellations/order changes · ❌ waiting on us · 🟡 waiting on the supplier · ✅ closed · 🆕 new */
(function(){
  const b64 = x => Uint8Array.from(atob(x), c => c.charCodeAt(0));
  async function dec(o, pass){
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(o.salt), iterations: o.it, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(o.iv) }, k, b64(o.ct))));
  }
  const E = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CANCEL = /בוטל|ביטול|מבוטל|cancel|annul/i;
  const days = d => { const t = Date.parse(d || ''); return isNaN(t) ? 0 : Math.floor((Date.now() - t) / 864e5); };
  const sec = (cls, title, n, body) => `<section class="ms-sec ${cls}"><h3>${title}${n ? `<em>${n}</em>` : ''}</h3>${body}</section>`;
  const who = p => p ? `<i class="ms-who" style="--pc:${(window.PERSON_COLORS || {})[p] || '#5F7280'}">${E(p)}</i>` : '';

  /* cancellations: the run's "urgent" list; older files have them only inside "us"/"new", so lift those out */
  function split(M){
    const us = (M.us || []).slice(), urgent = (M.urgent || []).slice();
    if (!M.urgent) for (let i = us.length - 1; i >= 0; i--) if (CANCEL.test(us[i].what + ' ' + us[i].subj)) urgent.unshift(us.splice(i, 1)[0]);
    const seen = new Set(urgent.concat(us).map(x => x.subj + '|' + x.d));
    const fresh = (M.new || []).filter(x => !seen.has(x.subj + '|' + x.d));
    return { urgent, us, fresh };
  }

  function urgentRow(it){
    const todo = (it.todo || []).map(t => `<span class="ms-todo">☐ ${E(t)}</span>`).join('');
    return `<li><div class="ms-line"><b>${it.ref ? E(it.ref) + ' · ' : ''}${E(it.name || it.who)}</b><small>${E(it.who)} · ${E(dm(it.d))}</small></div>`
      + `<p>${E(it.what)}</p>${todo ? `<div class="ms-todos">${todo}</div>` : ''}</li>`;
  }
  const msgRow = it => `<li><div class="ms-line"><b>${E(it.who)}</b><small>${E(dm(it.d))}</small></div><p>${E(it.what || it.subj)}</p></li>`;

  /* the same sections as plain text, for the "שלח בוואטצאפ" button (opens WhatsApp with the text ready; the user picks the chat) */
  function waText(at, urgent, us, wait, done, fresh){
    const L = [`*סיכום מייל ${at ? at.getDate() + '.' + (at.getMonth() + 1) : ''}*`];
    if (urgent.length) L.push('', '🔴 *ביטולים ושינויים בהזמנות*', ...urgent.map(u => `• ${u.ref ? u.ref + ' ' : ''}${u.name || u.who}${(u.todo || []).length ? ': ' + u.todo.join(', ') : ''}`));
    L.push('', '❌ *ממתין לנו*', ...(us.length ? us.map(u => `• ${u.who}: ${u.what || u.subj} (${dm(u.d)})`) : ['אין']));
    if (wait.length) L.push('', '🟡 *ממתין לספק*', ...wait.map(w => '• ' + w.tx));
    if (done.length) L.push('', '✅ *סגור:* ' + done.join(', '));
    if (fresh.length) L.push('', '🆕 *חדש*', ...fresh.map(f => `• ${f.who}: ${f.what || f.subj}`));
    return L.join('\n');
  }

  function render(){
    const box = document.getElementById('mailBox'), M = window.MAIL; if (!box || !M) return;
    let st0 = {}; try { st0 = tstore(SUP_KEY) || {}; } catch(e){}
    const { urgent, us, fresh } = split(M), wait = [], done = [], none = [], doneTx = [];
    SUPS.flatMap(g => g[1]).forEach(s => {
      const x = supEff(s, st0[s.id] || {}), m = supMail(s) || {};
      if (m.turn === 'us') { if (us.some(u => u.sup) && !us.some(u => u.sup === s.id)) us.push({ who: s.n, d: m.in, what: 'ענו · ' + (m.subj || '') }); return; }
      if (m.meet || x.st === 'meet') { done.push(`${E(s.n)} · 📅 ${E(m.meet || x.when || '')}`); doneTx.push(s.n); return; }
      if (x.st === 'done' || (m.in && m.out && m.in >= m.out)) { done.push(E(s.n)); doneTx.push(s.n); return; }
      if (m.out || x.st === 'sent') {
        const n = days(m.out), late = n >= 3;
        wait.push({ late, n, tx: `${s.n}: ${m.out ? 'נשלח ' + dm(m.out) : 'נשלח'}${n ? `, ${n} ימים בלי תשובה` : ''}`, html: `<li class="${late ? 'late' : ''}"><div class="ms-line"><b>${E(s.n)}</b>${who(x.who)}<small>${m.out ? 'נשלח ' + dm(m.out) : 'נשלח'}${late ? ` · ${n} ימים בלי תשובה` : ''}</small></div>${m.subj ? `<p>${E(m.subj)}</p>` : ''}</li>` });
        return;
      }
      none.push(E(s.n) + (s.late ? ' (אחרי חנוכה)' : s.wa ? ' (וואטצאפ)' : ''));
    });
    wait.sort((a, b) => b.n - a.n);
    const at = M.at ? new Date(M.at) : null;
    let html = `<div class="mx-h"><h2>סיכום בוקר מהמייל</h2><small>${at ? 'עודכן ' + at.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }) + ' ' + at.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }) : ''}</small><a class="ms-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(waText(at, urgent, us, wait, doneTx, fresh))}">שלח בוואטצאפ</a></div><div class="ms">`;
    if (urgent.length) html += sec('ms-red', '🔴 ביטולים ושינויים בהזמנות', urgent.length, `<ul>${urgent.map(urgentRow).join('')}</ul>`);
    html += sec('ms-us', '❌ ממתין לנו', us.length, us.length ? `<ul>${us.map(msgRow).join('')}</ul>` : '<p class="ms-empty">אין</p>');
    html += sec('ms-them', '🟡 ממתין לספק', wait.length, wait.length ? `<ul>${wait.map(w => w.html).join('')}</ul>` : '<p class="ms-empty">אין</p>');
    if (done.length) html += sec('ms-done', '✅ סגור / ענו', done.length, `<p class="ms-chips">${done.map(d => `<span>${d}</span>`).join('')}</p>`);
    if (fresh.length) html += sec('ms-new', '🆕 חדש בתיבה', fresh.length, `<ul>${fresh.map(msgRow).join('')}</ul>`);
    if (none.length) html += `<p class="ms-none">עוד בלי מייל: ${none.join(' · ')}</p>`;
    box.innerHTML = html + '</div>'; box.hidden = false;
  }
  window.renderMailBox = render;
  async function load(){
    let tk = ''; try { tk = localStorage.getItem('penguin-team-key') || ''; } catch(e){}
    if (!tk || !(window.crypto && crypto.subtle)) return;
    try {
      const r = await fetch('mail.enc.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
      window.MAIL = await dec(await r.json(), tk);
    } catch(e){ return; }
    render(); if (typeof renderSup === 'function') renderSup();
  }
  document.addEventListener('contacts-ready', render);
  window.addEventListener('storage', render);
  setInterval(render, 20000);
  load();
})();
