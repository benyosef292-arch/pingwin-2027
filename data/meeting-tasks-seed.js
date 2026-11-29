/* Weekly-routine tasks from the supplier meetings 28.11.26, all due Tuesday (Ben 29.11). */
const MEET_SEED = [
 {id:"kash1",t:"ריקו קשמיר · לאילונה",items:["עם טלפון, מייל וימי הולדת"]},
 {id:"psud1",t:"ריקו פליין סוד · ללוקאס",items:["עם חיבור מיטות ותינוקות"]},
 {id:"mont1",t:"רשימות מונטנה · לכל מלון בנפרד",items:["תינוקות כמה שיותר מוקדם"]},
 {id:"chev2",t:"ריקו שבל בלאן",items:["כולל מיטות תינוק"]},
 {id:"oxh1",t:"ריקו מלון אוקסליס",items:["לפי הדוגמה, עם מייל ותינוקות"]},
 {id:"esk1",t:"ריקו אסקיאדור · אקסל מפורט",items:[]},
 {id:"ksp1",t:"ריקו ציוד קשמיר · לדומיניק",items:["כולל מי רוצה שדרוג"]},
 {id:"oxa1",t:"ריקו ציוד אוקסליס · במייל",items:["שם, ציוד, מגפיים, הגעה וימים"]}
].map(x => ({d:1,k:"task",lane:"tech",note:"עד שלישי",from:"",to:"",who:"",...x}));
/* Ben 29.11: one deadline for all ricco lists (Tuesday), envelopes closed Wednesday. */
const DEADLINE_NOTES = {s3:"עד שלישי", s7:"עד שלישי", s8:"עד שלישי", s12:"עד רביעי"};
