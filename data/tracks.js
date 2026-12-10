// Tracks + recommended order. Each data/<track>.js pushes lessons into LESSONS.
const TRACKS = [
  {id:"hp", emoji:"🪄", name:"عالم هاري بوتر", color:"#9FA8FF", desc:"حكايات من مدرسة السحر في هاري بوتر: phrasal verbs والأزمنة"},
  {id:"st", emoji:"💼", name:"Shark Tank والبيزنس", color:"#5FD3C8", desc:"برنامج المستثمرين الشهير: تعرض فكرة، وتتفاوض، وتتكلم أرقام وفلوس"},
  {id:"br", emoji:"🎤", name:"الباتل راب", color:"#C8DC6E", desc:"نطق وقوافي وكلام الشارع، وتكتب bars بنفسك"},
  {id:"ps", emoji:"🧠", name:"تحليل الشخصيات والعلاقات", color:"#D29BE8", desc:"تحلل الناس والعلاقات والمحتوى بالإنجليزي"},
  {id:"ai", emoji:"🤖", name:"الـ AI والبرمجة", color:"#6FB8F5", desc:"تقرا docs وتتكلم تكنولوجيا"},
  {id:"cm", emoji:"🗣️", name:"الكلام الارتجالي", color:"#F49AC1", desc:"تتكلم من غير ما تفكر كتير: small talk، رأي، حكاية"},
  // case-study track: real company history (Apple) told factually; its lessons are uploaded Pro content (MCP), id mk-p...
  {id:"mk", emoji:"🎯", name:"الماركتينج والبراندينج: حكاية Apple", color:"#F5C451", casestudy:true, desc:"إزاي Apple بنت أقوى براند في العالم: الإعلانات، والعروض، والبساطة. تتعلم الماركتينج وتطبّقه على مشروعك، بالإنجليزي"},
  // explicit: street slang with real swearing (+18). Never picked by default; the learner opts in (onboarding / profile / topics),
  // and the first lesson asks once to confirm age. Its lessons are uploaded Pro content (MCP), id sl-p...
  {id:"sl", emoji:"🔥", name:"السلانج وكلام الشارع", color:"#FF8A5B", explicit:true, desc:"إنجليزي الشارع والراب والإنترنت زي ما بيتقال بجد، بالشتايم والألفاظ القاسية. للكبار بس (+18)"},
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
