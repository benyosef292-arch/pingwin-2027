/* Mail box table: builds the wide status table (MAIL.tbl) for the home-screen mail box; used by pages/mail-summary.js. */
(function(){
  const E = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICON = { x: '❌', y: '🟡', v: '✅' }, ORD = { x: 0, y: 1, v: 2 };
  const pad = n => String(n).padStart(2, '0');
  /* a cell's text: a leading "27.11:" / "29.11 (יואן):" date part is bold; "עדיין לא" or empty is muted */
  function cell(t){
    const s = String(t == null ? '' : t).trim();
    if (!s || s === 'עדיין לא') return `<span class="mt-mute">${E(s || '–')}</span>`;
    const m = s.match(/^(\d{1,2}\.\d{1,2}[^:]{0,24}:)\s*(.*)$/);
    return m ? `<b class="mt-d">${E(m[1])}</b> ${E(m[2])}` : E(s);
  }
  function mailTable(M){
    const rows = M.tbl.filter(r => r && ORD[r.st] != null).sort((a, b) => ORD[a.st] - ORD[b.st]);
    const n = { x: 0, y: 0, v: 0 }; rows.forEach(r => n[r.st]++);
    const at = M.at ? new Date(M.at) : null;
    const when = at && !isNaN(at) ? at.getDate() + '.' + (at.getMonth() + 1) + ' · ' + pad(at.getHours()) + ':' + pad(at.getMinutes()) : '';
    const tr = r => {
      const nx = String(r.next || '').trim();
      return `<tr class="mt-${r.st}"><td class="mt-st" aria-label="${r.st === 'x' ? 'צריך אותנו' : r.st === 'y' ? 'מחכים' : 'סגור'}">${ICON[r.st]}</td>`
        + `<td class="mt-who"><b>${E(r.who)}</b>${r.sub ? `<small>(${E(r.sub)})</small>` : ''}</td>`
        + `<td data-l="שלחנו"><div>${cell(r.sent)}</div></td><td data-l="ענו"><div>${cell(r.ans)}</div></td>`
        + `<td class="mt-nx" data-l="הלאה"><div>${nx ? `<span class="mt-pill">${E(nx)}</span>` : '<span class="mt-mute">–</span>'}</div></td></tr>`;
    };
    return `<div class="mt-h"><h2>סיכום בוקר מהמייל</h2><span class="mt-cnt">❌ ${n.x} · 🟡 ${n.y} · ✅ ${n.v}</span><small>${E(when)}</small></div>`
      + `<table class="mt"><thead><tr><th>סטטוס</th><th>ספק</th><th>שלחנו</th><th>ענו</th><th>הלאה</th></tr></thead>`
      + `<tbody>${rows.map(tr).join('')}</tbody></table>`;
  }
  window.mailTable = mailTable;
})();
