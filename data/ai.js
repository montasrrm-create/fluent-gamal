// AI & programming track.
LESSONS.push(
{
  id:"ai-01", level:"B1", ar:"كلام الـ AI اللي بتسمعه كل يوم", min:8,
  intro:"بتكتب سؤال لـ ChatGPT أو Claude، وفي ثانية يرد عليك كأنه بني آدم. بيعمل كده إزاي؟ هنا الكلمات اللي بتقابلها في أي فيديو أو مقال عن الذكاء الاصطناعي، وبعد الدرس ده هتفهمها من غير ما تترجم.",
  words:[
    ["prompt","الأمر / السؤال اللي بتكتبه للـ AI","Write a clear prompt."],
    ["model","النموذج","Claude is a large language model."],
    ["train","يدرّب","The model was trained on text."],
    ["dataset","مجموعة البيانات","They used a huge dataset."],
    ["accurate","دقيق","The answer wasn't accurate."],
    ["hallucinate","يألّف معلومة غلط (الـ AI)","AI models sometimes hallucinate."],
    ["replace","يحل محل / يستبدل","Will AI replace programmers?"],
    ["tool","أداة","AI is a powerful tool."],
  ],
  story:{title:"How Does an AI Chatbot Work?", text:
`When you type a [prompt] into an AI chatbot, it feels like magic. But what's really happening?

An AI [model] is a huge program that has been [trained|train] on a massive [dataset] — billions of pages of text from books and websites. During training, it learns patterns: which words usually come after other words, and how ideas connect.

That's why AI can write emails, code, and even poems. But it isn't perfect. Sometimes the answer isn't [accurate], and sometimes the model [hallucinates|hallucinate] — it confidently invents facts that aren't true.

So, will AI [replace] humans? Most experts think AI is a [tool]: people who learn to use it well will replace people who don't.`},
  gaps:[
    ["If your ___ is clear, the AI gives better answers.","prompt"],
    ["The model was ___ on millions of documents.","trained"],
    ["Be careful — AI can ___ and invent fake facts.","hallucinate"],
    ["This information isn't ___. Check another source.","accurate"],
    ["Many people are afraid AI will ___ their jobs.","replace"],
  ],
  quiz:[
    ["\"The AI hallucinated\" means…",["It saw a ghost","It gave false information confidently","It stopped working","It became smarter"],1,"<b>hallucinate</b> في الـ AI = يطلّع معلومة غلط وكأنها حقيقة."],
    ["The model ___ on a huge dataset.",["trained","was trained","has train","is train"],1,"passive ← <b>was trained</b>، لأن الموديل هو اللي اتدرّب، مش هو اللي درّب."],
    ["A \"dataset\" is…",["a date","a collection of data","a type of computer","a password"],1,"<b>dataset</b> = مجموعة بيانات."],
    ["People who use AI well will ___ people who don't.",["replace","place","repeat","return"],0,"<b>replace</b> = ياخد مكان."],
  ],
  order:[
    {en:"The model was trained on a huge dataset", ar:"الموديل اتدرّب على كمية بيانات ضخمة"},
    {en:"AI is a powerful tool", ar:"الذكاء الاصطناعي أداة قوية"}
  ],
  shadow:["Write a clear and specific prompt.","The model was trained on a huge dataset.","Sometimes AI models hallucinate."],
  mission:["Do you think AI will replace your job (or the job you want)? Why or why not?","٣–٥ جمل. جرّب تستخدم will و might."]
},
{
  id:"ai-02", level:"A2", ar:"اقرا الـ docs: أوامر وتعليمات", min:8,
  intro:"أي برنامج أو موقع جديد بييجي معاه دليل استخدام (documentation أو README)، ومكتوب كله بأسلوب الأوامر: اعمل كذا، واتأكد من كذا. الدرس ده هيخليك تقرا أي دليل تشغيل (setup guide) وإنت فاهم.",
  note:{title:"لغة التعليمات", html:
`<p>التعليمات بتبدأ بالفعل على طول: <span class="en"><b>Install</b> the package. <b>Run</b> the command.</span></p>
<p><b class="en">make sure</b> = اتأكد إن — <span class="en">Make sure you have Node 18 or later.</span></p>
<p><b class="en">Before / After + ing</b>: <span class="en"><b>Before running</b> the app, <b>install</b> the dependencies.</span></p>
<p><b class="en">If … , …</b>: <span class="en"><b>If</b> you get an error, <b>restart</b> the server.</span></p>`,
  ex:["Make sure you're logged in.","Before deploying, run the tests.","If it doesn't work, clear the cache."]},
  words:[
    ["set up","يجهّز / يظبط","Set up your account first."],
    ["sign up","يعمل حساب جديد","Sign up for free."],
    ["log in","يسجّل دخول","Log in with Google."],
    ["install","ينزّل / يثبّت","Install the app."],
    ["run","يشغّل (أمر / برنامج)","Run the following command."],
    ["make sure","اتأكد إن","Make sure it's saved."],
    ["deploy","ينشر (الموقع / التطبيق)","Deploy to production."],
    ["requirement","متطلب","Check the requirements first."],
  ],
  story:{title:"Getting Started", text:
`Welcome! This guide will help you [set up] the project in five minutes.

1. [Sign up|sign up] for a free account, then [log in|log in] to the dashboard.
2. [Make sure|make sure] your computer meets the [requirements|requirement]: Node.js 18 or later.
3. [Install] the dependencies by [running|run] npm install.
4. Before starting the server, copy the example environment file and add your API key.
5. Run npm run dev and open the local link in your browser.

When you're ready, [deploy] your app with one click. If something goes wrong, check the logs or open an issue on GitHub.`},
  gaps:[
    ["___ for a free account to get started.","Sign up"],
    ["___ you have the latest version before you continue.","Make sure"],
    ["___ the following command in your terminal.","Run"],
    ["We'll ___ the new version to production tonight.","deploy"],
    ["It takes 5 minutes to ___ the project.","set up"],
  ],
  quiz:[
    ["\"Sign up\" vs \"log in\":",["Same thing","Sign up = create a new account; log in = enter an existing one","Log in = create account","Sign up = log out"],1,"<b>sign up</b> مرة واحدة أول مرة، وبعد كده <b>log in</b> كل مرة."],
    ["Before ___ the app, install the dependencies.",["run","to run","running","ran"],2,"بعد <b>before / after</b> بنحط <b>-ing</b>."],
    ["\"Make sure you save your work\" means…",["Save your work maybe","Be certain that you save your work","Don't save","Make your work"],1,"<b>make sure</b> = اتأكد."],
    ["\"Deploy\" means…",["delete the app","publish the app to a server","design the app","download the app"],1,"<b>deploy</b> = ترفع التطبيق على سيرفر والناس تقدر تستخدمه."],
  ],
  order:[
    {en:"Make sure you have the latest version", ar:"اتأكد إن عندك آخر نسخة"},
    {en:"Before running the app install the dependencies", ar:"قبل ما تشغّل التطبيق، نزّل الحاجات اللي محتاجها"}
  ],
  shadow:["Sign up for a free account.","Make sure you're logged in.","Before deploying, run the tests."],
  mission:["Explain how to do something you know well (cook a dish, install an app, use a tool) as step-by-step instructions.","استخدم First, then, make sure, before + ing."]
},
{
  id:"ai-03", level:"B1", ar:"اشرح مشروعك: إزاي اتعمل", min:8,
  intro:"لو هتشتغل فريلانس أو في شركة بره، لازم تعرف تشرح مشروعك بالإنجليزي: اتعمل بإيه، وبيعمل إيه، وإيه اللي اتعلمته.",
  words:[
    ["build","يبني","I built this app with React."],
    ["feature","ميزة / خاصية","The app has a dark mode feature."],
    ["bug","خطأ في الكود","I fixed a bug."],
    ["fix","يصلّح","Can you fix this?"],
    ["user","المستخدم","Users love the new design."],
    ["handle","يتعامل مع / يدير","The server handles 1,000 requests."],
    ["improve","يحسّن","We improved the speed by 50%."],
    ["challenge","تحدّي","The biggest challenge was speed."],
  ],
  note:{title:"إزاي تشرح مشروع في إنترفيو", html:
`<p><b>1. هو إيه</b>: <span class="en">It's a … that helps users …</span></p>
<p><b>2. اتعمل إزاي</b>: <span class="en">It <b>was built with</b> … / I <b>used</b> … for …</span></p>
<p><b>3. التحدي</b>: <span class="en">The biggest challenge was … , so I …</span></p>
<p><b>4. النتيجة</b>: <span class="en">As a result, … / Now it handles …</span></p>`,
  ex:["It's a web app that helps users learn English.","It was built with JavaScript.","The biggest challenge was speech recognition.","As a result, users can practise speaking."]},
  story:{title:"Interview: 'Tell Me About Your Project'", text:
`"So, tell me about a project you're proud of."

"Sure. It's a web app that helps small shops manage their orders. I [built|build] it with Next.js and Firebase. The main [feature] is a dashboard where the owner can see all orders in real time."

"Interesting. What was the biggest [challenge]?"

"At first, the app was slow, because it loaded all the data at once. Many [users] complained. So I changed it to load data page by page. That [fixed|fix] the problem and [improved|improve] the speed by about 60%."

"Any [bugs] you remember?"

"Plenty! But now the app [handles|handle] around two thousand orders a day without problems."`},
  gaps:[
    ["I ___ this website with HTML and JavaScript.","built"],
    ["The new ___ lets users pay with their phones.","feature"],
    ["I spent all night trying to fix a ___.","bug"],
    ["We ___ the speed of the app by 40%.","improved"],
    ["The biggest ___ was finding good data.","challenge"],
  ],
  quiz:[
    ["Best way to start describing your project:",["My project very good.","It's an app that helps users …","I made project for users.","Project is app."],1,"ابدأ بـ <b>It's a … that helps …</b>"],
    ["The app ___ with Python.",["built","was built","is build","has built"],1,"passive ← <b>was built with</b>."],
    ["\"The server handles 1,000 requests\" means…",["It refuses them","It deals with them","It loses them","It holds them in hand"],1,"<b>handle</b> = يتعامل مع / يستحمل."],
    ["I ___ the bug yesterday.",["fix","fixed","have fixed yesterday","fixing"],1,"yesterday ← past simple: <b>fixed</b>."],
  ],
  order:[
    {en:"It's an app that helps users learn", ar:"ده تطبيق بيساعد المستخدمين يتعلموا"},
    {en:"It was built with JavaScript", ar:"اتعمل بـ JavaScript"}
  ],
  shadow:["It's a web app that helps small businesses.","It was built with JavaScript and Firebase.","The biggest challenge was speed."],
  mission:["Describe a project you've built or want to build (any project — tech or not). What is it, how was it made, and what was the biggest challenge?","اتبع الترتيب: what → how → challenge → result."]
},
{
  id:"ai-04", level:"B1", ar:"مستقبل الـ AI: إديني رأيك وتوقّعك", min:8,
  intro:"إزاي تتكلم عن المستقبل وتتوقع وتقول رأيك بثقة، وإنت فاهم الفرق بين will وgoing to وmight.",
  note:{title:"المستقبل بدرجات", html:
`<p><b class="en">will</b> = توقّع أو رأي — <span class="en">AI <b>will</b> change everything.</span></p>
<p><b class="en">going to</b> = خطة أو دليل قدامك — <span class="en">I'm <b>going to</b> learn Python. / Look at the clouds — it's <b>going to</b> rain.</span></p>
<p><b class="en">might</b> = احتمال — <span class="en">AI <b>might</b> replace some jobs.</span></p>
<p><b>تقول رأيك</b>: <span class="en">In my opinion… / I'm convinced that… / It depends on… / I'm not sure, but…</span></p>`,
  ex:["In my opinion, AI will create more jobs than it destroys.","I'm going to start a YouTube channel.","It might take ten years.","It depends on how we use it."]},
  words:[
    ["in my opinion","في رأيي","In my opinion, it's a good idea."],
    ["I'm convinced (that)","أنا مقتنع إن","I'm convinced it will work."],
    ["it depends on","ده بيعتمد على","It depends on the price."],
    ["likely / unlikely","غالبًا هيحصل / مستبعد","It's unlikely to happen."],
    ["predict","يتوقع","Nobody can predict the future."],
    ["threat","تهديد / خطر","Is AI a threat?"],
    ["opportunity","فرصة","This is a huge opportunity."],
  ],
  story:{title:"Two Views on the Future", text:
`Two experts were asked the same question: "What will AI look like in ten years?"

The first one said: "[In my opinion|in my opinion], AI will be everywhere — in our phones, cars and homes. I'm [convinced|I'm convinced (that)] that it will create more jobs than it destroys. For young people, it's a huge [opportunity]."

The second expert was more careful. "Nobody can [predict] the future. AI might make life easier, but it could also be a serious [threat] — to privacy, to jobs, even to democracy. It's [likely|likely / unlikely] that many simple jobs will disappear."

Both agreed on one thing: "[It depends on|it depends on] us. AI is going to be as good or as bad as the people who use it."`},
  gaps:[
    ["___, AI will change education completely.","In my opinion"],
    ["I'm not sure. It ___ the situation.","depends on"],
    ["Nobody can ___ what will happen next year.","predict"],
    ["Some people see AI as a ___, others see it as an opportunity.","threat"],
    ["I've bought the tickets. I'm ___ travel next week.","going to"],
  ],
  quiz:[
    ["I've already decided. I ___ study computer science.",["will","am going to","might","would"],1,"قرار وخطة جاهزة ← <b>going to</b>."],
    ["I'm not sure, but it ___ rain later.",["will definitely","might","is going","must"],1,"مش متأكد ← <b>might</b>."],
    ["Which is correct?",["It depends of you.","It depend on you.","It depends on you.","It's depend on you."],2,"<b>depend on</b>، مش depend of. ومع it لازم s: <b>depends</b>."],
    ["\"It's unlikely\" means…",["It will probably happen","It probably won't happen","It's impossible","I don't like it"],1,"<b>unlikely</b> = غالبًا مش هيحصل."],
  ],
  order:[
    {en:"In my opinion AI will create new jobs", ar:"في رأيي، الذكاء الاصطناعي هيعمل وظايف جديدة"},
    {en:"It depends on how we use it", ar:"ده بيعتمد على إحنا هنستخدمه إزاي"}
  ],
  shadow:["In my opinion, AI will create more jobs.","It depends on how we use it.","I'm going to learn how to use AI tools."],
  mission:["What will your life look like in 5 years? What are you going to do to get there? What might stop you?","استخدم will و going to و might، وعبارة رأي واحدة على الأقل."]
}
);
