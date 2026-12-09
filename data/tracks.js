// Tracks + recommended order. Each data/<track>.js pushes lessons into LESSONS.
const TRACKS = [
  {id:"hp", emoji:"🪄", name:"عالم هاري بوتر", color:"#c0392b", desc:"حكايات من مدرسة السحر في هاري بوتر: phrasal verbs والأزمنة"},
  {id:"st", emoji:"💼", name:"Shark Tank والبيزنس", color:"#16a085", desc:"برنامج المستثمرين الشهير: تعرض فكرة، وتتفاوض، وتتكلم أرقام وفلوس"},
  {id:"br", emoji:"🎤", name:"الباتل راب", color:"#e67e22", desc:"نطق وقوافي وكلام الشارع، وتكتب bars بنفسك"},
  {id:"ps", emoji:"🧠", name:"تحليل الشخصيات والعلاقات", color:"#8e44ad", desc:"تحلل الناس والعلاقات والمحتوى بالإنجليزي"},
  {id:"ai", emoji:"🤖", name:"الـ AI والبرمجة", color:"#2980b9", desc:"تقرا docs وتتكلم تكنولوجيا"},
  {id:"cm", emoji:"🗣️", name:"الكلام الارتجالي", color:"#27ae60", desc:"تتكلم من غير ما تفكر كتير: small talk، رأي، حكاية"},
];
const LESSONS = [];
const ORDER = [
  "hp-01","st-01","ps-01","cm-01","br-01","ai-01",
  "hp-02","ps-02","st-02","cm-02","br-02","ai-02",
  "hp-03","st-03","ps-03","cm-03","br-03","ai-03",
  "hp-04","ps-04","st-04","cm-04","br-04","ai-04",
  // season 2 (deeper, B1+ → B2)
  "hp-05","st-05","ps-05","br-05","ai-05","cm-05",
  "st-06","hp-06","ps-06","br-06","ai-06","cm-06",
];
