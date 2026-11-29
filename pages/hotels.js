/* Hotels tab: one card per lead hotel (same rows, same order), plus the map with its pins. */
(function(){
  const host = document.getElementById('htBody');
  if (!host || typeof HOTELS === 'undefined') return;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* the rows of every card, in this order */
  const ROWS = [
    ['desk', 'קבלה'], ['checkin', 'צ׳ק־אין'], ['checkout', 'צ׳ק־אאוט'], ['pay', 'תשלום במקום'],
    ['fac', 'במלון'], ['room', 'בדירה'], ['meals', 'ארוחות'], ['baby', 'תינוקות'],
    ['shop', 'חנות ציוד'], ['team', 'לצוות']
  ];
  /* "a · b · c" becomes a short list, one fact per line */
  const facts = t => {
    const l = String(t || '').split(' · ').map(s => s.trim()).filter(Boolean);
    return l.length ? `<ul>${l.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : '<span class="ht-none">—</span>';
  };
  const units = h => `<table class="ht-units"><thead><tr><th>יחידה</th><th>מ״ר</th><th>אורחים</th></tr></thead><tbody>${h.units.map(u => `<tr><td>${esc(u[0])}</td><td dir="ltr">${esc(u[1])}</td><td dir="ltr">${esc(u[2])}</td></tr>`).join('')}</tbody></table>`;

  const card = h => `<article class="ht-card" id="ht-${h.n}">
      <header class="ht-head"><span class="ht-num">${h.n}</span><div><h3>${esc(h.name)}</h3><p>${esc(h.sub)}</p></div>
        <div class="ht-tags">${h.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div></header>
      <dl class="ht-rows">${ROWS.map(([k, l]) => `<div class="ht-row ht-${k}"><dt>${l}</dt><dd>${facts(h[k])}</dd></div>`).join('')}
        <div class="ht-row"><dt>יחידות</dt><dd>${units(h)}</dd></div></dl>
      <a class="ht-src" href="${esc(h.url)}" target="_blank" rel="noopener">דף המלון באתר פינגווין</a>
    </article>`;

  document.getElementById('htJump').innerHTML = HOTELS.map(h => `<button type="button" data-ht="${h.n}"><b>${h.n}</b>${esc(h.name)}</button>`).join('');
  host.innerHTML = HOTELS.map(card).join('');

  /* one hotel at a time: the chips (and the map pins) pick which card shows */
  const jump = document.getElementById('htJump');
  function show(n, scroll){
    if (!document.getElementById('ht-' + n)) return;
    host.querySelectorAll('.ht-card').forEach(c => { c.hidden = c.id !== 'ht-' + n; });
    jump.querySelectorAll('[data-ht]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.ht === n)));
    document.querySelectorAll('#view-hotels .vtmap g.pm').forEach(g => g.classList.toggle('on', +g.textContent.trim() === n));
    if (scroll) jump.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  jump.addEventListener('click', e => { const b = e.target.closest('[data-ht]'); if (b) show(+b.dataset.ht); });
  document.querySelectorAll('#view-hotels .vtmap g.pm').forEach(g => {
    const n = +g.textContent.trim(), h = HOTELS.find(x => x.n === n); if (!h) return;
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'פרטים על ' + h.name);
    g.addEventListener('click', () => show(n, true));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n, true); } });
  });
  show(HOTELS[0].n);
})();
