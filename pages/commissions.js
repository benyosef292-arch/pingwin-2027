/* Commission-suppliers tab (ספקי קומישנים): one card per supplier, read from commissions.enc.json with the team key. */
(function(){
  const host = document.getElementById('cmBody'); if (!host) return;
  const b64 = x => Uint8Array.from(atob(x), c => c.charCodeAt(0));
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* same encryption as the mail summary (tools/mail_pack.py) */
  async function dec(o, pass){
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(o.salt), iterations: o.it, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(o.iv) }, k, b64(o.ct))));
  }

  /* the rows of every card, in this order */
  const ROWS = [['deal', 'העמלה'], ['client', 'הלקוח'], ['id', 'איך מזהים'], ['pay', 'תשלום לנו'], ['contact', 'איש קשר'], ['note', 'הערות']];
  const ST = { 'מוסכם': 'ok', 'בבירור': 'wait', 'אין הסכם': 'no' };
  const facts = t => {
    const l = String(t || '').split(' · ').map(s => s.trim()).filter(Boolean);
    return l.length ? `<ul>${l.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : '<span class="cm-none">—</span>';
  };
  const card = s => {
    const pc = (window.PERSON_COLORS || {})[s.who] || '#5F7280';
    return `<article class="cm-card">
      <header class="cm-head"><div><h3>${esc(s.n)}</h3><p>${esc([s.type, s.resort].filter(Boolean).join(' · '))}</p></div>
        <div class="cm-tags">${s.who ? `<span class="cm-who" style="--pc:${pc}">${esc(s.who)}</span>` : ''}<span class="cm-st ${ST[s.st] || 'wait'}">${esc(s.st || 'בבירור')}</span></div></header>
      <dl class="cm-rows">${ROWS.map(([k, l]) => `<div class="cm-row"><dt>${l}</dt><dd>${facts(s[k])}</dd></div>`).join('')}</dl>
    </article>`;
  };
  const ord = s => ({ 'מוסכם': 0, 'בבירור': 1, 'אין הסכם': 2 }[s.st] ?? 1);
  function render(D){
    const L = (D.sup || []).slice().sort((a, b) => ord(a) - ord(b));
    document.getElementById('cmOk').textContent = L.filter(s => s.st === 'מוסכם').length;
    host.innerHTML = L.length ? `<div class="cm-grid">${L.map(card).join('')}</div>` : '<p class="cm-msg">עוד אין ספקים.</p>';
  }
  async function load(){
    let tk = ''; try { tk = localStorage.getItem('penguin-team-key') || ''; } catch(e){}
    if (!tk || !(window.crypto && crypto.subtle)){ host.innerHTML = '<p class="cm-msg">פתחו מהקישור של הצוות.</p>'; return; }
    try {
      const r = await fetch('commissions.enc.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0;
      render(await dec(await r.json(), tk));
    } catch(e){ host.innerHTML = '<p class="cm-msg">לא נטען. פתחו מהקישור של הצוות.</p>'; }
  }
  load();
})();
