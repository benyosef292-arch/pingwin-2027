/* Responsibility areas and person colors, plus the team-tab answers (saved, copy button). */
/* ================= team tab: answers to "מה זה בשבילכם צוות חזק?" ================= */
bindFields("#f-team-ans textarea", TKEY.voices);

/* ================= responsibility areas (who owns them: components/roles.js) ================= */
const RESP_AREAS = [[11, "אוטובוסים צרפת", "hi"], [12, "לה מנואיר · אתר לווין", "hi"], [21, "תנ״ך", "hi"], [2, "מלון 1 · Montana Plein Sud", "hi"], [3, "מלון 2 · Le Cheval Blanc", "hi"], [4, "מלון 3 · Montana Soleil", "hi"], [5, "מלון 4 · Kashmir", "hi"], [6, "מלון 5 · L'Oxalys", "hi"], [1, "סקיפסים", "hi"], [24, "ראש צוות", "mid"], [25, "הודעות וואטצאפ", "mid"], [7, "הדרכות", "mid"], [8, "ציוד", "mid"], [10, "לו\"ז שבועי", "mid"], [9, "קופה קטנה", "lo"], [14, "ימי הולדת ואנשים חשובים", "lo"], [15, "רשתות חברתיות", "lo"], [17, "מעטפות", "mid"], [18, "הכנות להגעה + פקל שדה תעופה", "lo"], [19, "סידור הדרייב", "lo"], [20, "דו\"ח שבוע + סיכום הגעה", "lo"], [22, "מאפייה", "lo"], [23, "מסעדת ג׳אפסר", "lo"]];
window.PERSON_COLORS = { 'בן': '#6941C6', 'יותם': '#0E7490', 'דורון': '#8B5A2B', 'קרן': '#B42370' };

const copyVoices = document.getElementById("f-copyVoices");
if (copyVoices) copyVoices.addEventListener("click", () => {
  const people = [["בן","v-ben"],["יותם","v-yotam"],["דורון","v-doron"],["קרן","v-keren"]];
  const out = people.map(([n, id]) => n + ":\n" + (((document.getElementById(id) || {}).value || "").trim() || "—")).join("\n\n");
  copyText("מה זה בשבילכם צוות חזק?\n\n" + out, "התשובות הועתקו");
});
