/* עבודה שוטפת, Ben 29.11.26 + 2.12.26: kits and checklists, one ricco list (no doubles), new Monday task, envelope list. */
/* envelope + airport lists come from the team Drive ("צ'ק ליסט מעטפות", "צ'ק ליסט פק"ל שדה תעופה") */
/* Ben 2.12.26: birthdays merged with the holiday note, no town maps, no Jasper vouchers */
const WK_ENV_HOLIDAY = "פתק ליום הולדת/חנוכה/פורים/פסח";
const WK_ENVELOPE = ["סקיפסים", WK_ENV_HOLIDAY, "שוברי ציוד", "צמידי ספא", "וואוצ׳רים הדרכות", "מפות מסלולים"];
const WK_ENV_DROP = ["ימי הולדת", "פתק לחנוכה/פורים/פסח", "וואוצ׳רים ג׳ספר", "מפות עיירה"];
const WK_BUS_KIT = ["שלטים לאוטובוס: מספרים ושם האתר", "הדפסת רשימות אוטובוס", "בקבוקי מים ושוקולדים", "באפים", "מעטפות", "דגל טיפה"];
const WK_AIRPORT_KIT = ["שקיות זבל", "כוסות ובקבוקי מים", "שוקולדים", "רשימה שמית לפי אוטובוסים", "שלטי מספרי אוטובוסים", "שמות וטלפונים של הנהגים", "נאום אוטובוס · הגעה", "מספרי אוטובוס ואתר · הלוך וחזור", "שלטי אתר ואלטו / לה מנואיר", "פולדרים פינגווין", "שלטי וולקאם קטנים", "ברקוד קבוצת וואטצאפ", "ציוד משרדי: מספריים, סלוטייפ, עטים, מרקרים, ניילוניות, מעטפות ספייר", "דגלי פינגווין", "מטען + מטען נייד טעון", "אוזניות"];
/* the supplier-meeting notes now sit under the matching ricco line instead of a second task */
const WK_RECAP_NOTES = {
  "s3|קשמיר": "לאילונה · עם טלפון, מייל וימי הולדת", "s3|פליין סוד": "ללוקאס · עם חיבור מיטות ותינוקות",
  "s3|מונטנה": "לכל מלון בנפרד · תינוקות כמה שיותר מוקדם", "s3|לה שבאל בלאן": "כולל מיטות תינוק",
  "s3|אוקסליס": "לפי הדוגמה, עם מייל ותינוקות", "s7|ספורט 2000 אסקיאדור": "אקסל מפורט",
  "s7|קשמיר ציוד": "לדומיניק · כולל מי רוצה שדרוג", "s7|אוקסליס ציוד": "במייל · שם, ציוד, מגפיים, הגעה וימים"
};
const WK_FRIDAY_OLD = ["s17", "s18", "s19", "s20", "s21", "s22"];
const wkNew = (id, d, t, items, o) => ({ id, d, t, k: "task", lane: "tech", items, note: "", from: "", to: "", who: "", o });
/* applied once to every board, saved or fresh */
function wkMigrate2911(s){
  s.meetIn = 1; s.skiIn = 1; const k8 = s.tasks.find(t => t.id === "s8"); if (k8 && k8.items) k8.items = k8.items.filter(i => i !== "לברר סקי פס משפחתי");
  s.tasks = s.tasks.filter(t => !MEET_SEED.some(m => m.id === t.id));   /* always: the ricco notes live on the ricco lines */
  if (!s.wa10b){ s.wa10b = 1; const w = s.tasks.find(t => t.id === "wa10"), n = WA_SEED.find(t => t.id === "wa10"); if (w && n) w.msg = n.msg; }   /* Ben 29.11: new text for message 10 */
  if (!s.env0212){ s.env0212 = 1; const e = s.tasks.find(t => t.id === "s12");   /* Ben 2.12.26: envelope list on saved boards */
    if (e && (e.items || []).length){ const i = e.items.indexOf("ימי הולדת");
      if (i >= 0 && !e.items.includes(WK_ENV_HOLIDAY)) e.items.splice(i, 0, WK_ENV_HOLIDAY);
      e.items = e.items.filter(x => !WK_ENV_DROP.includes(x)); } }
  if (s.m2911) return s; s.m2911 = 1; s.sub = s.sub || {};
  const T = id => s.tasks.find(t => t.id === id);
  const ski = T("s8"); if (ski) ski.items = [...(ski.items || []).filter(i => i !== "לברר סקי פס משפחתי"), "בירור סקיפס משפחתי"].filter((v, i, a) => a.indexOf(v) === i);
  const fr = T("s11"); if (fr && fr.t === "וידוא ריקו") fr.t = "ריקו פרונטלי";
  const env = T("s12"); if (env && !(env.items || []).length) env.items = WK_ENVELOPE.slice();
  const pr = T("s13"); if (pr && (pr.items || []).join("|") === "וואוצ׳רים סקי סט|ספורט 2000|הדרכות") pr.items = ["וואוצ׳רים ציוד", "וואוצ׳רים הדרכות", "רשימות אוטובוס"];
  s.tasks = s.tasks.filter(t => !WK_FRIDAY_OLD.includes(t.id));
  if (!T("vch1")) s.tasks.push(wkNew("vch1", 1, "הנפקת וואוצ׳רים", ["ציוד", "הדרכות"], 8.5));
  if (!T("pk1")) s.tasks.push(wkNew("pk1", 5, "פק״ל אוטובוס", WK_BUS_KIT.slice(), 17));
  if (!T("pk2")) s.tasks.push(wkNew("pk2", 5, "פק״ל שדה תעופה", WK_AIRPORT_KIT.slice(), 18));
  return s;
}
