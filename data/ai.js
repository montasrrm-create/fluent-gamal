// AI & programming track.
LESSONS.push(
{
  id:"ai-01", level:"B1", ar:"كلام الـ AI اللي بتسمعه كل يوم", min:8,
  intro:"<b>سامي</b> لسه بيبدأ يتعلم برمجة، وسأل صاحبته <b>نور</b> المبرمجة: «ChatGPT ده بيعرف كل حاجة إزاي؟». ردها هو القصة دي. هتفهم الـ AI بيشتغل إزاي من جوه، وإمتى تصدّقه وإمتى تراجعه، والكلمات اللي بتقابلها في أي فيديو أو مقال عن الذكاء الاصطناعي. سامي ونور هيكملوا معاك في الدروس الجاية.",
  words:[
    ["prompt","الأمر / السؤال اللي بتكتبه للـ AI","Write a clear prompt."],
    ["model","النموذج","ChatGPT is a large language model."],
    ["train","يدرّب","The model was trained on text."],
    ["dataset","مجموعة البيانات","They used a huge dataset."],
    ["accurate","دقيق","The answer wasn't accurate."],
    ["hallucinate","يألّف معلومة غلط (الـ AI)","AI models sometimes hallucinate."],
    ["replace","يحل محل / يستبدل","Will AI replace teachers?"],
    ["tool","أداة","AI is a powerful tool."],
  ],
  gloss:[["invent","يألّف / يخترع"]],
  story:{title:"How Does an AI Chatbot Work?", text:
`"How does it know everything?" Sami asked. Nour, a software developer, smiled. "It doesn't know everything. Let me explain."

When you type a [prompt] into an AI chatbot, it feels like magic. But what's really happening?

An AI [model] is a huge program that has been [trained|train] on a massive [dataset] — billions of pages of text from books and websites. During training, it learns patterns: which words usually come after other words, and how ideas connect.

That's why AI can write emails, code, and even poems. But it isn't perfect. Sometimes the answer isn't [accurate], and sometimes the model [hallucinates|hallucinate] — it confidently [invents|invent] facts that aren't true.

So, will AI [replace] humans? Most experts think AI is a [tool]: people who learn to use it well will replace people who don't.

"So use it," Nour said, "but always check it."`},
  skill:{name:"فهم الـ AI من جوه", title:"الـ AI مش بيعرف، الـ AI بيتوقّع: إمتى تصدّقه وإمتى تراجعه", html:
`<p>الـ <span class="en">LLM</span> (زي ChatGPT و Claude) في الأساس بيعمل حاجة واحدة: يتوقّع الكلمة اللي جاية (بالظبط: الـ <span class="en">token</span> اللي جاي، وده ممكن يبقى حتة من كلمة). اتدرّب على كمية نصوص ضخمة، فاتعلم إيه اللي غالبًا بييجي بعد إيه. هو مش بيدوّر في قاعدة بيانات فيها «الحقيقة».</p>
<p>عشان كده بيكتب بنفس الثقة وهو صح وهو غلطان. ده الـ <span class="en">hallucination</span>.</p>
<p><b>قاعدة الإشارة:</b></p>
<ul><li>✅ <b>أخضر، استخدمه براحتك:</b> صياغة إيميل، تلخيص نص إنت مدّيهوله، شرح فكرة، أفكار أولية، كود صغير تقدر تجرّبه بنفسك.</li><li>⚠️ <b>أصفر، راجع:</b> أرقام وتواريخ وأسماء ومراجع، وأي خبر حصل قريب.</li><li>❌ <b>أحمر، ماتعتمدش عليه لوحده:</b> قرار طبي أو قانوني أو فلوس كبيرة.</li></ul>
<p>💡 جرّبها النهارده: اسأل أي AI عن حاجة إنت فاهمها كويس (مدينتك، شغلك، لعبة بتحبها)، وشوف هيغلط فين. كده هتعرف حدوده بنفسك.</p>`,
  terms:[["LLM (large language model)","موديل لغوي كبير"],["next-word prediction","توقّع الكلمة اللي جاية"],["hallucination","معلومة غلط بتتقال بثقة"],["fact-check","يتأكد من المعلومة"]]},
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
  translate:[
    {ar:"الموديل اتدرّب على ملايين الكتب والمواقع.", en:"The model was trained on millions of books and websites."},
    {ar:"ساعات الـ AI بيألّف معلومات مش حقيقية وبيقولها بثقة.", en:"Sometimes AI hallucinates and confidently invents facts that aren't true."},
    {ar:"الناس اللي بتستخدم الـ AI كويس هتاخد مكان اللي مابيستخدموهوش.", en:"People who use AI well will replace people who don't."}
  ],
  shadow:["Write a clear and specific prompt.","The model was trained on a huge dataset.","Sometimes AI models hallucinate."],
  mission:["Explain to a friend in 4–6 sentences how an AI chatbot works. Use 'was trained on', 'dataset' and 'hallucinate'. Then give one task where you trust AI and one where you always check its answer, and say why.","اشرح زي ما نور شرحت لسامي: اتدرّب على إيه، وبيغلط ليه، وإمتى تصدّقه وإمتى تراجعه."]
},
{
  id:"ai-02", level:"A2", ar:"اقرا الـ docs: أوامر وتعليمات", min:8,
  intro:"<b>سامي</b> عايز يجرّب أول مشروع حقيقي، فـ<b>نور</b> بعتتله مشروع على GitHub وقالتله: «اقرا الـ README الأول». أي برنامج بييجي معاه دليل استخدام (documentation)، مكتوب كله بأسلوب الأوامر: اعمل كذا، واتأكد من كذا. بعد الدرس ده هتقرا أي setup guide وإنت فاهم، وهتعرف ترتيب قرايته اللي بيوفّر ساعات.",
  note:{title:"لغة التعليمات", html:
`<p>التعليمات بتبدأ بالفعل على طول: <span class="en"><b>Install</b> the package. <b>Run</b> the command.</span></p>
<p><b class="en">make sure</b> = اتأكد إن — <span class="en">Make sure you have Node 18 or later.</span></p>
<p><b class="en">Before / After + ing</b>: <span class="en"><b>Before running</b> the app, <b>install</b> the dependencies.</span></p>
<p><b class="en">If … , …</b>: <span class="en"><b>If</b> you get an error, <b>restart</b> the server.</span></p>`,
  ex:["Make sure you're logged in.","Before deploying, run the tests.","If it doesn't work, close it and try again."]},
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
  gloss:[["dashboard","لوحة التحكم"],["dependencies","المكتبات اللي المشروع محتاجها"],["npm install","أمر بينزّل المكتبات"],["upload","يرفع (ملف على النت)"],["npm run dev","أمر بيشغّل المشروع على جهازك"],["browser","المتصفح (Chrome مثلًا)"]],
  story:{title:"Getting Started", text:
`Welcome! This guide will help you [set up] the project in five minutes.

1. [Sign up|sign up] for a free account, then [log in|log in] to the [dashboard].
2. [Make sure|make sure] your computer meets the [requirements|requirement]: Node.js 18 or later.
3. [Install] the [dependencies] by [running|run] [npm install].
4. Before starting the server, copy the example environment file and add your API key. Never share this key or [upload] it to GitHub.
5. Run [npm run dev] and open the local link in your [browser].

When you're ready, [deploy] your app with one click. If something goes wrong, check the logs or open an issue on GitHub.`},
  skill:{name:"قراية الـ docs", title:"الـ README مش رواية: اقراه بالترتيب ده وهتوفّر ساعات", html:
`<p>أغلب المشاكل اللي المبتدئين بيقعوا فيها، حلّها مكتوب في الـ docs. بس محدش بيقراها بالترتيب. اقراها كده:</p>
<ol><li><b>الـ <span class="en">requirements</span> الأول:</b> لو المشروع عايز Node 18 وعندك 16، هتاخد errors غريبة. اكتب <code>node -v</code> واتأكد قبل أي حاجة.</li><li><b>نفّذ الخطوات بالترتيب:</b> ماتنطّش خطوة. <span class="en">install</span> قبل <span class="en">run</span>.</li><li><b>الإعدادات السرية:</b> الـ <span class="en">API key</span> بيتحط في ملف <code>.env</code>. ⚠️ عمره ما يترفع على GitHub ولا يتبعت لحد، لأنه زي باسورد بيتحسب عليك فلوسه.</li><li><b>لو ظهر error:</b> اقرا الرسالة لآخرها، وانسخ أهم سطر فيها بالظبط في البحث أو في الـ <span class="en">Issues</span> بتاعة المشروع. غالبًا حد قابله قبلك.</li></ol>
<p>💡 الـ docs مكتوبة بالأوامر (<span class="en">Install, Run, Make sure</span>)، فلو فهمت الأفعال دي هتفهم معظم أي دليل.</p>
<p>نفس الترتيب ينفع في أي حاجة: جهاز جديد، أو ورق حكومي، أو امتحان. المتطلبات الأول، وبعدين الخطوات.</p>`,
  terms:[["README","ملف الشرح الأساسي للمشروع"],["dependencies","المكتبات اللي المشروع محتاجها"],["environment variable","إعداد سري بيتحط بره الكود"],["changelog","سجل التغييرات في كل نسخة"]]},
  gaps:[
    ["___ for a free account to get started.","Sign up"],
    ["___ you have the latest version before you continue.","Make sure"],
    ["___ the following command in your terminal.","Run"],
    ["We'll ___ the new version to production tonight.","deploy"],
    ["It takes 5 minutes to ___ the project.","set up"],
  ],
  quiz:[
    ["\"Sign up\" vs \"log in\":",["Same thing","Sign up = create a new account; log in = enter an existing one","Log in = create account","Sign up = leave the app"],1,"<b>sign up</b> مرة واحدة أول مرة، وبعد كده <b>log in</b> كل مرة."],
    ["Before ___ the app, install the dependencies.",["run","to run","running","ran"],2,"بعد <b>before / after</b> بنحط <b>-ing</b>."],
    ["\"Make sure you save your work\" means…",["Save your work maybe","Be certain that you save your work","Don't save","Make your work"],1,"<b>make sure</b> = اتأكد."],
    ["\"Deploy\" means…",["remove the app","put the app on a server for people to use","design the app","download the app"],1,"<b>deploy</b> = ترفع التطبيق على سيرفر والناس تقدر تستخدمه."],
  ],
  order:[
    {en:"Make sure you have the latest version", ar:"اتأكد إن عندك آخر نسخة"},
    {en:"Before running the app install the dependencies", ar:"قبل ما تشغّل التطبيق، نزّل الحاجات اللي محتاجها"}
  ],
  translate:[
    {ar:"اتأكد إن عندك آخر نسخة قبل ما تكمّل.", en:"Make sure you have the latest version before you continue."},
    {ar:"قبل ما تشغّل السيرفر، حط الـ API key بتاعك في الملف.", en:"Before running the server, add your API key to the file."},
    {ar:"لو ظهرلك error، اقرا الرسالة كويس وبعدين دوّر عليها.", en:"If you get an error, read the message carefully and then search for it."}
  ],
  shadow:["Sign up for a free account.","Make sure you're logged in.","Before deploying, run the tests."],
  mission:["Write a short README with 4–6 steps for something you know well (an app, a meal, a game). Start each step with an action word (Install, Open, Add…), and include one requirement, one 'Make sure…', one 'Before running…' and one 'If you get an error…' tip.","كل خطوة تبدأ بفعل: Install / Open / Add. واكتب متطلب واحد، و Make sure، و Before + ing، ونصيحة لو حصل error."]
},
{
  id:"ai-03", level:"B1", ar:"اشرح مشروعك: إزاي اتعمل", min:8,
  intro:"<b>سامي</b> اتعلم يقرا الـ docs وبنى أول مشروع حقيقي، ودلوقتي عنده إنترفيو في شركة بره. وأصعب سؤال: «احكيلي عن مشروع إنت فخور بيه». هتتعلم تشرح أي مشروع بالإنجليزي: بيعمل إيه، واتعمل بإيه، وإيه التحدي، والنتيجة بالأرقام. وده ينفع في الفريلانس والإنترفيو وأي شغل بره.",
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
  ex:["It's a web app that helps users learn English.","It was built with JavaScript.","The biggest challenge was speech recognition.","As a result, users can practice speaking."]},
  gloss:[["dashboard","لوحة التحكم"]],
  story:{title:"Interview: 'Tell Me About Your Project'", text:
`The interviewer looked at Sami's CV. "So, tell me about a project you're proud of."

Sami took a breath. "Sure. It's a web app that helps small shops manage their orders. I [built|build] it with Next.js and Firebase. The main [feature] is a [dashboard] where the owner can see all orders in real time."

"Interesting. What was the biggest [challenge]?"

"At first, the app was slow, because it loaded all the data at once. Many [users|user] complained. So I changed it to load data page by page. That [fixed|fix] the problem and [improved|improve] the speed by about 60%."

"Any [bugs|bug] you remember?"

"Plenty! But now the app [handles|handle] around two thousand orders a day without problems."

The interviewer smiled and wrote something down. Two days later, Sami got the job.`},
  skill:{name:"تحكي عن شغلك", title:"طريقة STAR: إجابة الإنترفيو اللي بتفضل في دماغ اللي بيسمعك", html:
`<p>أغلب الناس بتجاوب «احكيلي عن مشروعك» بقايمة تكنولوجيات: React و Firebase و… واللي بيسمع بينسى. الأحسن تحكيها قصة صغيرة بطريقة <b class="en">STAR</b>، زي سامي بالظبط:</p>
<ul><li><b class="en">S — Situation:</b> الموقف. «تطبيق لمحلات صغيرة، وكان بطيء».</li><li><b class="en">T — Task:</b> كان مطلوب منك إيه. «أخلّيه أسرع».</li><li><b class="en">A — Action:</b> إنت عملت إيه بالظبط. «خليته يحمّل الداتا صفحة صفحة (<span class="en">pagination</span>) بدل ما يحمّلها كلها مرة واحدة».</li><li><b class="en">R — Result:</b> النتيجة <b>برقم</b>. «السرعة اتحسنت حوالي 60%، ودلوقتي بيستحمل 2000 طلب في اليوم».</li></ul>
<p>💡 الـ Result أهم جزء، وهو اللي الناس بتنساه. رقم واحد بيقنع أكتر من عشر صفات حلوة.</p>
<p>⚠️ في جزء الـ Action قول <span class="en">I</span> مش <span class="en">we</span>: اللي بيعمل الإنترفيو عايز يعرف إنت عملت إيه.</p>
<p>الطريقة دي تنفع في أي إنترفيو حتى لو مش برمجة: مشكلة في الشغل، مشروع في الكلية، أو حتى عميل زعلان وراضيته.</p>`,
  terms:[["STAR method","موقف، مهمة، تصرف، نتيجة"],["pagination","تقسيم الداتا لصفحات"],["impact","الأثر / النتيجة الحقيقية"]]},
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
  translate:[
    {ar:"ده تطبيق ويب بيساعد المحلات الصغيرة تنظّم طلباتها.", en:"It's a web app that helps small shops manage their orders."},
    {ar:"أكبر تحدي كان السرعة، فغيّرت طريقة تحميل الداتا.", en:"The biggest challenge was speed, so I changed how the data loads."},
    {ar:"التطبيق اتعمل بـ JavaScript، وبيتعامل مع ألفين طلب في اليوم.", en:"The app was built with JavaScript, and it handles two thousand orders a day."}
  ],
  shadow:["It's a web app that helps small businesses.","It was built with JavaScript and Firebase.","The biggest challenge was speed."],
  mission:["Answer the interview question 'Tell me about a project you're proud of' in 4–6 sentences using STAR: the situation, your task, what YOU did, and the result with a number. Any project works: an app, a school project or an event you organised.","الترتيب: Situation ثم Task ثم Action ثم Result. استخدم It's a… that helps…، و was built with، وخلّي النتيجة رقم (by 30%، 500 users)."]
},
{
  id:"ai-04", level:"B1", ar:"مستقبل الـ AI: إديني رأيك وتوقّعك", min:8,
  intro:"<b>سامي</b> خد الشغل! بس في أول أسبوع سمع زمايله بيتناقشوا: «الـ AI هياخد شغلنا؟». الشركة عزمت خبيرين يردّوا، وكل واحد شايفها بشكل مختلف. هتتعلم تتوقّع وتقول رأيك بثقة، والفرق بين will و going to و might، وإزاي تحوّل القلق من الـ AI لخطة.",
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
`At a talk at Sami's new company, two experts were asked the same question: "What will AI look like in ten years?"

The first one said: "[In my opinion|in my opinion], AI will be everywhere — in our phones, cars and homes. I'm [convinced|I'm convinced (that)] that it will create more jobs than it destroys. For young people, it's a huge [opportunity]."

The second expert was more careful. "Nobody can [predict] the future. AI might make life easier, but it could also be a serious [threat] — to privacy, to jobs, even to democracy. It's [likely|likely / unlikely] that many simple jobs will disappear."

Both agreed on one thing: "[It depends on|it depends on] us. AI is going to be as good or as bad as the people who use it."

After the talk, Sami opened a notebook and started a list: "Things AI can do for me. Things only I can do."`},
  skill:{name:"خطتك مع الـ AI", title:"ماتسألش «الـ AI هياخد شغلي؟» اسأل «أنهي جزء من شغلي؟»", html:
`<p>الـ AI مابياخدش «وظايف» مرة واحدة، بياخد <b>مهام</b>. عشان كده أذكى طريقة إنك تقسّم شغلك لمهام، وتحط كل مهمة في خانة من تلاتة:</p>
<ul><li><b>الـ AI يعملها</b> (<span class="en">automate</span>): حاجات متكررة زي تلخيص اجتماع أو ترجمة أولية.</li><li><b>الـ AI يساعدك فيها</b> (<span class="en">augment</span>): كود، تقارير، أفكار. إنت بتراجع وتقرر.</li><li><b>إنت بس:</b> تفهم العميل، تاخد قرار، تتحمّل المسؤولية، تتفاوض.</li></ul>
<p><b>مثال:</b> سامي لقى إن أسبوعه فيه حوالي 10 ساعات كود متكرر (الـ AI يساعد)، و 5 ساعات اجتماعات وفهم طلبات العملا (هو بس). الخطة: يتعلم يستخدم الـ AI في الأولى عشان يوفّر وقت، ويقوّي نفسه في التانية.</p>
<p>💡 ولما تسمع أي توقّع عن المستقبل، اسأل 3 أسئلة: مين اللي بيقول؟ عنده دليل؟ وبيقول <span class="en">will</span> (متأكد) ولا <span class="en">might</span> (احتمال)؟ الخبير الأمين غالبًا بيقول <span class="en">It depends</span>.</p>`,
  terms:[["automate","تخلّي الآلة تعمل المهمة لوحدها"],["augment","تقوّي شغل الإنسان وتساعده"],["upskill","تتعلم مهارات جديدة"]]},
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
  translate:[
    {ar:"في رأيي، الـ AI هيعمل وظايف أكتر من اللي هياخدها.", en:"In my opinion, AI will create more jobs than it destroys."},
    {ar:"أنا قررت خلاص، هتعلم أستخدم أدوات الـ AI السنة دي.", en:"I've already decided. I'm going to learn AI tools this year."},
    {ar:"مش متأكد، بس ممكن يغيّر شغلي. ده بيعتمد علينا.", en:"I'm not sure, but it might change my job. It depends on us."}
  ],
  shadow:["In my opinion, AI will create more jobs.","It depends on how we use it.","I'm going to learn how to use AI tools."],
  mission:["Split your job (or the job you want) into three tasks: one AI will do, one AI might help with, and one only a human can do. Write 4–6 sentences with will, might and going to, and end with your plan: 'I'm going to…'.","زي سامي: قسّم الشغل لمهام. will للتوقع، و might للاحتمال، و going to لخطتك. وابدأ بعبارة رأي زي In my opinion."]
}
);
