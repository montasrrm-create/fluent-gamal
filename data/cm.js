// Communication / speaking track — fluency tools for improvised speaking.
LESSONS.push(
{
  id:"cm-01", level:"A2", ar:"إزاي تكسب وقت وإنت بتفكر (fillers)", min:7,
  intro:"أكبر مشكلة في الكلام الارتجالي إنك بتسكت وإنت بتدوّر على الكلمة. حتى أصحاب اللغة نفسهم بيستخدموا عبارات يكسبوا بيها وقت. اتعلمهم وهتتكلم بسلاسة أكتر.",
  note:{title:"عبارات تكسب بيها ثواني", html:
`<p><b>تفكر</b>: <span class="en">Well… / Let me think… / Hmm, that's a good question.</span></p>
<p><b>تدوّر على كلمة</b>: <span class="en">How can I say this… / What's the word… / It's like a…</span></p>
<p><b>توضّح</b>: <span class="en">I mean… / What I'm trying to say is…</span></p>
<p><b>صراحة</b>: <span class="en">To be honest… / Actually…</span></p>
<p>💡 لو مش فاكر الكلمة، <b>اوصفها</b>: <span class="en">"It's the thing you use to open a bottle"</span> بدل ما تسكت.</p>`,
  ex:["Well, let me think about that.","To be honest, I'm not sure.","How can I say this… it's like a small car.","What I'm trying to say is that I need more time."]},
  words:[
    ["well…","طيب… / بص…","Well, it depends."],
    ["let me think","خليني أفكر","Hmm, let me think."],
    ["to be honest","بصراحة","To be honest, I didn't like it."],
    ["I mean","أقصد","It's good. I mean, it's not perfect."],
    ["actually","في الحقيقة","Actually, I've never been there."],
    ["kind of like","حاجة زي","It's kind of like a game."],
  ],
  story:{title:"A Real Conversation", text:
`"So, what do you do?"
"[Well…|well…], I'm a developer. [I mean|I mean], I build websites and apps, mostly for small businesses."
"Cool! Do you enjoy it?"
"[To be honest|to be honest], it depends on the day. Some days it's amazing, some days it's… how can I say this… [kind of like|kind of like] fighting with a computer for ten hours."
"Ha! What's the hardest part?"
"Hmm, [let me think]. [Actually|actually], it's not the code. It's understanding what the client really wants."

Notice: the speaker isn't perfect, but he never stops. He uses small phrases to think, and the conversation keeps flowing.`},
  gaps:[
    ["___, I've never tried sushi. Is it good?","Actually"],
    ["Hmm, ___ about it and I'll tell you tomorrow.","let me think"],
    ["___, I didn't like the movie. It was boring.","To be honest"],
    ["It's a good job. ___, the salary isn't great, but I like it.","I mean"],
  ],
  quiz:[
    ["You forgot the word \"corkscrew\". Best strategy:",["Stop talking","Say it in Arabic","Describe it: \"the thing you use to open a bottle\"","Change the topic"],2,"وصف الحاجة أحسن بكتير من السكوت."],
    ["Someone asks a hard question. You say:",["…… (silence)","That's a good question. Let me think…","No.","I don't speak English."],1,"عبارة زي دي بتكسبك ثانيتين تفكر فيهم."],
    ["\"To be honest\" is used to…",["lie","say what you really think","finish a conversation","say hello"],1,"<b>to be honest</b> = بصراحة."],
  ],
  order:[
    {en:"To be honest I'm not sure", ar:"بصراحة، أنا مش متأكد"},
    {en:"Let me think about it", ar:"سيبني أفكر فيها"}
  ],
  shadow:["Well, let me think about that.","To be honest, I'm not really sure.","How can I say this… it's kind of like a game."],
  mission:["Answer without stopping for 45–60 seconds: What's the best and worst thing about your city? Use at least 3 fillers.","الهدف إنك ماتسكتش. الغلط مش مشكلة، المهم إنك تكمّل."]
},
{
  id:"cm-02", level:"B1", ar:"قول رأيك، واتفق واختلف بأدب", min:8,
  intro:"العبارات اللي بتخليك تشارك في أي نقاش أو اجتماع، وتقول «لأ» من غير ما تبان قليل الذوق.",
  words:[
    ["I agree (with you)","أنا متفق معاك","I totally agree with you."],
    ["I see your point, but…","فاهم قصدك، بس…","I see your point, but it's expensive."],
    ["I'm not so sure about that","مش متأكد من ده (= مش موافق بأدب)","Hmm, I'm not so sure about that."],
    ["exactly","بالظبط","Exactly! That's what I mean."],
    ["on the other hand","من ناحية تانية","On the other hand, it's risky."],
    ["fair enough","ماشي / عندك حق","Fair enough, let's try it."],
  ],
  note:{title:"ماتقولش: I am agree", html:
`<p>agree فعل مش صفة:</p>
<p class="en">✅ I agree. ❌ I am agree.</p>
<p class="en">✅ I don't agree / I disagree. ❌ I am not agree.</p>
<p><b>اختلف بأدب</b> (أصحاب اللغة نادرًا مايقولوا «You're wrong» في وش حد):</p>
<p class="en">I see your point, but… / I'm not so sure about that. / That's true, but on the other hand…</p>`,
  ex:["I totally agree with you.","I see your point, but I think it's too early.","Fair enough. Let's try it your way."]},
  story:{title:"The Team Meeting", text:
`"I think we should launch the app next week," said Mai.

"[Exactly|exactly]! We're ready," said Hassan. "[I agree|I agree (with you)] with Mai."

Omar wasn't convinced. "[I see your point, but|I see your point, but…] there are still some bugs. If users see them on day one, they won't come back."

"That's true," Mai replied. "[On the other hand|on the other hand], if we wait too long, our competitor might launch first."

"[I'm not so sure about that|I'm not so sure about that]," said Omar. "Their app still looks far from ready."

After a long discussion, Mai said, "OK, how about two weeks?" Omar smiled. "[Fair enough]."`},
  gaps:[
    ["I totally ___ with you. It's a great idea.","agree"],
    ["I see your ___, but I think it's too expensive.","point"],
    ["It's cheap. On the other ___, the quality is bad.","hand"],
    ["\"Let's meet at 6 instead.\" — \"___ enough.\"","Fair"],
  ],
  quiz:[
    ["Which is correct?",["I am agree with you.","I agree with you.","I agreeing with you.","I am agreed you."],1,"<b>I agree</b> من غير am."],
    ["Polite way to disagree with your manager:",["You're wrong.","No way!","I see your point, but I have a different idea.","That's stupid."],2,"<b>I see your point, but…</b>"],
    ["\"Fair enough\" means…",["That's not fair","OK, that's reasonable","Enough talking","I'm angry"],1,"<b>fair enough</b> = ماشي، كلامك معقول."],
  ],
  order:[
    {en:"I see your point but I disagree", ar:"فاهم قصدك، بس أنا مش موافق"},
    {en:"I totally agree with you", ar:"أنا موافقك تمامًا"}
  ],
  shadow:["I totally agree with you.","I see your point, but I'm not so sure.","On the other hand, it's a big risk."],
  mission:["Give your opinion: \"Is university necessary to be successful?\" Then imagine someone disagrees with you — answer them politely.","استخدم In my opinion و I see your point, but و On the other hand."]
},
{
  id:"cm-03", level:"A2", ar:"احكي حكاية: كان بيحصل… وفجأة", min:8,
  intro:"حكي القصص من أهم مهارات الكلام. هتتعلم ترتّب الأحداث وتستخدم الماضي البسيط مع الماضي المستمر.",
  note:{title:"كنت بعمل… لما حصل…", html:
`<p><b>الخلفية (كان بيحصل)</b> ← <span class="en">was / were + ing</span><br>
<b>الحدث المفاجئ</b> ← past simple</p>
<p class="en">I <b>was walking</b> home <b>when</b> my phone <b>rang</b>.</p>
<p class="en"><b>While</b> I <b>was cooking</b>, the lights <b>went</b> out.</p>
<p><b>رتّب الأحداث</b>: <span class="en">First… / Then… / After that… / Suddenly… / In the end… / Eventually…</span></p>`,
  ex:["I was sleeping when someone knocked on the door.","While we were talking, the boss walked in.","Suddenly, everything went dark.","In the end, everything was fine."]},
  words:[
    ["suddenly","فجأة","Suddenly, it started to rain."],
    ["while","وإحنا / في الوقت اللي","While I was driving, I saw him."],
    ["eventually","في الآخر (بعد وقت)","Eventually, we found the hotel."],
    ["after that","بعد كده","After that, we went home."],
    ["realise","يكتشف / ياخد باله","I realised I had lost my wallet."],
    ["embarrassing","محرج","It was so embarrassing!"],
  ],
  story:{title:"The Worst Interview Ever", text:
`Last year, I had a job interview at a big company. I was really nervous, and I couldn't sleep. [After that|after that], of course, I woke up late.

I was running to the metro [while|while] I was eating a sandwich. [Suddenly], I dropped it on my white shirt. There was no time to change.

When I arrived, the interviewer was waiting. While I was explaining my experience, I [realised|realise] that my phone was ringing loudly — it was my mum. It was so [embarrassing]!

But I laughed and said, "Sorry, she's more nervous than me." The interviewer laughed too. [Eventually], I got the job. Sometimes being honest works better than being perfect.`},
  gaps:[
    ["I was watching TV ___ the lights went out.","when"],
    ["___ I was cooking, my friend called.","While"],
    ["We waited for hours. ___, the bus arrived.","Eventually"],
    ["I was walking home when it ___ to rain.","started"],
    ["When I got to the station, I ___ I had lost my ticket.","realised"],
  ],
  quiz:[
    ["I ___ a shower when the doorbell rang.",["took","was taking","am taking","take"],1,"خلفية مستمرة ← <b>was taking</b>، والجرس حدث مفاجئ ← <b>rang</b>."],
    ["While they ___ football, it started to rain.",["played","were playing","was playing","are playing"],1,"they ← <b>were</b> + ing."],
    ["Best word: \"We got lost three times. ___, we found the place.\"",["Suddenly","Eventually","While","When"],1,"<b>eventually</b> = في الآخر بعد مجهود أو وقت."],
  ],
  order:[
    {en:"I was walking home when my phone rang", ar:"كنت ماشي مروّح لما موبايلي رن"},
    {en:"Suddenly everything went dark", ar:"فجأة الدنيا ضلمت"}
  ],
  shadow:["I was walking home when my phone rang.","Suddenly, everything went dark.","Eventually, everything turned out fine."],
  mission:["Tell a short story about something funny, scary or embarrassing that happened to you. Use was/were + ing, when, suddenly and eventually.","اتكلم بالمايك دقيقة. ماتوقفش، واستخدم fillers لو احتجت."]
},
{
  id:"cm-04", level:"A2", ar:"حروف الجر اللي بتلزق في الكلام", min:8,
  intro:"حروف الجر (in و on و at و for…) بتلخبط ناس كتير. الحل إنك ماتحفظهاش لوحدها: احفظها مع الكلمة اللي قبلها كقطعة واحدة. هنشوفها في رسالة كتبها واحد لنفسه في المستقبل.",
  note:{title:"احفظها قطعة واحدة", html:
`<p><b>فعل + حرف</b>: <span class="en">depend <b>on</b>, listen <b>to</b>, wait <b>for</b>, look <b>for</b>, think <b>about</b>, belong <b>to</b>, apply <b>for</b></span></p>
<p><b>صفة + حرف</b>: <span class="en">good <b>at</b>, interested <b>in</b>, afraid <b>of</b>, proud <b>of</b>, married <b>to</b>, angry <b>with</b> (someone), excited <b>about</b></span></p>
<p>⚠️ أخطاء العرب الشهيرة:<br>
<span class="en">❌ married with → ✅ married <b>to</b></span><br>
<span class="en">❌ depend of → ✅ depend <b>on</b></span><br>
<span class="en">❌ discuss about → ✅ discuss (من غير حرف)</span></p>`,
  ex:["I'm interested in psychology.","She's really good at coding.","It depends on the price.","He's married to a doctor."]},
  words:[
    ["interested in","مهتم بـ","I'm interested in business."],
    ["good at","شاطر في","He's good at football."],
    ["afraid of","خايف من","I'm afraid of heights."],
    ["proud of","فخور بـ","I'm proud of you."],
    ["depend on","يعتمد على","It depends on you."],
    ["wait for","يستنى","I'm waiting for the bus."],
    ["apply for","يقدّم على","I applied for a job."],
    ["listen to","يسمع لـ","Listen to me!"],
  ],
  story:{title:"A Message to My Future Self", text:
`Dear future me,

Right now, I'm [interested in|interested in] so many things: business, psychology, AI and rap. I'm [good at|good at] analysing people, but I'm still [afraid of|afraid of] speaking English in front of others.

I've decided to stop [waiting for|wait for] the "perfect moment". Every day, I [listen to|listen to] English, I practise speaking, and I write a little. My success doesn't [depend on|depend on] talent — it depends on what I do every day.

One day, I'll [apply for|apply for] a job abroad, and I'll do the interview in English without fear. When that happens, I want you to remember this message — and be [proud of|proud of] how far we've come.`},
  gaps:[
    ["I'm really interested ___ marketing.","in"],
    ["She's good ___ maths but bad at physics.","at"],
    ["It depends ___ the weather.","on"],
    ["I've been waiting ___ you for an hour!","for"],
    ["My sister is afraid ___ dogs.","of"],
    ["He's married ___ an engineer.","to"],
  ],
  quiz:[
    ["Which is correct?",["I'm interesting in music.","I'm interested in music.","I'm interested on music.","I interest in music."],1,"<b>interested in</b> = أنا مهتم. أما <b>interesting</b> فمعناها «ممتع». الفرق: The film is interesting / I'm interested."],
    ["Let's discuss ___ the plan.",["about","on","— (nothing)","of"],2,"<b>discuss</b> مابياخدش حرف جر: Let's discuss the plan."],
    ["I applied ___ a job at Google.",["to","for","in","at"],1,"<b>apply for</b> + الوظيفة، و <b>apply to</b> + الشركة."],
    ["She's very proud ___ her son.",["on","about","of","with"],2,"<b>proud of</b>."],
  ],
  order:[
    {en:"I'm interested in psychology and business", ar:"أنا مهتم بعلم النفس والبيزنس"},
    {en:"It depends on what you do every day", ar:"ده بيعتمد على اللي بتعمله كل يوم"}
  ],
  shadow:["I'm interested in psychology and business.","It depends on what you do every day.","I'm proud of how far I've come."],
  mission:["Write a short message to your future self (5–7 sentences). What are you interested in, good at, afraid of, and waiting for?","استخدم 5 تعبيرات على الأقل من الدرس."]
}
);
