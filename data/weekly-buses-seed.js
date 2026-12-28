/* עבודה שוטפת, Ben 28.12.26: weekly bus tasks (own row on the board) and English names for hotels, shops and resorts. */
const WK_RESORTS = ["Val Thorens", "Les Menuires", "Tignes", "Val d'Isère", "Les 2 Alpes", "Oz", "Alpe d'Huez", "Les Arcs", "La Plagne", "Flaine", "Avoriaz", "Montgenèvre"];
const WK_BUS_TASKS = [
  { id: "bus1", d: 1, t: "שליחת כמות לקוחות לספק האוטובוסים" },
  { id: "bus2", d: 2, t: "שליחת סוגי אוטובוסים לאחראי אוטובוסים" },
  { id: "bus3", d: 2, t: "סידור הסעות לאתרים", items: WK_RESORTS },
  { id: "bus4", d: 3, t: "הדפסת רשימת אוטובוסים" },
  { id: "bus5", d: 4, t: "שליחת שעות עזיבה" },
  { id: "bus6", d: 5, t: "שליחת מספרי טלפון של הנהגים והזנה בחמ״ל אוטובוסים" }
];
/* spelling as in the bus files (buses/bot/config.json) and the hotels tab */
const WK_EN = {
  "פליין סוד": "Montana Plein Sud", "מונטנה": "Village Montana", "לה שבאל בלאן": "Le Cheval Blanc", "קשמיר": "Kashmir", "אוקסליס": "L'Oxalys",
  "שרפה": "Le Sherpa", "פשמינה": "Pashmina", "לה בלקון": "Les Balcons", "פירנהייט": "Fahrenheit Seven", "קואינור": "Koh-I Nor", "טור הוטל": "Tourotel",
  "הוטל טרה וולה": "Hotel 3 Vallées", "הוטל דה וואלטורנס": "Le Val Thorens", "פיצרוי": "Le Fitz Roy",
  "סקי קול": "Ski Cool", "ESF לה מנואיר": "ESF Les Menuires",
  "ספורט 2000 אסקיאדור": "Eskiador Sport 2000", "סקי סט": "Skiset", "קשמיר ציוד": "Kashmir Sport 2000", "אוקסליס ציוד": "Oxalys Sport 2000"
};
/* applied once to every board, saved or fresh; ticks move along with the renamed items */
function wkMigrate2812(s){
  if (s.m2812) return s; s.m2812 = 1;
  s.tasks.filter(t => t.k === "recap").forEach(t => { t.items = (t.items || []).map(it => {
    const en = WK_EN[it]; if (!en) return it;
    [s.sent, s.conf].forEach(m => { const a = t.id + "|" + it; if (m && a in m){ m[t.id + "|" + en] = m[a]; delete m[a]; } });
    return en; }); });
  const T = id => s.tasks.find(t => t.id === id), ski = T("s8"), pr = T("s13"), old = T("s9");
  if (ski){ ski.d = 2; if (ski.note === "עד שלישי") ski.note = ""; }
  if (pr) pr.items = (pr.items || []).filter(i => i !== "רשימות אוטובוס");   /* now its own Wednesday task */
  if (old && old.t === "רשימות אוטובוס והעברת פרטי אוטובוסים לספק") s.tasks = s.tasks.filter(t => t !== old);   /* replaced by bus1 */
  WK_BUS_TASKS.forEach((b, o) => { if (!T(b.id)) s.tasks.push({ k: "task", lane: "bus", note: "", from: "", to: "", who: "", o, ...b, items: (b.items || []).slice() }); });
  return s;
}
