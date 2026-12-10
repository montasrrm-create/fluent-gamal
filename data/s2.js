// Season 2 — deeper, higher-level lessons built around what makes each interest fun (see FUN-DESIGN.md).
// quiz item with correct index -1 = "what would YOU do?" (no wrong answer; the 4th field reveals what happened).
LESSONS.push(
{
  id:"hp-05", level:"B2", lvl:"B2", ar:"لغز العصاية المسروقة", min:10, drill:"g-should",
  intro:"اتعلمنا نحلل الشخصيات؛ النهارده نستخدم ده في تحقيق! عصاية <b>Professor Flitwick</b> اختفت من مكتبه في Hogwarts، والعصاية للساحر زي الموبايل لينا. المشتبه فيهم: <b>Peeves</b> شبح شقي بيحب الفوضى، و<b>Draco Malfoy</b> طالب متكبر زعلان من درجته، وطالب جديد محدش يعرفه. بيساعدك هاري وصحابه <b>Hermione</b> و<b>Ron</b> و<b>Neville</b>. اقرا الأدلة، وقول مين الحرامي.",
  words:[
    ["suspect","مشتبه فيه","There are three suspects."],
    ["evidence","دليل / أدلة","We don't have enough evidence."],
    ["clue","طرف خيط / دليل صغير","The mud on his shoes was the first clue."],
    ["alibi","حجة غياب (كنت فين وقتها)","She has a strong alibi."],
    ["motive","دافع","What was his motive?"],
    ["guilty","مذنب","He looked guilty."],
    ["innocent","بريء","She's innocent — she was in class."],
    ["accuse (someone of)","يتهم (حد بـ)","Don't accuse me of lying!"],
  ],
  gloss:[["poltergeist","شبح مشاغب بيحرّك الحاجات"],["gasp","يشهق (من الخضة)"]],
  story:{title:"The Case of the Stolen Wand", text:
`On Friday morning, Professor Flitwick's wand disappeared from his office. There were three [suspects|suspect].

Peeves the [poltergeist] loves chaos, so he had a [motive]. But Peeves can't hold real objects for long — he drops them after a few seconds. He can't have carried a wand all the way out of the castle.

Draco Malfoy was angry because Flitwick gave him a bad mark. But Draco had an [alibi]: he was in the Great Hall at breakfast, and fifty students saw him.

The third suspect was a new student called Tom Brix. Nobody knew him well. Hermione found the first [clue]: there was fresh mud on the office floor, and it had rained only near the greenhouses. Then Harry noticed Tom's boots — they were covered in the same mud.

"He must have come from the greenhouses straight to the office," said Hermione. "That's not [evidence|evidence] enough," said Ron. "Lots of people go to the greenhouses."

Then Neville [gasped|gasp]. "Wait — the greenhouses were locked on Friday. Only one person asked Professor Sprout, the plant teacher, for the key…"

Everyone turned to Tom. He looked [guilty]. "OK, OK!" he said. "I only wanted to borrow it. I should have asked." He wasn't a bad person — just a very silly one. Nobody [accused|accuse (someone of)] Malfoy again… at least, not that week.`},
  skill:{name:"التفكير زي المحقق", title:"دافع + فرصة + دليل: ماتحكمش على حد من سمعته", html:
`<p>المحققين بيسألوا 3 أسئلة قبل ما يتهموا حد:</p>
<ol><li><b>الدافع</b> (<span class="en">motive</span>): عنده سبب؟ Peeves وDraco الاتنين عندهم.</li>
<li><b>الفرصة والقدرة</b> (<span class="en">opportunity</span>): كان يقدر يعملها فعلًا؟ Peeves مايقدرش يشيل حاجة، وDraco كان في الفطار.</li>
<li><b>الدليل</b> (<span class="en">evidence</span>): فيه حاجة ملموسة؟ الطين على جزمة Tom، ومفتاح الصوبة.</li></ol>
<p>⚠️ لاحظ: الكل كان شاكك في Draco عشان سمعته وحشة. ده اسمه <span class="en">bias</span>: إنك تحكم من الصورة اللي في دماغك مش من الأدلة. واللي عملها كان أكتر واحد محدش خد باله منه.</p>
<p>وRon كان صح لما قال «الدليل ده مش كفاية»: دليل واحد = <span class="en">might have</span>، وأدلة كتير بتأكد بعض = <span class="en">must have</span>. وفاكر Neville اللي كان خجول؟ هو اللي جاب الدليل الحاسم.</p>
<p>💡 في حياتك: قبل ما تتهم حد في البيت أو الشغل، عدّي على الـ 3 أسئلة. هتوفر على نفسك خناقات كتير.</p>`,
  terms:[["motive","دافع"],["opportunity","فرصة: كان يقدر يعملها"],["bias","تحيّز / حكم مسبق"],["jump to conclusions","يحكم بسرعة من غير دليل"]]},
  note:{title:"المحقق بيتكلم عن الماضي", html:
`<p><b class="en">must have + V3</b> = أكيد حصل (عندي دليل). <span class="en">He must have come from the greenhouses.</span></p>
<p><b class="en">can't have + V3</b> = مستحيل يكون حصل. <span class="en">Peeves can't have carried it.</span></p>
<p><b class="en">might have + V3</b> = يمكن حصل (مش متأكد).</p>
<p><b class="en">should have + V3</b> = كان المفروض (وماحصلش). <span class="en">I should have asked.</span></p>`,
  ex:["He must have taken it.","She can't have done it — she was at breakfast.","I should have asked first."]},
  gaps:[
    ["Draco had an ___: fifty people saw him at breakfast.","alibi"],
    ["The mud on his boots was an important ___.","clue"],
    ["Peeves loves chaos, so he had a ___.","motive"],
    ["We can't arrest him. We need more ___.","evidence"],
    ["She was in class all morning, so she's ___.","innocent"],
  ],
  quiz:[
    ["Why can't Peeves be the thief?",["He loves Flitwick","He can't hold objects for long","He was at breakfast","He has no motive"],1,"Peeves بيوقّع الحاجات بعد ثواني، يبقى <b class='en'>he can't have carried it</b>."],
    ["\"He must have come from the greenhouses.\" How sure is Hermione?",["Not sure at all","50%","Almost 100%","She's joking"],2,"<b class='en'>must have</b> = استنتاج قوي جدًا من دليل."],
    ["Which sentence means 'it was a mistake not to ask'?",["I must have asked.","I should have asked.","I can't have asked.","I might have asked."],1,"<b class='en'>should have</b> = كان المفروض أعمل كده وماعملتش."],
    ["You're the detective. What would YOU do with Tom?",["Report him to the head of the school","Give him a second chance","Make him say sorry to Flitwick in public","Ask for more evidence first"],-1,"في القصة، Flitwick سامحه، بس خلاه ينضّف الفصل أسبوع. جرّب تقول رأيك بالإنجليزي: <span class='en'>I would… because…</span>"],
  ],
  order:[
    {en:"He must have taken the wand", ar:"أكيد هو اللي خد العصاية"},
    {en:"She can't have done it", ar:"مستحيل تكون هي اللي عملتها"},
    {en:"I should have asked first", ar:"كان المفروض أستأذن الأول"}
  ],
  translate:[
    {ar:"دراكو مستحيل يكون عملها، عشان كان في الفطار.", en:"Draco can't have done it because he was at breakfast."},
    {ar:"ماتتهمش حد إنه سرق من غير أي دليل.", en:"Don't accuse someone of stealing without any evidence."},
    {ar:"أكيد راح الصوبة الأول، فيه طين على جزمته.", en:"He must have gone to the greenhouses first; there's mud on his boots."}
  ],
  shadow:["He must have come from the greenhouses.","She can't have done it. She has an alibi.","I should have asked first."],
  mission:["Be the detective: something went missing or wrong at home, school or work. In 4–6 sentences say who had a motive, who had the chance, what evidence you have, and your conclusion. Use must have / can't have / might have.","مثال: My brother had a motive, but he can't have done it because… It must have been… because there was…"],
},
{
  id:"hp-06", level:"B1", lvl:"B1+", ar:"قبعة التصنيف: إنت من أنهي بيت؟", min:9, drill:"g-rel",
  intro:"حللنا Neville وHermione وSnape وDobby؛ النهارده الدور عليك إنت! أول ما طالب جديد يوصل Hogwarts بيلبس <b>قبعة التصنيف</b> (Sorting Hat): قبعة سحرية بتقرا شخصيتك وتختارلك بيت من 4 (زي الفرق في المدرسة): <b>Gryffindor</b> للشجعان، و<b>Hufflepuff</b> للأوفيا، و<b>Ravenclaw</b> للفضوليين، و<b>Slytherin</b> للطموحين اللي بيعرفوا يلفّوا. القبعة على راسك، ومعاها صفات شخصية مستوى أعلى.",
  words:[
    ["ambitious","طموح (عايز يوصل لفوق)","Slytherins are very ambitious."],
    ["loyal","وفي / مخلص","Hufflepuffs are loyal to their friends."],
    ["cunning","مكّار / بيعرف يلف","He's cunning — he always has a plan B."],
    ["brave","شجاع","You can be afraid and still be brave."],
    ["curious","فضولي / بيحب يعرف","Ravenclaws are curious about everything."],
    ["reckless","متهوّر","Brave is good. Reckless is dangerous."],
    ["humble","متواضع","Despite his fame, he's humble."],
    ["arrogant","متكبّر / شايف نفسه","Arrogant people rarely listen."],
  ],
  gloss:[["stool","كرسي صغير من غير ضهر"],["ambition","الطموح"]],
  story:{title:"The Hat Talks to You", text:
`You sit on the [stool]. The old hat covers your eyes, and a voice speaks inside your head.

"Hmm… interesting. You are [curious] — you ask 'why' about everything. That's a Ravenclaw quality. But I also see someone who is [ambitious]. You want to build something big, don't you?"

"Is that bad?" you think.

"Not at all. [Ambition|ambition] is only a problem when it makes people [arrogant]. The best leaders I've sorted were [humble]. They knew what they didn't know."

The hat goes quiet for a moment. "You are also [loyal]. You don't leave your friends behind. And you're [brave] — but careful. Brave people who don't think become [reckless]."

"So where do I go?"

"A person who is curious, ambitious and loyal… a [cunning|cunning] Slytherin would use that to win. A Ravenclaw would use it to understand. The choice, I think, is yours. What do you want MORE — to win, or to understand?"`},
  skill:{name:"اعرف نفسك: الصفة وظلّها", title:"كل صفة حلوة ليها ظل: حلّل نفسك زي قبعة التصنيف", html:
`<p>القبعة ماسألتكش «إنت كويس ولا وحش؟». سألتك <b>بتقدّر إيه أكتر؟</b> وده سر تحليل النفس: قيمك (<span class="en">values</span>) هي اللي بتحرك اختياراتك.</p>
<p>وكل صفة حلوة ليها «ظل» (<span class="en">shadow side</span>) لما تزيد:</p>
<ul><li><span class="en">brave</span> لو زادت تبقى <span class="en">reckless</span></li>
<li><span class="en">ambitious</span> لو زادت تبقى <span class="en">arrogant</span></li>
<li><span class="en">loyal</span> لو زادت تدافع عن صاحبك وهو غلطان</li>
<li><span class="en">curious</span> لو زادت تدخل في اللي مالكش فيه</li></ul>
<p>فاكر Hermione؟ شطارتها كانت قوتها، ولما زادت بانت «تمنظر». نفس الفكرة بالظبط.</p>
<p>💡 في حياتك: اختار أقوى صفة فيك، واكتب ظلها، وافتكر موقف واحد الظل غلبك فيه. الـ <span class="en">self-awareness</span> مش إنك تبقى كامل؛ هي إنك تعرف إمتى بتزوّدها.</p>`,
  terms:[["values","القيم: الحاجات اللي بتقدّرها"],["self-awareness","الوعي بالذات"],["shadow side","الوش السلبي للصفة"],["trait","صفة شخصية"]]},
  note:{title:"اوصف الشخص بجملة كاملة", html:
`<p>بدل ما تقول صفة لوحدها، قول <b class="en">someone who…</b>:</p>
<p><span class="en">A loyal person is <b>someone who</b> never leaves their friends.</span></p>
<p>و <b class="en">the kind of person who…</b> = النوع اللي…</p>
<p><span class="en">I'm <b>the kind of person who</b> asks too many questions.</span></p>`,
  ex:["An arrogant person is someone who never listens.","I'm the kind of person who needs to understand why.","Reckless people are people who act before they think."]},
  gaps:[
    ["She never leaves her friends behind. She's very ___.","loyal"],
    ["He jumped from the roof for a video. That's not brave, that's ___.","reckless"],
    ["He's famous but still ___. He talks to everyone.","humble"],
    ["She wants to be the CEO before 30. She's really ___.","ambitious"],
    ["He always asks 'why?'. He's so ___.","curious"],
  ],
  quiz:[
    ["What's the difference between 'brave' and 'reckless'?",["No difference","Reckless = brave without thinking","Brave = afraid of everything","Reckless = very humble"],1,"<b class='en'>reckless</b> = شجاعة من غير تفكير، وده خطر."],
    ["'Cunning' is…",["always positive","always negative","smart, but not always honest","the same as honest"],2,"<b class='en'>cunning</b> = ذكي بطريقة فيها لف ومكر. ممكن تبقى مدح أو ذم حسب السياق."],
    ["The hat asks: what do you want MORE?",["To win","To understand","To protect my people","To prove I'm brave"],-1,"مافيش إجابة غلط! to win يعني Slytherin: <span class='en'>I'm ambitious.</span> to understand يعني Ravenclaw: <span class='en'>I'm curious.</span> protect يعني Hufflepuff: <span class='en'>I'm loyal.</span> brave يعني Gryffindor: <span class='en'>I'm brave.</span>"],
    ["\"He's the kind of person ___ never says sorry.\"",["which","who","where","whose"],1,"للناس: <b class='en'>who</b>."],
  ],
  order:[
    {en:"She is someone who never stops trying", ar:"هي واحدة عمرها ما بتبطّل تحاول"},
    {en:"I'm the kind of person who asks why", ar:"أنا من النوع اللي بيسأل «ليه؟»"},
    {en:"Brave people think before they act", ar:"الشجعان بيفكروا قبل ما يتصرفوا"}
  ],
  translate:[
    {ar:"أنا من النوع اللي بيسأل «ليه» عن كل حاجة.", en:"I'm the kind of person who asks why about everything."},
    {ar:"الشجاعة حلوة، بس الشجعان اللي مابيفكروش بيبقوا متهورين.", en:"Being brave is good, but brave people who don't think become reckless."},
    {ar:"الطموح مش مشكلة إلا لو خلاك متكبّر.", en:"Ambition is only a problem when it makes you arrogant."}
  ],
  shadow:["I'm the kind of person who needs to understand why.","Ambition is only a problem when it makes you arrogant.","Brave is good. Reckless is dangerous."],
  mission:["Which Hogwarts house are you, honestly? Describe yourself with 3 words from this lesson, give a real example for each, then name the bad side of your strongest quality. Use 'I'm the kind of person who…'.","مثال: I'm loyal. I'm the kind of person who… But sometimes I defend my friends even when they're wrong."],
},
{
  id:"st-05", level:"B2", lvl:"B2", ar:"التفاوض المتقدم: counteroffer و royalty", min:10, drill:"g-if2",
  intro:"<b>ليلى</b> جت Shark Tank بأرقام قوية، فنادية وفيكتور الاتنين عايزينها. ولما أكتر من Shark يعجبه المشروع، التفاوض بيسخن. ده المستوى المتقدم من التفاوض اللي بدأناه مع تامر: العرض المضاد (counteroffer)، والـ royalty (المستثمر ياخد مبلغ ثابت على كل قطعة بتتباع)، وإمتى تقوم وتمشي.",
  words:[
    ["counteroffer","عرض مضاد","She made a counteroffer of 15%."],
    ["royalty","نسبة على كل قطعة بتتباع","I want a $2 royalty on every unit."],
    ["leverage","ورقة ضغط / نقطة قوة في التفاوض","Two offers give you leverage."],
    ["deal-breaker","حاجة تبوّظ الصفقة","No patent? That's a deal-breaker."],
    ["walk away","تقوم وتسيب الصفقة","Be ready to walk away."],
    ["margin","هامش الربح","Our margin is 60%."],
    ["scalable","ينفع يكبر بسرعة","Is this business scalable?"],
    ["due diligence","مراجعة وفحص قبل الاستثمار","The deal depends on due diligence."],
  ],
  gloss:[["skincare","منتجات العناية بالبشرة"],["come down","ينزل (في السعر أو النسبة)"]],
  story:{title:"Two Sharks, One Founder", text:
`Laila wanted $150,000 for 10% of her [skincare] brand. Each bottle sold for $30, her [margin] was 70%, and she had sold $900,000 last year. The Sharks were interested.

Nadia said, "I'll give you the $150,000, but for 25%." Laila didn't say yes. She made a [counteroffer]: "Would you do it for 15%?"

Then Victor jumped in. "I'll do $150,000 for 10% — but I want a $3 [royalty] on every bottle until I get my money back."

Now Laila had [leverage]. Two Sharks wanted her.

"If you [came down|come down] to 18%," she said to Nadia, "I'd take your deal right now."

Nadia smiled. "You're good. But 18% is a [deal-breaker] for me. I'm ready to [walk away]."

Laila looked at Victor. A royalty would hurt her cash flow, but she kept her equity. Is the business [scalable]? Yes — she could sell online all over the world.

"Deal," she said to Victor, "subject to [due diligence]." They shook hands, and the audience screamed.`},
  skill:{name:"حسبة الصفقة", title:"نسبة أكبر ولا royalty؟ حوّل كل عرض لأرقام قبل ما تختار", html:
`<p>العرضين قدام ليلى بنفس الفلوس (150 ألف دولار)، بس التمن مختلف. عشان تختار، حوّل كل عرض لأرقام:</p>
<p><b>عرض نادية:</b> 25%، يعني تقييم 150,000 ÷ 0.25 = <b>600 ألف</b> بس، وليلى شايفة شركتها بمليون ونص. وكمان ربع الشركة بيروح للأبد.</p>
<p><b>عرض فيكتور:</b> 10% (التقييم اللي ليلى طلبته) + <span class="en">$3 royalty</span>. عشان يرجّع الـ 150 ألف لازم تتباع 150,000 ÷ 3 = <b>50,000 زجاجة</b>. هي بتبيع 30,000 زجاجة في السنة (900 ألف ÷ 30)، يعني حوالي <b>20 شهر</b> الـ royalty بتاكل فيهم من الـ <span class="en">cash flow</span>.</p>
<p><b>قاعدة الـ leverage:</b> أقوى ورقة في أي تفاوض إن عندك بديل. عشان عندها عرضين، ليلى قدرت تقول <span class="en">If you came down to 18%, I'd take it</span> من غير خوف.</p>
<p>⚠️ الـ <span class="en">due diligence</span> بييجي بعد الحلقة: المستثمر بيراجع أرقامك بجد. لو كنت مكبّر حاجة في الـ pitch، الصفقة بتقع.</p>
<p>💡 في حياتك: قبل ما ترد على عرض شغل، دوّر على عرض تاني. ده الـ leverage بتاعك.</p>`,
  terms:[["royalty","مبلغ ثابت على كل قطعة بتتباع"],["leverage","ورقة ضغط في التفاوض"],["due diligence","فحص الأرقام قبل الدفع"],["dilution","نسبتك في الشركة بتقل لما حد ياخد حصة"]]},
  note:{title:"التفاوض بالشرط التاني (أشيك وأهدى)", html:
`<p>الشرط الأول مباشر: <span class="en">If you give me 15%, I'll take it.</span></p>
<p>الشرط التاني <b>أهدى وأذكى</b> في التفاوض، كأنك بتقترح مش بتفرض:</p>
<p><b class="en">If you came down to 18%, I'd take your deal.</b></p>
<p><b class="en">Would you do it for…?</b> = توافق على…؟ (أشهر جملة counteroffer)</p>`,
  ex:["Would you do it for fifteen percent?","If you came down to eighteen percent, I'd take it.","That's a deal-breaker for me."]},
  gaps:[
    ["She didn't accept. She made a ___ of 15%.","counteroffer"],
    ["I want a $2 ___ on every unit you sell.","royalty"],
    ["No patent? Sorry, that's a ___.","deal-breaker"],
    ["Having two offers gave her ___.","leverage"],
    ["If the price is too low, be ready to ___.","walk away"],
  ],
  quiz:[
    ["A royalty means the Shark gets…",["a bigger office","money from every unit sold","the whole company","nothing"],1,"<b class='en'>royalty</b> = فلوس ثابتة على كل قطعة لحد ما يرجع فلوسه أو للأبد."],
    ["Which counteroffer sounds the most professional?",["Give me 15% now!","Would you do it for 15%?","15% or I leave.","You must accept 15%."],1,"<b class='en'>Would you do it for…?</b> مؤدبة ومحترفة."],
    ["\"If you came down to 18%, I'd take it.\" Is the founder sure the Shark will agree?",["Yes, 100%","No — it's a polite suggestion","It's about the past","It's an order"],1,"الشرط التاني بيخلي العرض «اقتراح» مش أمر."],
    ["You're Laila. Which deal do you take?",["Nadia: $150k for 25%","Victor: $150k for 10% + $3 royalty","No deal — walk away","Counter again: 12% + $1 royalty"],-1,"ليلى اختارت الـ royalty عشان تحافظ على حصتها. قول اختيارك: <span class='en'>I'd take… because…</span>"],
  ],
  order:[
    {en:"Would you do it for fifteen percent", ar:"توافق تعملها بخمستاشر في المية؟"},
    {en:"If you came down I'd take it", ar:"لو نزلت شوية، كنت هوافق"},
    {en:"That is a deal-breaker for me", ar:"دي حاجة تبوّظ الصفقة بالنسبة لي"}
  ],
  translate:[
    {ar:"لو نزلت لتمنتاشر في المية، كنت قبلت عرضك دلوقتي حالًا.", en:"If you came down to eighteen percent, I'd take your deal right now."},
    {ar:"عندي عرضين، فعندي ورقة ضغط في التفاوض ده.", en:"I have two offers, so I have leverage in this negotiation."},
    {ar:"الـ royalty هتأثر على الكاش، بس هحافظ على نسبتي في الشركة.", en:"The royalty will hurt my cash flow, but I'll keep my equity."}
  ],
  shadow:["Would you do it for fifteen percent?","If you came down to eighteen percent, I'd take your deal right now.","I'm ready to walk away."],
  mission:["Two Sharks want you. Shark A offers $100k for 30%. Shark B offers $100k for 15% plus a $2 royalty. In 4–6 sentences, compare both deals with numbers, choose one, and make a polite counteroffer with 'Would you do it for…?' and 'If you…, I'd…'.","احسب: 100 ألف ÷ 30% = تقييم حوالي 333 ألف، و 100 ألف ÷ 15% = حوالي 667 ألف. والـ royalty: كام قطعة لازم تتباع عشان يرجّع فلوسه؟"],
},
{
  id:"st-06", level:"B2", lvl:"B2", ar:"ليه قالوا «I'm out»؟ الـ red flags", min:10, drill:"g-rep",
  intro:"فاكر <b>كريم</b> من درس الـ collocations؟ بعد ما شركة التوصيل قفلت، رجع بفكرة جرابات موبايل ووقف قدام 5 Sharks. وكل واحد قال «I'm out» لسبب مختلف. يا ترى اتعلم من غلطته الأولانية؟ هتعرف الـ red flags اللي بتخلي المستثمر يرفض، وتحكي اللي اتقال بالـ reported speech.",
  words:[
    ["overvalued","متقيّم بأكتر من حقه","The company is overvalued."],
    ["saturated market","سوق مليان منافسين","Phone cases are a saturated market."],
    ["customer acquisition cost","تكلفة جذب العميل الواحد","Their customer acquisition cost is too high."],
    ["patent","براءة اختراع","Do you have a patent?"],
    ["competitive advantage","ميزة تنافسية","What's your competitive advantage?"],
    ["red flag","علامة خطر","Not knowing your numbers is a red flag."],
    ["cash flow","حركة الفلوس الداخلة والخارجة","They have a cash flow problem."],
    ["break even","توصل لنقطة لا مكسب ولا خسارة","We'll break even next year."],
  ],
  gloss:[["salesman","بيّاع شاطر"],["come back","يرجع تاني"]],
  story:{title:"Five Sharks, Five 'I'm Out's", text:
`Karim was back — this time with a phone-case company. He asked for $200,000 for 5%. That meant a $4 million valuation.

Nadia said the company was [overvalued]. "You sold only $150,000 last year," she said. "I can't value you at four million."

Victor asked if Karim had a [patent]. He didn't. "Then anyone can copy you tomorrow," he said. "I'm out."

The third Shark told him that phone cases were a [saturated market]. "There are a million brands. What's your [competitive advantage]?" Karim said his cases were "really nice". That was a [red flag|red flag].

The fourth Shark asked how much it cost to get one customer. Karim said it was $40 — but each case sold for $25. "Your [customer acquisition cost] is higher than your price!" she said. "You'll never [break even]."

The last Shark was kind. He said Karim was a great [salesman] but had a [cash flow] problem. "[Come back|come back] when you know your numbers," he said. "I'm out — for now."`},
  skill:{name:"عين المستثمر", title:"5 علامات خطر بتخلي أي مستثمر يقول «I'm out»", html:
`<p>كل Shark رفض كريم لسبب، والأسباب دي هي الـ checklist اللي أي مستثمر بيمشي عليها:</p>
<ol><li><b>تقييم مبالغ فيه:</b> 4 مليون لشركة مبيعاتها 150 ألف = حوالي <b>27 مرة</b> قد مبيعاتها.</li><li><b>مفيش حماية:</b> لا <span class="en">patent</span> ولا براند قوي، يعني أي حد ينسخك بكرة.</li><li><b>سوق زحمة من غير ميزة:</b> «جراباتي حلوة» مش <span class="en">competitive advantage</span>.</li><li><b>البيعة الواحدة بتخسر:</b> جذب العميل بـ 40 دولار والجراب بـ 25، يعني خسارة 15 دولار في كل بيعة، وده قبل ما يحسب تمن الجراب نفسه.</li><li><b>مش عارف أرقامه:</b> أخطر red flag على الإطلاق. ونفس غلطة شركته الأولانية!</li></ol>
<p>💡 <b>القاعدة الذهبية:</b> المكسب اللي بيجيلك من العميل طول ما هو معاك (<span class="en">LTV</span>) لازم يكون حوالي <b>3 أضعاف</b> تكلفة جذبه (<span class="en">CAC</span>) على الأقل. كريم بيكسب أقل من 25 من العميل، وبيصرف 40 عشان يجيبه.</p>
<p>جرّب الـ checklist دي قبل ما تدخل شراكة مع حد، أو حتى قبل ما تشتري كورس بيوعدك بالمليون.</p>`,
  terms:[["CAC (customer acquisition cost)","تكلفة جذب العميل الواحد"],["LTV (lifetime value)","المكسب من العميل طول ما هو معاك"],["red flag","علامة خطر"],["moat","حماية بتمنع المنافسين ينسخوك"]]},
  note:{title:"احكي اللي اتقال (reported speech)", html:
`<p>"The company <b>is</b> overvalued." ← She said the company <b>was</b> overvalued.</p>
<p>"Do you <b>have</b> a patent?" ← He asked <b>if</b> Karim <b>had</b> a patent.</p>
<p>"You<b>'ll</b> never break even." ← She said he <b>would</b> never break even.</p>
<p><b class="en">told</b> + شخص: He <b>told him</b> that… · <b class="en">said</b> من غير شخص.</p>`,
  ex:["She said the company was overvalued.","He asked if Karim had a patent.","She told him he would never break even."]},
  gaps:[
    ["$4 million for a company with $150k sales? It's ___.","overvalued"],
    ["Without a ___, anyone can copy your product.","patent"],
    ["There are a million brands. It's a ___.","saturated market"],
    ["Not knowing your own numbers is a big ___.","red flag"],
    ["We spend as much as we earn. We just ___.","break even"],
  ],
  quiz:[
    ["$200,000 for 5% means the valuation is…",["$1 million","$2 million","$4 million","$10 million"],2,"200,000 ÷ 5% = <b>4,000,000</b>. القسمة دي هي سر الـ valuation."],
    ["\"Do you have a patent?\" → He asked…",["if Karim has a patent","if Karim had a patent","does Karim have a patent","that Karim had a patent?"],1,"السؤال المنقول: <b class='en'>asked if</b> + الزمن يرجع خطوة."],
    ["Why was the customer acquisition cost a disaster?",["It was $0","It was higher than the price","It was a patent","The market was empty"],1,"بيصرف 40 عشان يبيع حاجة بـ 25. كل بيعة = خسارة."],
    ["You're a Shark. Would you invest in Karim if he fixed ONE thing first?",["Lower the valuation","Get a patent","Lower the acquisition cost","No — I'd never invest"],-1,"معظم الـ Sharks كانوا شايفين إن تكلفة جذب العميل هي المشكلة الأكبر. قول رأيك: <span class='en'>I'd invest if he…</span>"],
  ],
  order:[
    {en:"She said the company was overvalued", ar:"قالت إن الشركة متقيّمة بأكتر من حقها"},
    {en:"He asked if he had a patent", ar:"سأله إذا كان عنده براءة اختراع"},
    {en:"Come back when you know your numbers", ar:"ارجع لما تكون فاهم أرقامك كويس"}
  ],
  translate:[
    {ar:"قالت إن الشركة متقيّمة بأكتر من حقها.", en:"She said that the company was overvalued."},
    {ar:"سأله إذا كان عنده براءة اختراع، وهو ماكانش عنده.", en:"He asked if he had a patent, and he didn't."},
    {ar:"قالتله إنه عمره ما هيوصل لنقطة التعادل بالأسعار دي.", en:"She told him that he would never break even at these prices."}
  ],
  shadow:["She said the company was overvalued.","He asked if Karim had a patent.","Your customer acquisition cost is higher than your price."],
  mission:["You're a Shark. A founder asks for $300,000 for 10%. Sales were $60,000, and a customer costs $50 to get but pays $30. In 4–6 sentences, report what you said and asked (I told her that…, I asked if…), name two red flags, and end with 'I'm out' or an offer.","التقييم = 300 ألف ÷ 10% = 3 مليون، لمبيعات 60 ألف بس. وتكلفة جذب العميل أكبر من اللي بيدفعه. احكي بالـ reported speech."],
},
{
  id:"br-05", level:"B1", lvl:"B1+", ar:"الـ Punchline: كلمة واحدة بمعنيين", min:9, drill:"g-comp",
  intro:"بعد أول open mic، <b>Nour</b> سألت <b>Ziko</b>: «ليه الجمهور صرخ على آخر سطر ليك ومش ليّا؟» الإجابة: الـ <b>punchline</b>، السطر اللي بيضرب في الآخر زي آخر جملة في النكتة. هتعرف إزاي الرابرز بيلعبوا بالكلام: كلمتين نطقهم واحد، وكلمة بمعنيين، واستعارة بتضرب.",
  words:[
    ["punchline","الجملة اللي بتضرب في الآخر","The punchline made the crowd scream."],
    ["wordplay","لعب بالكلمات","His wordplay is next level."],
    ["double meaning","معنى مزدوج","That line has a double meaning."],
    ["homophone","كلمتين نفس النطق ومعنى مختلف","'Right' and 'write' are homophones."],
    ["simile","تشبيه بـ like / as","'Cold like ice' is a simile."],
    ["metaphor","استعارة (من غير like)","'I'm a lion' is a metaphor."],
    ["flow","طريقة ركوب الكلام على البيت","Her flow is so smooth."],
    ["bars","سطور الراب / الأبيات","He wrote new bars last night."],
  ],
  gloss:[["rival","منافس"],["ceiling","السقف"],["power cut","انقطاع الكهربا"],["show up","يظهر / ييجي"],["callback","رجوع لحاجة اتقالت قبل كده"],["turn around","يلف حوالين حاجة"]],
  story:{title:"How a Punchline Works", text:
`After her first open mic, Nour had one question for Ziko: "Why did the crowd scream at your last line, but not at mine?" Ziko opened his notebook and explained.

A [punchline] is like a joke: the setup comes first, and the hit comes last. The crowd doesn't know what's coming until the final word.

The best rappers use [wordplay]. Take this line, for a rapper who should stop writing: "You have the right to stay silent, so please, stop trying to write." The words "right" and "write" sound the same. That's a [homophone]. Your brain hears one meaning, then suddenly gets the second one. Boom.

Some lines have a [double meaning]: "You're not my [rival], you're my fan. All you do is [turn around|turn around] me and make noise." A fan is a person who loves you… and the machine on the [ceiling] in August.

A [simile] uses "like" or "as": "Your bars are like a message on 'seen': everybody read them, nobody replied." A [metaphor] skips "like": "I'm the [power cut] in your summer: when I [show up|show up], your fan stops." Metaphors usually hit harder because they're more direct. And this one is a [callback]: it uses the fan from the line before again.

But even great [bars] die without [flow]. If the rhythm is wrong, the punchline lands late — and a late punchline is like a late joke. Nobody laughs.

That night, Nour wrote one rule on the first page of her notebook: "Setup first. Surprise last. And every line needs an idea."`},
  skill:{name:"بناء الـ punchline", title:"التمهيد والمفاجأة: نفس سر النكتة والإعلان والخطبة", html:
`<p>كل punchline ناجح (وكل نكتة) ماشي على <b>3 مراحل</b>:</p>
<ol><li><b>التمهيد</b> (<span class="en">setup</span>): بتخلي الجمهور يتوقع معنى معيّن. <span class="en">You have the right to stay silent…</span></li>
<li><b>التحويلة</b> (<span class="en">misdirection</span>): كلمة ليها معنيين أو نطقها زي كلمة تانية، والجمهور لسه شايف المعنى الأول بس.</li>
<li><b>الكشف</b> (<span class="en">reveal</span>): المعنى التاني يظهر في <b>آخر كلمة</b>: <span class="en">…so please, stop trying to write.</span> الدماغ يلقط الصورتين مع بعض، فيحصل الانفجار.</li></ol>
<p>⚠️ أكبر غلطة إنك تكشف المفاجأة في نص السطر. أي كلام بعد الكشف بيموّت الضحكة. عشان كده: <b class="en">Setup first. Surprise last.</b></p>
<p>💡 الـ <span class="en">callback</span>: ترجع لكلمة اتقالت قبل كده. المروحة (<span class="en">fan</span>) اتقالت في سطر، ورجعت في السطر اللي بعده مع انقطاع الكهربا، فالجمهور يحس إنك مخطط لكل حاجة.</p>
<p>⚠️ اللعب بالكلام لوحده مش كفاية: المعنى التاني لازم يقول حاجة حقيقية عن الخصم. <span class="en">fan</span> هنا بتقول «إنت مش منافسي، إنت بتلف حواليّا».</p>
<p><b>في حياتك</b>: نفس الهيكل بيعمل جملة ختام قوية في presentation أو بوست: مهّد للفكرة، وسيب الكلمة اللي بتفرق للآخر خالص.</p>`,
    terms:[["setup","التمهيد"],["misdirection","تشتيت التوقع"],["reveal","لحظة الكشف"],["callback","ترجع لكلمة اتقالت قبل كده"]]},
  note:{title:"اعمل punchline بالمقارنة", html:
`<p>المقارنة هي أسهل punchline:</p>
<p class="en"><b>Your verse is longer than</b> … · <b>You're slower than</b> … · <b>the hardest-working</b> … <b>in</b> …</p>
<p>تشبيه: <b class="en">as useful as a winter coat in August</b> · <b class="en">like a…</b></p>
<p>الكلمات اللي شبه بعض: <span class="en">break/brake · sole/soul · right/write · knight/night · bars (سطور) / bars (سجن)</span></p>`,
  ex:["Your verse is longer than the line at the bank.","You're the hardest-working fan in the building.","Your bars are like a message on seen."]},
  gaps:[
    ["'Right' and 'write' sound the same. They're a ___ pair.","homophone"],
    ["'Cold as ice' uses 'as', so it's a ___.","simile"],
    ["The last line that makes everyone scream is the ___.","punchline"],
    ["Her rhythm is perfect. She has great ___.","flow"],
    ["That line has a ___: it means two things at once.","double meaning"],
  ],
  quiz:[
    ["\"I'm the power cut in your summer.\" This is a…",["simile","metaphor","homophone","question"],1,"مافيهاش like ولا as، يبقى <b class='en'>metaphor</b>."],
    ["Which pair are homophones?",["cold / hot","right / write","fast / quick","bar / beat"],1,"<b class='en'>right</b> و <b class='en'>write</b> نفس النطق."],
    ["Why does a punchline usually come at the END of the line?",["Because rappers are lazy","So the surprise hits last","It's a grammar rule","Because of the beat only"],1,"الـ setup الأول وبعدين المفاجأة، زي النكتة بالظبط."],
    ["Pick the line YOU like most:",["You have the right to stay silent, so stop trying to write.","You're not my rival, you're my fan.","Your bars are like a message on seen.","I'm the power cut in your summer."],-1,"كلهم شغالين! الأول homophone (right / write)، والتاني fan بمعنيين، والتالت تشبيه، والرابع استعارة وcallback للمروحة. جرّب تكتب واحدة زيهم في المهمة."],
  ],
  order:[
    {en:"You're not my rival, you're my fan", ar:"إنت مش منافسي، إنت معجب بيّا"},
    {en:"Your verse is longer than the line at the bank", ar:"الكوبليه بتاعك أطول من طابور البنك"},
    {en:"I'm the power cut in your summer", ar:"أنا انقطاع الكهربا في صيفك"}
  ],
  translate:[
    {ar:"التمهيد الأول، والمفاجأة في آخر كلمة.", en:"The setup comes first, and the surprise comes at the last word."},
    {ar:"الـ punchline المتأخر زي النكتة المتأخرة: محدش بيضحك.", en:"A late punchline is like a late joke: nobody laughs."},
    {ar:"الاستعارة بتضرب أقوى من التشبيه عشان أقصر وأكتر مباشرة.", en:"A metaphor hits harder than a simile because it's shorter and more direct."}
  ],
  shadow:["You have the right to stay silent.","You're not my rival, you're my fan.","A late punchline is like a late joke."],
  mission:["Write 4 bars that end with a punchline. Lines 1 to 3 are the setup; line 4 reveals a double meaning or a homophone in its LAST word. The second meaning must say something true about your opponent. Use at least one -er than or the most.","السطور من 1 لـ 3 تمهيد، والسطر الرابع فيه المفاجأة في آخر كلمة (كلمة بمعنيين زي bars، أو كلمتين نفس النطق زي right و write). من غير شتيمة: الذكاء هو اللي بيضحّك."],
},
{
  id:"br-06", level:"B2", lvl:"B2", ar:"الرد الساحق: idioms للتحفيل بشياكة", min:9, drill:"g-too",
  intro:"آخر فصل في الحكاية: بعد سنتين، مستوى <b>Ziko</b> وقع، والليلة بيواجه <b>Venom</b>، رابر صغير مغرور بيحفّل عليه بكلام اسمه <b>trash talk</b>، و<b>Nour</b> في الصف الأول. هتتعلم تعبيرات التحفيل، و too و enough و so و such، والأهم: إزاي ترد على إهانة بذكاء من غير شتيمة.",
  words:[
    ["all bark and no bite","كلام كتير ومافيش فعل","He's all bark and no bite."],
    ["out of your league","أعلى من مستواك","This battle is out of your league."],
    ["step up","ترفع مستواك / تتقدّم للتحدي","It's time to step up."],
    ["fall off","يقع / مستواه ينزل","He used to be great, but he fell off."],
    ["talk trash","يحفّل / يتكلم بثقة على الخصم","Stop talking trash and rap."],
    ["hype","حماس مبالغ فيه / دوشة","Too much hype, too little skill."],
    ["comeback","رد قوي / رجوع بعد غياب","What a comeback!"],
    ["hold your own","تثبت وتقف قصاد الأقوى","She held her own against a legend."],
  ],
  gloss:[["costume","بدلة تنكرية"]],
  story:{title:"The Comeback", text:
`Two years after Nour's first open mic, things were different. Nour had her own fans now. And Ziko? He [fell off|fall off]. He lost two battles in a row, and new rappers laughed at him online.

Tonight he was battling Venom — young, loud, and full of [hype]. Nour was in the front row. Venom went first and [talked trash|talk trash] for two minutes. "Ziko, you're the 'Previously on…' part of the show. Everybody presses Skip! This stage is [out of your league|out of your league] now."

The crowd went crazy. It was such a strong round that people thought it was over.

Then Ziko [stepped up|step up]. He didn't shout. He just smiled.

"You call me old? Look closer, kid: 'old' is sitting inside 'gold'. Your name is Venom, but you're [all bark and no bite]. A snake that only barks? That's not venom. That's a dog in a [costume]. You've got enough followers, but not enough bars."

Silence. Then the whole room exploded.

Venom tried to [hold his own|hold your own], but his second round was too slow and not sharp enough. Ziko won three rounds to zero. It wasn't just a win. It was a [comeback].

After the battle, Nour hugged him. "You didn't shout once," she said. Ziko smiled. "I never need to. I just listen. His words give me my bars."`},
  skill:{name:"سرعة البديهة", title:"تقلب الإهانة لصالحك: رد Ziko في 3 حركات", html:
`<p>Venom قال كلام كتير وعالي، وZiko رد بـ 4 سطور بس وكسب. ليه؟ لأنه استخدم <b>3 حركات</b> تنفع في أي موقف:</p>
<ol><li><b>اهدى واسمع</b>: ابتسامة وثانيتين سكوت. الهدوء بيقول للجمهور «أنا مش متهز» قبل ما تفتح بقك، وبيديك وقت تفكّر.</li>
<li><b>خد كلمته واقلبها</b> (<span class="en">flip</span>): Venom قال عليه «قديم»، فـ Ziko رد إن <span class="en">old</span> قاعدة جوه <span class="en">gold</span>. واسم Venom نفسه بقى ضده: تعبان مابيعضّش وكله نباح؟ ده كلب لابس بدلة تعبان. مش محتاج تألّف من الصفر، خصمك إداك المادة.</li>
<li><b>اقفل بجملة قصيرة</b>: آخر سطر قصير وواضح، والكلمة المهمة في الآخر، زي ما اتعلمنا في درس الـ punchline.</li></ol>
<p>⚠️ الشتيمة مش رد ذكي. بتقول للناس إنك اتضايقت، يعني الخصم كسب.</p>
<p><b>في حياتك</b>: لو حد قال «إنجليزيتك وحشة»، جرّب: <span class="en">Maybe. But it's better than yesterday, and that's enough for me.</span> هادي، بياخد كلامه، وبيقفل بثقة.</p>`,
    terms:[["comeback","رد سريع وذكي"],["flip the script","تقلب الموقف لصالحك"],["keep your cool","تحافظ على هدوءك"],["quick wit","سرعة البديهة"]]},
  note:{title:"too / enough / so / such في التحفيل", html:
`<p><b class="en">too</b> + صفة: <span class="en">You're too slow.</span></p>
<p>صفة + <b class="en">enough</b>: <span class="en">not sharp enough</span> · <b class="en">enough</b> + اسم: <span class="en">enough followers</span></p>
<p><b class="en">so</b> + صفة: <span class="en">You talk so much.</span> · <b class="en">such a</b> + صفة + اسم: <span class="en">such a strong round</span></p>`,
  ex:["You've got enough followers, but not enough bars.","You're all bark and no bite.","It was such a strong round."]},
  gaps:[
    ["He talks a lot but never does anything. He's all bark and no ___.","bite"],
    ["He was the best, but in the last two years he ___.","fell off"],
    ["This level is too high for you. It's out of your ___.","league"],
    ["Everyone was talking about him. Too much ___.","hype"],
    ["Nobody believed in him, but he won. What a ___!","comeback"],
  ],
  quiz:[
    ["\"She held her own against a legend.\" Did she lose badly?",["Yes","No — she stayed strong","She didn't battle","She fell off"],1,"<b class='en'>hold your own</b> = ثبتّ ماتهزّتش قدام حد أقوى."],
    ["Which is correct?",["You're not enough good.","You're not good enough.","You're enough not good.","You're good not enough."],1,"صفة + <b class='en'>enough</b>."],
    ["\"It was ___ a strong round.\"",["so","such","too","enough"],1,"<b class='en'>such a</b> + صفة + اسم."],
    ["Venom called Ziko old. What did Ziko do with that word?",["He ignored it","He agreed and went home","He flipped it: 'old' is inside 'gold'","He shouted louder"],2,"دي حركة الـ <b class='en'>flip</b>: كلمة الخصم بقت هي السلاح."],
    ["If someone talks trash to you, what's YOUR style?",["Stay calm and smile like Ziko","Shout louder","Ignore them completely","Make a joke"],-1,"Ziko كسب بالهدوء. قول ستايلك: <span class='en'>I usually… because…</span>"],
  ],
  order:[
    {en:"You are all bark and no bite", ar:"إنت كلام كتير ومفيش فعل"},
    {en:"This stage is out of your league", ar:"المسرح ده أعلى من مستواك"},
    {en:"You talk so much but say nothing", ar:"بتتكلم كتير أوي بس مابتقولش حاجة"}
  ],
  translate:[
    {ar:"إنت بتتكلم كتير أوي، بس سطورك مش حادة كفاية.", en:"You talk so much, but your bars aren't sharp enough."},
    {ar:"ماتردش بشتيمة: خد كلمته واقلبها عليه.", en:"Don't answer with an insult: take his word and flip it."},
    {ar:"كانت رجعة قوية لدرجة إن القاعة كلها انفجرت.", en:"It was such a strong comeback that the whole room exploded."}
  ],
  shadow:["You're all bark and no bite.","A snake that only barks is a dog in a costume.","It wasn't just a win. It was a comeback."],
  mission:["Someone tells you: \"Your English is too weak for this job.\" Write a 4 to 6 line comeback with Ziko's 3 moves: stay calm, flip their words, end with a short strong line. Use too, enough, so or such. No insults!","ابدأ هادي، خد كلمة weak أو too منه واقلبها، واقفل بسطر قصير قوي. استخدم too و enough و so و such، ومن غير أي شتيمة."],
},
);
LESSONS.push(
{
  id:"ps-05", level:"B2", lvl:"B2", ar:"Toxic ولا healthy؟ علامات الخطر في العلاقات", min:10, drill:"g-link",
  intro:"عرفنا نقرا الناس ونصلّح الخناقات؛ النهارده أهم تحليل: العلاقة دي صحية ولا لأ؟ <b>نور</b> وصلها 3 رسايل من <b>كريم</b>، الشخص اللي بتحبه، ومش عارفة هي اللي بتتخيل ولا فيه حاجة غلط فعلًا. هنا الكلام اللي بيتقال في أي فيديو أو بودكاست عن العلاقات، وإزاي تحلّل موقف بجملة فيها «رغم إن».",
  words:[
    ["gaslighting","إنه يخليك تشك في عقلك وذاكرتك","Saying 'that never happened' again and again is gaslighting."],
    ["boundaries","حدود شخصية","Healthy people respect your boundaries."],
    ["manipulative","بيتلاعب بيك","He's charming but manipulative."],
    ["supportive","بيدعمك","She's always supportive."],
    ["passive-aggressive","بيضايقك بشكل غير مباشر","'Fine. Whatever.' is so passive-aggressive."],
    ["take (someone) for granted","يتعامل مع وجودك كأنه مضمون","Don't take your friends for granted."],
    ["red flag / green flag","علامة خطر / علامة حلوة","Listening carefully is a green flag."],
    ["walk on eggshells","تمشي على قشر بيض (خايف تزعّله)","I feel like I'm walking on eggshells."],
  ],
  gloss:[["overthink","يفكّر زيادة عن اللزوم"],["frown","يكشّر / يقطّب حواجبه"]],
  story:{title:"Three Messages", text:
`Nour showed her friend three messages and asked, "Am I [overthinking|overthink] this?"

Message one, from Karim: "You're so sensitive. I never said that. You always imagine things." Her friend [frowned|frown]. "If he keeps saying things never happened, that's [gaslighting]. It makes you doubt your own memory."

Message two: "Fine. Do whatever you want. I don't care :)". "That's [passive-aggressive|passive-aggressive]," her friend said. "He's angry, but he won't say it directly."

Message three: "Why didn't you answer in 5 minutes? Who were you with?" "That one is a [red flag|red flag / green flag]. Checking your phone and controlling your time — that's not love, that's control."

Nour sighed. "Although he's sweet sometimes, I always feel like I'm [walking on eggshells|walk on eggshells]."

"Healthy people are [supportive]," her friend said. "They respect your [boundaries]. They don't make you feel crazy, and they don't [take you for granted|take (someone) for granted]. Despite the sweet moments, a [manipulative] person makes you smaller, not bigger."

Nour looked at her phone for a long time. Then she wrote one sentence: "I need some time to think."`},
  skill:{name:"العلاقات الصحية والحدود", title:"red flag ولا يوم وحش؟ وإزاي تحط حدودك بجملة واحدة", html:
`<p>أي حد ممكن يبعت رسالة سخيفة في يوم وحش. الفرق بين يوم وحش وعلاقة <span class="en">toxic</span> هو <b>التكرار</b> (<span class="en">pattern</span>). اسأل 3 أسئلة:</p>
<ol><li><b>بيتكرر؟</b> مرة = غلطة. كل أسبوع = <span class="en">pattern</span>.</li>
<li><b>بحس بإيه بعد ما أكلمه؟</b> أكبر ولا أصغر؟ مطمّن ولا <span class="en">walking on eggshells</span>؟</li>
<li><b>لما بقول «لأ» بيحصل إيه؟</b> الشخص الصحي بيحترم الـ <span class="en">boundaries</span>، والـ <span class="en">manipulative</span> بيزعل أو يعاقبك.</li></ol>
<p>💡 الحد (<span class="en">boundary</span>) مش عقاب للتاني. هو جملة هادية عنك إنت، زي اللي اتعلمناها في درس سارة وعلي: <span class="en">I'm not comfortable with this. I need…</span> وزي جملة نور في الآخر: <span class="en">I need some time to think.</span></p>
<p>⚠️ ده مش للحب بس: نفس العلامات بتظهر في صحوبية، أو مع مدير في الشغل.</p>
<p>في حياتك: فكّر في علاقة مهمة ليك، وجاوب على الـ 3 أسئلة بصراحة.</p>`,
  terms:[["pattern","حاجة بتتكرر"],["boundary","حد شخصي"],["toxic","مؤذي / سام"],["healthy relationship","علاقة صحية"]]},
  note:{title:"التحليل الناضج = تناقض", html:
`<p><b class="en">Although</b> + جملة: <span class="en">Although he's sweet sometimes, I feel unsafe.</span></p>
<p><b class="en">Despite</b> + اسم أو -ing: <span class="en">Despite the sweet moments, …</span></p>
<p><b class="en">However,</b> في أول جملة جديدة: <span class="en">He apologised. However, he did it again.</span></p>`,
  ex:["Although he's sweet sometimes, I feel like I'm walking on eggshells.","Despite the sweet moments, it's not healthy.","He said sorry. However, he did it again."]},
  gaps:[
    ["She always encourages me. She's very ___.","supportive"],
    ["He says I imagine things that really happened. That's ___.","gaslighting"],
    ["Healthy people respect your ___.","boundaries"],
    ["'Fine. Whatever.' sounds so ___.","passive-aggressive"],
    ["He's charming, but he uses people. He's ___.","manipulative"],
  ],
  quiz:[
    ["\"I never said that. You imagine things.\" (but he did say it) — this is…",["supportive","gaslighting","a green flag","a boundary"],1,"لما حد يخليك تشك في ذاكرتك = <b class='en'>gaslighting</b>."],
    ["Which sentence is correct?",["Despite he is sweet, …","Although he is sweet, …","Although of him being sweet, …","Despite of sweet, …"],1,"<b class='en'>although</b> + جملة كاملة."],
    ["\"Walking on eggshells\" means…",["you feel relaxed","you're afraid to upset someone","you're cooking","you're angry"],1,"دايمًا خايف أي كلمة تزعّل الشخص التاني."],
    ["If you were Nour's friend, what would you advise?",["Talk to him directly","Take some time apart","End it","Give him one more chance"],-1,"مافيش إجابة واحدة صح في العلاقات. قول نصيحتك: <span class='en'>If I were you, I'd…</span>"],
  ],
  order:[
    {en:"Healthy people respect your boundaries", ar:"الناس الأسوياء بيحترموا حدودك"},
    {en:"Although he is sweet I don't feel safe", ar:"رغم إنه لطيف، مش حاسة بالأمان"},
    {en:"Don't take your friends for granted", ar:"ماتعتبرش وجود صحابك حاجة مضمونة"}
  ],
  translate:[
    {ar:"رغم إنه لطيف ساعات، دايمًا حاسة إني ماشية على قشر بيض.", en:"Although he's sweet sometimes, I always feel like I'm walking on eggshells."},
    {ar:"الصاحب الحقيقي بيدعمك وبيحترم حدودك.", en:"A real friend is supportive and respects your boundaries."},
    {ar:"مرة واحدة تبقى غلطة، بس لو اتكررت تبقى red flag.", en:"Once is a mistake, but if it keeps happening, it's a red flag."}
  ],
  shadow:["Healthy people respect your boundaries.","Although he's sweet sometimes, I feel like I'm walking on eggshells.","That's not love. That's control."],
  mission:["Write the boundary message you'd send in a situation that bothers you (a friend who's always late, someone at work who takes credit, a relative who compares you…). Explain the problem calmly and say what you need. Use although or however.","4–6 جمل. ابدأ بإحساسك: I feel… when… Although I…, I need… من غير اتهام ولا شتيمة."],
},
{
  id:"ps-06", level:"B1", lvl:"B1+", ar:"ليه الفيديو ده عمل viral؟", min:9, drill:"g-pass",
  intro:"في درس TikTok شفنا التطبيقات بتشدّنا إزاي كمشاهدين؛ النهارده نقف في مكان صانع المحتوى. فيديو طوله 28 ثانية، اتصور في أوضة نوم بإضاءة وحشة، واتشاف 12 مليون مرة في 3 أيام. ليه؟ هنحلّله زي المحترفين: الـ hook والـ retention والـ algorithm.",
  words:[
    ["hook","أول ثواني بتشدّك","The hook is the first three seconds."],
    ["retention","قد إيه الناس بتكمّل الفيديو","Good retention means people watch till the end."],
    ["relatable","حاجة الناس بتحس إنها عنها","The video was so relatable."],
    ["engagement","تفاعل (لايكات، كومنتات، شير)","Questions increase engagement."],
    ["niche","مجال صغير محدد","Find your niche."],
    ["authentic","حقيقي / مش متصنّع","People love authentic creators."],
    ["algorithm","الخوارزمية اللي بتقرر مين يشوف إيه","The algorithm pushed the video."],
    ["controversial","مثير للجدل","Controversial titles get clicks."],
  ],
  gloss:[["caption","الكلام اللي بيتكتب مع البوست"],["explode","انفجر (هنا: الكومنتات كترت جدًا فجأة)"]],
  story:{title:"Inside a Viral Video", text:
`The video was only 28 seconds long. It was posted at 9 p.m. on a Tuesday, and by Friday it had been watched twelve million times. Why?

First, the [hook]. The first line was: "Nobody tells you this about your first job." In two seconds, you're curious. Hooks are designed to create a question in your head.

Second, it was [relatable]. A young guy was shown pretending to understand a meeting full of business words. Millions of people thought, "That's me!" Relatable videos are shared because people want to say "this is so us."

Third, [retention]. The video was edited fast — a new joke every four seconds — so almost nobody left early. When people watch till the end, the [algorithm] understands that the video is good, and it's pushed to more people.

Fourth, the [caption] asked a slightly [controversial] question: "Is it OK to fake it at work?" The comments [exploded|explode]. That's [engagement].

Finally, it felt [authentic]. It wasn't filmed in a studio. It was filmed in a bedroom with bad lighting. The creator found his [niche]: office life comedy. Today, he has two million followers.`},
  skill:{name:"تحليل المحتوى", title:"5 أسئلة تشرّح بيها أي فيديو viral (وتعمل زيه)", html:
`<p>أي فيديو انتشر تقدر تشرّحه بـ 5 أسئلة:</p>
<ol><li><b><span class="en">Hook</span></b>: أول 3 ثواني عملوا سؤال في دماغي؟</li>
<li><b><span class="en">Relatable</span></b>: حسيت إنه عني أو عن حد أعرفه؟</li>
<li><b><span class="en">Retention</span></b>: فيه حاجة جديدة كل كام ثانية عشان أكمّل؟</li>
<li><b><span class="en">Engagement</span></b>: فيه حاجة بتخليني أكتب كومنت أو أعمل share؟</li>
<li><b><span class="en">Authentic</span></b>: حاسس إنه حقيقي ولا إعلان متصنّع؟</li></ol>
<p>⚠️ وخد بالك من حيلة سادسة: الـ <span class="en">controversial</span>. الجدل بيجيب كومنتات، فساعات صناع المحتوى بيعملوا خناقة مقصودة. لما تلاقي نفسك متعصب من فيديو، اسأل: هو عايزني أتعصب؟ ده اسمه <span class="en">rage bait</span>.</p>
<p>💡 في حياتك: نفس الأسئلة دي تنفع لأي عرض تقديمي أو بوست أو حتى رسالة مهمة: ابدأ بـ hook، وخلّيه relatable، وماتطوّلش.</p>`,
  terms:[["hook","أول ثواني بتشدّ"],["call to action","طلب واضح من المشاهد (comment، share…)"],["rage bait","محتوى معمول مخصوص عشان يعصّبك"],["audience","الجمهور"]]},
  note:{title:"المبني للمجهول في تحليل المحتوى", html:
`<p>لما بنحلل، غالبًا مش مهم مين عمل، المهم إيه اللي حصل للفيديو:</p>
<p><span class="en">It <b>was posted</b> at 9 p.m.</span> · <span class="en">It <b>had been watched</b> 12 million times.</span></p>
<p><span class="en">Hooks <b>are designed</b> to…</span> · <span class="en">It <b>is pushed</b> to more people.</span></p>`,
  ex:["The video was watched twelve million times.","Hooks are designed to make you curious.","Relatable videos are shared more."]},
  gaps:[
    ["The first three seconds are called the ___.","hook"],
    ["Everyone felt it was about them. It was so ___.","relatable"],
    ["Likes, comments and shares = ___.","engagement"],
    ["He doesn't fake anything. He's very ___.","authentic"],
    ["Office comedy is his ___.","niche"],
  ],
  quiz:[
    ["Good retention means…",["people leave early","people watch until the end","the video is long","nobody comments"],1,"<b class='en'>retention</b> = الناس بتفضل تتفرج."],
    ["Which sentence is passive?",["He posted the video.","The video was posted at 9.","People share it.","The algorithm loves it."],1,"<b class='en'>was posted</b> = be + V3."],
    ["Why did the controversial caption help?",["It was funny","It made people argue in the comments","It was short","It was in a studio"],1,"الجدل = كومنتات = engagement = الـ algorithm يزق الفيديو."],
    ["If YOU started a channel tomorrow, what would your niche be?",["AI & tech explained simply","Shark Tank-style business breakdowns","Battle rap reactions","Personality & relationships analysis"],-1,"كلهم niches حقيقية. قول ليه: <span class='en'>My niche would be… because…</span>"],
  ],
  order:[
    {en:"The video was watched millions of times", ar:"الفيديو اتشاف ملايين المرات"},
    {en:"Hooks are designed to make you curious", ar:"الـ hooks معمولة عشان تخليك فضولي"},
    {en:"People love authentic creators", ar:"الناس بتحب صناع المحتوى الحقيقيين"}
  ],
  translate:[
    {ar:"الفيديو اتنشر الساعة 9 واتشاف ملايين المرات في 3 أيام.", en:"The video was posted at 9 and watched millions of times in three days."},
    {ar:"الفيديوهات اللي الناس بتحس إنها عنهم بتتشير أكتر.", en:"Relatable videos are shared more because people see themselves in them."},
    {ar:"العناوين المثيرة للجدل معمولة عشان تعصّبك وتخليك تكتب كومنت.", en:"Controversial titles are designed to make you angry and comment."}
  ],
  shadow:["The video was watched twelve million times.","Relatable videos are shared because people want to say 'this is so us'.","Hooks are designed to create a question in your head."],
  mission:["Plan your own 30-second video. Write the hook (first line), say who it's relatable for, how you'll keep retention, and one question for engagement. Use 2 passive sentences (It will be filmed…, It is designed to…).","4–6 جمل. مثال: My hook would be: '…'. It is designed to make people curious. It will be filmed in…"],
},
{
  id:"ai-05", level:"B1", lvl:"B1+", ar:"الـ Prompting زي المحترفين", min:9, drill:"g-ger",
  intro:"فاكر لما <b>نور</b> قالت لسامي إن الـ AI بيتوقّع الكلمة اللي جاية؟ ده بالظبط ليه الطلب الكويس بيفرق. الـ prompt هو الطلب اللي بتكتبه لأي AI. <b>سامي</b> كتب prompt من كلمتين وجاله رد ملوش لازمة، ونور وريته الفرق. هتتعلم معادلة الـ prompt المحترم بالإنجليزي، والكلام اللي بتقراه في أي مقال عن الـ AI.",
  words:[
    ["prompt","التعليمات اللي بتكتبها للـ AI","Write a clear prompt."],
    ["context","الخلفية / المعلومات اللي حوالين الطلب","Give the model more context."],
    ["hallucinate","يخترع معلومة مش حقيقية بثقة","AI models can hallucinate facts."],
    ["output","الناتج","The output was too long."],
    ["fine-tune","يدرّب موديل زيادة على داتا معينة","They fine-tuned the model on medical data."],
    ["token","حتة صغيرة من الكلام الموديل بيقراها","Long prompts use more tokens."],
    ["edge case","حالة نادرة على الأطراف","Test the edge cases."],
    ["iterate","تعدّل وتجرّب تاني وتالت","Iterate on your prompt."],
  ],
  gloss:[["annoyed","متضايق"],["rewrite","يكتب تاني"],["caption","الكلام اللي بيتكتب مع البوست"],["emoji","إيموجي (الوشوش الصغيرة)"],["vague","مش واضح / عام قوي"]],
  story:{title:"Why Your Prompt Didn't Work", text:
`Sami typed: "Write about marketing." The [output] was long, boring and useless. He was [annoyed]. "This AI is stupid," he said.

Nour laughed. "It's not stupid. You gave it zero [context]. Imagine asking a new employee to 'write about marketing'. What would they do?"

She [rewrote|rewrite] the [prompt]: "You're a marketing expert. Write 5 Instagram [captions|caption] for a small coffee shop in Cairo. The audience is university students. Keep each caption under 20 words and add one [emoji]."

The result was perfect.

"Three rules," Nour said. "One: avoid being [vague] — give the role, the task, the audience and the format. Two: ask it to say 'I don't know' when it isn't sure, because models sometimes [hallucinate]. Three: [iterate]. Your first prompt is rarely your best one."

"And if I need it to be an expert in one area?" Sami asked. "Companies [fine-tune|fine-tune] models for that. But for you, a good prompt is enough. Oh, and long prompts cost more [tokens|token] — so be clear, not long."

Sami tried one more thing: a strange [edge case|edge case] — a coffee shop that only opens at night. The model handled it well. He smiled. "OK. Maybe it's not stupid."`},
  skill:{name:"استخدام الـ AI صح", title:"معادلة الـ prompt الرباعية: دور، مهمة، جمهور، شكل", html:
`<p>الـ AI زي موظف جديد شاطر جدًا، بس مايعرفش عنك أي حاجة. أي حاجة مش مكتوبة في الـ prompt، هو بيخمّنها. عشان كده اكتب الـ 4 حاجات دي:</p>
<ol><li><b class="en">Role</b> (الدور): <span class="en">You're a marketing expert.</span></li><li><b class="en">Task</b> (المهمة بالظبط): <span class="en">Write 5 Instagram captions for a coffee shop.</span></li><li><b class="en">Audience</b> (لمين): <span class="en">University students in Cairo.</span></li><li><b class="en">Format</b> (الشكل): <span class="en">Under 20 words each, as a list.</span></li></ol>
<p>وبعدها ضيف <b>قواعد</b>: <span class="en">Avoid using jargon. If you're not sure, say "I don't know".</span> الجملة الأخيرة بتقلّل الـ hallucination اللي اتكلمنا عنه مع نور.</p>
<p>💡 <b class="en">Iterate:</b> أول رد مش النهائي. قوله بالظبط إيه اللي مش عاجبك: <span class="en">Make it funnier. Make it shorter.</span></p>
<p>⚠️ طويل مش معناه أحسن: الـ prompt الواضح أحسن من الطويل، والطويل بياكل <span class="en">tokens</span> أكتر.</p>
<p>جرّبها النهارده في حاجة حقيقية: إيميل لمديرك، أو خطة مذاكرة، أو شرح درس مش فاهمه.</p>`,
  terms:[["role","الدور اللي بتديه للـ AI"],["constraint","شرط أو حد على الإجابة"],["example","مثال بتدّيه للـ AI عشان يقلّده"],["iterate","تعدّل وتجرّب تاني"]]},
  note:{title:"لغة الـ prompts: أوامر + gerund/infinitive", html:
`<p>الـ prompt بيبدأ بأمر: <span class="en"><b>Write</b>… <b>Keep</b>… <b>Avoid</b>… <b>Don't</b>…</span></p>
<p>بعد <b class="en">avoid / keep / stop / suggest</b> ← <b>-ing</b>: <span class="en">Avoid using jargon.</span></p>
<p>بعد <b class="en">want / need / try / ask it</b> ← <b>to</b>: <span class="en">Ask it to explain step by step.</span></p>`,
  ex:["Avoid using technical words.","Keep each answer under twenty words.","Ask it to explain step by step."]},
  gaps:[
    ["The AI invented a fake study. It ___ .","hallucinated"],
    ["Give the model more ___: who, what, for whom.","context"],
    ["Your first prompt isn't perfect. ___ on it.","Iterate"],
    ["The ___ was too long, so I asked for a summary.","output"],
    ["A rare, strange situation is called an ___.","edge case"],
  ],
  quiz:[
    ["Which prompt is better?",["Write about coffee.","Write 5 short captions for a Cairo coffee shop for students.","Coffee!!!","Tell me everything."],1,"الدور + المهمة + الجمهور + الشكل = prompt قوي."],
    ["\"Avoid ___ difficult words.\"",["to use","using","use","used"],1,"<b class='en'>avoid</b> + -ing."],
    ["'Hallucinate' in AI means…",["it sees images","it gives false information confidently","it sleeps","it repeats the prompt"],1,"بيألّف معلومة غلط وبثقة. عشان كده بنطلب منه يقول «مش عارف»."],
    ["Which AI project would YOU build first?",["An English teacher app that knows what I like","An app that checks Shark Tank pitches","An app that helps me write rap songs","An app that reads chats and describes personalities"],-1,"كلهم ينفعوا مشاريع حقيقية. قول: <span class='en'>I'd build… because…</span>"],
  ],
  order:[
    {en:"Avoid using technical words", ar:"ابعد عن الكلمات التقنية"},
    {en:"Ask it to explain step by step", ar:"اطلب منه يشرح خطوة بخطوة"},
    {en:"Give the model more context", ar:"ادّي الموديل تفاصيل أكتر عن طلبك"}
  ],
  translate:[
    {ar:"ادّي الموديل تفاصيل أكتر: مين الجمهور، وعايز الشكل إزاي.", en:"Give the model more context: who the audience is and what format you want."},
    {ar:"ابعد عن الكلام التقني، وخلّي كل إجابة أقل من عشرين كلمة.", en:"Avoid using technical words, and keep each answer under twenty words."},
    {ar:"أول prompt نادرًا ما بيكون أحسن واحد، فعدّل وجرّب تاني.", en:"Your first prompt is rarely your best one, so iterate on it."}
  ],
  shadow:["Give the model the role, the task, the audience and the format.","Avoid using technical words.","Your first prompt is rarely your best one."],
  mission:["Write a real prompt you will use this week (for study, work or fun). Include the role, the task, the audience and the format, plus two rules with 'Avoid using…' and 'Keep …'. Then add one sentence saying how you'd iterate if the first answer is weak.","المعادلة: Role + Task + Audience + Format. وقاعدتين: Avoid using… و Keep each… وجملة أخيرة: If the answer is too long, I'll ask it to…"],
},
{
  id:"ai-06", level:"B2", lvl:"B2", ar:"قصة bug: الساعة 3 الفجر", min:10, drill:"g-past",
  intro:"<b>سامي</b> بقاله شهور في شغله الجديد، والليلة دي الساعة 3 الفجر موبايله بيرن: صفحة الدفع واقعة، والعملا مش عارفين يدفعوا. بعد أي مشكلة زي دي، المبرمجين بيكتبوا تقرير اسمه <b>postmortem</b>: إيه اللي حصل وليه. هتتعلم تفكّر زي مبرمج وقت الأزمة، وتحكي اللي حصل بأزمنة الماضي.",
  words:[
    ["reproduce","تكرر الـ bug بنفسك","I can't reproduce the bug."],
    ["root cause","السبب الحقيقي","We finally found the root cause."],
    ["workaround","حل مؤقت يمشّي الحال","Here's a workaround until the fix."],
    ["deprecated","قديم ومش مستحسن تستخدمه","This function is deprecated."],
    ["regression","حاجة كانت شغالة واتكسرت بعد تحديث","The update caused a regression."],
    ["roll back","ترجع لنسخة قديمة","We rolled back the release."],
    ["stack trace","تفاصيل الخطأ وفين حصل","Send me the stack trace."],
    ["refactor","تعيد كتابة الكود أنضف من غير ما تغير وظيفته","Let's refactor this mess."],
  ],
  gloss:[["postmortem","تقرير بعد المشكلة: حصل إيه وليه"],["changelog","سجل التغييرات في كل نسخة"]],
  story:{title:"The 3 a.m. Bug", text:
`At 3 a.m., Sami's phone was ringing. The payment page was down. Customers were trying to pay, but every payment was failing.

He opened his laptop. The error had started at 11 p.m., right after the new release. It was clearly a [regression|regression] — the page had worked perfectly the day before.

First, he tried to [reproduce] the bug on his machine. It worked fine. Strange. Then he read the [stack trace]. The error came from an old library function. Somebody had updated the library, and that function was now [deprecated] — and on the server, it was completely removed.

While he was searching for the [root cause], customers were still losing money. So he did the safe thing: he [rolled back|roll back] the release. In five minutes, payments were working again.

The next morning, the team wrote a [postmortem]. "What went wrong? We updated a library without reading the [changelog]. What should we have done? We should have run the payment tests before releasing."

They added a quick [workaround] that day, and the next week they [refactored|refactor] the whole payment module. Sami didn't get much sleep — but he got a great story.`},
  skill:{name:"تفكير المبرمج", title:"وقت الأزمة: وقّف النزيف الأول، وبعدين دوّر على السبب", html:
`<p>سامي ما بدأش يصلّح الكود وهو مرعوب. مشي بالترتيب اللي المحترفين بيمشوا بيه:</p>
<ol><li><b>وقّف الخسارة</b> (<span class="en">mitigate</span>): الفلوس بتضيع كل دقيقة، فعمل <span class="en">roll back</span> للنسخة اللي كانت شغالة. الحل الكامل بييجي بعدين.</li><li><b>كرّر المشكلة</b> (<span class="en">reproduce</span>): لو مش قادر تكررها، مش هتعرف إذا كنت صلّحتها ولا لأ.</li><li><b>اقرا الأدلة:</b> الـ <span class="en">stack trace</span> قال فين بالظبط، والتوقيت قال «بعد الـ release».</li><li><b>اسأل «ليه؟» كذا مرة</b> لحد الـ <span class="en">root cause</span>: الدفع وقع. ليه؟ دالة اتشالت. ليه؟ المكتبة اتحدثت. ليه محدش خد باله؟ محدش قرا الـ changelog ولا شغّل الاختبارات.</li><li><b>اكتب <span class="en">postmortem</span> من غير لوم</b> (<span class="en">blameless</span>): السؤال «إيه اللي في النظام سمح بده؟» مش «مين الغلطان؟».</li></ol>
<p>💡 فاكر درس الـ docs؟ قراية الـ changelog كانت هتوفّر ليلة كاملة.</p>
<p>ده ينفع في أي أزمة: عربيتك عطلت أو مشروع اتأخر. وقّف الضرر، افهم، وبعدين صلّح.</p>`,
  terms:[["mitigate","تقلّل الضرر بسرعة"],["postmortem","تقرير بعد المشكلة: حصل إيه وليه"],["blameless","من غير ما نلوم أشخاص"],["5 whys","تسأل «ليه؟» كذا مرة لحد السبب الحقيقي"]]},
  note:{title:"احكي المشكلة: 3 أزمنة ماضي", html:
`<p><b>الخلفية</b> (past continuous): <span class="en">Customers <b>were trying</b> to pay.</span></p>
<p><b>الأحداث</b> (past simple): <span class="en">He <b>opened</b> his laptop. He <b>rolled back</b> the release.</span></p>
<p><b>حاجة حصلت قبلها</b> (past perfect = had + V3): <span class="en">Somebody <b>had updated</b> the library.</span></p>`,
  ex:["Customers were trying to pay when the page stopped working.","Somebody had updated the library.","We should have run the tests."]},
  gaps:[
    ["It worked yesterday but broke after the update. It's a ___.","regression"],
    ["I can't ___ the bug. It works on my machine!","reproduce"],
    ["We need the real reason — the ___.","root cause"],
    ["This function is old and not recommended. It's ___.","deprecated"],
    ["Payments are failing! ___ the release now!","Roll back"],
  ],
  quiz:[
    ["\"Somebody had updated the library\" happened…",["after the bug","before the bug","at the same time","in the future"],1,"<b class='en'>had + V3</b> = حاجة حصلت قبل حدث تاني في الماضي."],
    ["Which tense describes the background?",["He opened his laptop.","Customers were trying to pay.","He had read the trace.","He will fix it."],1,"الخلفية الشغالة = <b class='en'>was/were + -ing</b>."],
    ["A workaround is…",["the final perfect fix","a temporary solution","a new feature","a type of test"],1,"حل مؤقت لحد ما الحل الحقيقي يجهز."],
    ["It's 3 a.m. and payments are failing. What do YOU do first?",["Roll back immediately","Find the root cause first","Call the whole team at 3 a.m.","Post a message to customers"],-1,"معظم الفرق بتعمل roll back الأول عشان توقف الخسارة، وبعدين تدوّر على السبب."],
  ],
  order:[
    {en:"We rolled back the release", ar:"رجّعنا النسخة اللي قبلها"},
    {en:"Somebody had updated the library", ar:"حد كان حدّث المكتبة قبلها"},
    {en:"We should have run the tests", ar:"كان المفروض نشغّل الاختبارات"}
  ],
  translate:[
    {ar:"العملا كانوا بيحاولوا يدفعوا لما الصفحة وقعت.", en:"Customers were trying to pay when the page stopped working."},
    {ar:"حد كان حدّث المكتبة من غير ما يقرا الـ changelog.", en:"Somebody had updated the library without reading the changelog."},
    {ar:"كان المفروض نشغّل اختبارات الدفع قبل ما ننزّل النسخة.", en:"We should have run the payment tests before releasing the update."}
  ],
  shadow:["The update caused a regression.","While he was searching for the root cause, customers were still losing money.","We should have run the payment tests before releasing."],
  mission:["Write a mini postmortem (4–6 sentences) about a problem you faced, in tech or in life. Say what was happening (past continuous), what you did first to stop the damage (past simple), what had happened before (had + V3), the root cause, and what you should have done.","زي سامي: الخلفية بـ was/were + ing، والأحداث بالماضي البسيط، والسبب بـ had + V3، وآخر جملة: I should have…"],
},
{
  id:"cm-05", level:"B1", lvl:"B1+", ar:"احكي حكاية تشدّ: الـ plot twist", min:9, drill:"g-past",
  intro:"كل خميس، فريق <b>Mai</b> عنده «ساعة حكايات»، والمرة دي دور <b>Omar</b>. في درس الإنترفيو اتعلمنا نرتّب الأحداث؛ النهارده هنزوّد المفاجأة اللي بتقلب الحكاية (<b>plot twist</b>): Omar ركب عربية Uber غلط، وهتاخد الكلمات اللي بتخلي الناس مستنية نهاية حكايتك.",
  words:[
    ["all of a sudden","فجأة","All of a sudden, everything went dark."],
    ["it turned out (that)","طلع في الآخر إن","It turned out he was her brother."],
    ["plot twist","مفاجأة بتقلب الحكاية","What a plot twist!"],
    ["to make a long story short","من الآخر / باختصار","To make a long story short, we missed the flight."],
    ["out of nowhere","من العدم / فجأة","A dog appeared out of nowhere."],
    ["at first","في الأول","At first, I didn't believe him."],
    ["in the end","في الآخر","In the end, everything was fine."],
    ["you won't believe","مش هتصدّق","You won't believe what happened."],
  ],
  gloss:[["startup","شركة ناشئة"],["put down","يحط (حاجة من إيده)"],["petrol station","بنزينة"]],
  story:{title:"The Wrong Uber", text:
`It was Thursday, story hour at Mai's [startup], and it was Omar's turn. He [put down] his coffee and began.

[You won't believe|you won't believe] what happened to me last week.

I was standing outside the mall, and it was raining hard. I was waiting for my Uber. [All of a sudden], a white car stopped in front of me. The driver waved, so I jumped in.

[At first], everything was normal. The driver was playing music and talking about football. But after ten minutes, I noticed something strange: we were driving in the opposite direction from my house.

"Excuse me," I said, "where are we going?" He looked at me in the mirror. "To the airport, of course. Aren't you Mr. Hassan?"

I wasn't Mr. Hassan. [It turned out|it turned out (that)] the real Mr. Hassan had ordered the same car model, in the same colour, at the same mall. And my Uber had been waiting for me for fifteen minutes!

Then came the [plot twist]. [Out of nowhere|out of nowhere], the driver started laughing. "Mr. Hassan just called me," he said. "He's still at the mall. He got into YOUR Uber!"

[To make a long story short], we called both cars and met at a [petrol station] to switch passengers. [In the end], Hassan and I became friends. We still meet for coffee.

When Omar finished, the whole team was laughing. "Best story hour ever," said Mai.`},
  skill:{name:"فن الحكي", title:"حكاية تشدّ في 5 خطوات: من الـ hook للـ twist", html:
`<p>الحكاية المملة ماشية كده: «حصل كذا، وبعدين كذا، وبعدين كذا». حكاية Omar شدّت الكل لأنها ماشية على <b>هيكل</b> بيستخدمه كتّاب الأفلام:</p>
<ol><li><b>الـ hook</b>: أول جملة تخلي السامع عايز يعرف. <span class="en">You won't believe what happened…</span></li>
<li><b>الخلفية</b> في جملتين بس: فين، وإمتى، والجو. <span class="en">It was raining hard…</span></li>
<li><b>المشكلة</b>: حاجة غريبة تبدأ. <span class="en">We were driving in the opposite direction.</span></li>
<li><b>الـ twist</b>: معلومة تقلب اللي السامع فاكره. <span class="en">He got into YOUR Uber!</span></li>
<li><b>النهاية</b>: جملة قصيرة فيها ابتسامة أو درس: بقوا صحاب.</li></ol>
<p>💡 سر الـ twist إنك <b>تخبّي المعلومة</b>: Omar ماقالش من الأول إن فيه Mr. Hassan تاني. ولو حسيت إنك طوّلت في التفاصيل، قول <span class="en">To make a long story short</span> واقفز.</p>
<p><b>في حياتك</b>: أي موقف حصلك ممكن يبقى حكاية حلوة في قعدة أو إنترفيو أو بوست. قبل ما تحكي اسأل نفسك: الـ hook بتاعي إيه؟ والـ twist فين؟</p>`,
    terms:[["hook","جملة بداية بتشدّ"],["build-up","تصاعد الأحداث"],["plot twist","مفاجأة بتقلب الحكاية"],["pacing","سرعة الحكي وإيقاعه"]]},
  note:{title:"هيكل الحكاية اللي بتشدّ", html:
`<p><b>1.</b> الـ hook: <span class="en">You won't believe what happened…</span></p>
<p><b>2.</b> الخلفية: <span class="en">I <b>was standing</b>… it <b>was raining</b>…</span></p>
<p><b>3.</b> الحدث: <span class="en"><b>All of a sudden</b>, a car <b>stopped</b>.</span></p>
<p><b>4.</b> المفاجأة: <span class="en"><b>It turned out</b> the real Mr. Hassan <b>had ordered</b>…</span></p>
<p><b>5.</b> النهاية: <span class="en"><b>In the end</b>, …</span></p>`,
  ex:["You won't believe what happened to me.","All of a sudden, a car stopped in front of me.","It turned out he had ordered the same car."]},
  gaps:[
    ["___ , everything went dark and everyone screamed.","All of a sudden"],
    ["We thought he was a stranger, but it ___ he was her cousin.","turned out"],
    ["What a ___! I didn't see that coming.","plot twist"],
    ["___ , I didn't like him, but now he's my best friend.","At first"],
    ["___ , everything was fine and we laughed about it.","In the end"],
  ],
  quiz:[
    ["Which phrase starts a story with a hook?",["In the end,","You won't believe what happened…","To make a long story short,","At first,"],1,"الجملة دي بتخلي اللي قدامك عايز يسمع."],
    ["\"It turned out the real Mr. Hassan ___ the same car.\"",["has ordered","had ordered","orders","was order"],1,"حاجة حصلت قبل اللحظة اللي بنحكي عنها = <b class='en'>had + V3</b>."],
    ["'To make a long story short' is used to…",["start a story","skip details and go to the end","ask a question","say sorry"],1,"بتقفز للخلاصة."],
    ["Which ending would YOU choose for this story?",["They became friends","I missed my flight","The driver was a famous actor","It was all a joke for a TV show"],-1,"مافيش غلط! جرّب تحكي نهايتك بـ <span class='en'>In the end, …</span>"],
  ],
  order:[
    {en:"You won't believe what happened", ar:"مش هتصدّق اللي حصل"},
    {en:"All of a sudden everything went dark", ar:"فجأة الدنيا ضلمت"},
    {en:"It turned out he was her brother", ar:"طلع في الآخر إنه أخوها"}
  ],
  translate:[
    {ar:"مش هتصدّق اللي حصلي في التاكسي امبارح.", en:"You won't believe what happened to me in the taxi yesterday."},
    {ar:"في الأول كل حاجة كانت عادية، وفجأة العربية وقفت.", en:"At first, everything was normal, but all of a sudden the car stopped."},
    {ar:"طلع في الآخر إن السواق كان مستني راكب تاني.", en:"It turned out that the driver was waiting for another passenger."}
  ],
  shadow:["You won't believe what happened to me last week.","All of a sudden, a white car stopped in front of me.","To make a long story short, we became friends."],
  mission:["Tell a short story (5–6 sentences) with the 5-step structure: a hook, the background, a problem, a plot twist and an ending. Use at least 4 phrases from this lesson, like at first, all of a sudden and it turned out.","ابدأ بـ hook (You won't believe…)، وخلفية بـ was + ing، ومشكلة، وtwist بـ It turned out…، ونهاية بـ In the end. خبّي المعلومة المهمة لحد الـ twist."],
},
{
  id:"cm-06", level:"B2", lvl:"B2", ar:"اختلف بأدب: نقاش بمستوى عالي", min:9, drill:"g-rep",
  intro:"آخر فصل: <b>Mai</b> عملت بودكاست للشركة، وضيوف الحلقة <b>Omar</b> و<b>Rana</b>، باحثة في الـ AI. السؤال: هل الـ AI هياخد شغلنا؟ في درس الاجتماع اتعلمنا «فاهمك، بس…»؛ هنا هنطلع مستوى: تعبيرات نقاش B2، وإزاي تسمع الرأي التاني بجد قبل ما ترد، وتحكي النقاش بعدين بالـ reported speech.",
  words:[
    ["I see your point, but…","فاهم وجهة نظرك، بس…","I see your point, but I don't agree."],
    ["with all due respect","مع كامل احترامي","With all due respect, that's not true."],
    ["that's a fair point","دي نقطة منطقية","OK, that's a fair point."],
    ["I'd argue that…","أنا شايف إن… (رأي قوي بأدب)","I'd argue that AI creates more jobs."],
    ["play devil's advocate","تدافع عن الرأي التاني عشان النقاش","Let me play devil's advocate."],
    ["agree to disagree","نتفق إننا مختلفين","Let's agree to disagree."],
    ["it depends on","يعتمد على","It depends on the situation."],
    ["to be fair","للأمانة / عشان نكون منصفين","To be fair, he worked hard."],
  ],
  story:{title:"The Podcast Debate", text:
`On Mai's new company podcast, two guests were discussing a hot question: "Will AI take our jobs?"

Rana, an AI researcher, said, "Absolutely. In ten years, half of today's jobs will be gone."

Omar smiled. "[I see your point, but…|I see your point, but…] history doesn't agree. [I'd argue that|I'd argue that…] new technology always creates new kinds of work."

"[With all due respect], this time is different," Rana replied. "AI doesn't just do physical work. It writes, it designs, it codes."

"[That's a fair point]," Omar admitted. "[To be fair], some jobs will disappear. But [it depends on] how fast people learn new skills."

Mai, the host, jumped in. "Let me [play devil's advocate]. What if people can't learn fast enough?"

Omar thought for a moment. "Then governments and companies must help. That's the real challenge."

At the end, Mai asked what they had learned. Rana said she still believed many jobs were in danger. Omar said he was more optimistic. "So we [agree to disagree]?" Mai asked. They both laughed. "Yes — but respectfully."`},
  skill:{name:"الاستماع الفعّال في النقاش", title:"اكسب النقاش من غير ما تخسر الشخص: افهمه قبل ما ترد", html:
`<p>في درس الاجتماع اتعلمنا نختلف بأدب. هنا Omar بيعمل حاجة أعلى مستوى اسمها <b>الاستماع الفعّال</b> (<span class="en">active listening</span>): بيثبت إنه فهم الرأي التاني <b>قبل</b> ما يرد عليه.</p>
<ol><li><b>اسمع للآخر</b>: لما Rana قالت إن الـ AI بيكتب ويصمم ويبرمج، Omar ماقاطعهاش وماهاجمش.</li>
<li><b>اعترف بالجزء الصح</b>: <span class="en">That's a fair point. To be fair, some jobs will disappear.</span> ده بيخلي كلامك بعدها مصدّق أكتر.</li>
<li><b>قول رأيك بدليل</b>: <span class="en">I'd argue that…</span> + مثال، زي «التاريخ بيقول إن التكنولوجيا بتعمل شغل جديد».</li>
<li><b>اقفل بأدب</b>: مش لازم حد يكسب. <span class="en">Let's agree to disagree.</span></li></ol>
<p>💡 الـ <span class="en">devil's advocate</span> تمرين جامد لعقلك: دافع عن الرأي العكسي دقيقة، هتلاقي ثغرات في رأيك إنت وتقوّيه.</p>
<p><b>في حياتك</b>: في أي نقاش سخن، قبل ما ترد قول: «يعني إنت شايف إن…؟» لو قال «أيوه بالظبط»، ساعتها قول رأيك. الناس بتسمع اللي حاسّين إنه سمعهم.</p>`,
    terms:[["active listening","الاستماع الفعّال"],["counterargument","حجة مضادة"],["evidence","دليل"],["common ground","نقطة متفقين عليها"]]},
  note:{title:"احكي النقاش بالـ reported speech", html:
`<p>"AI <b>will</b> take our jobs." ← Rana said AI <b>would</b> take our jobs.</p>
<p>"I <b>see</b> your point." ← He said he <b>saw</b> her point.</p>
<p>"What <b>have</b> you learned?" ← The host asked what they <b>had</b> learned.</p>
<p><b class="en">admitted</b> (اعترف) · <b class="en">replied</b> (رد) · <b class="en">argued</b> (جادل)، بدايل لـ said.</p>`,
  ex:["She said half of today's jobs would be gone.","He admitted that some jobs would disappear.","The host asked what they had learned."]},
  gaps:[
    ["OK, you're right about that. That's a ___ point.","fair"],
    ["We can't agree, so let's agree to ___.","disagree"],
    ["With all due ___, that's not true.","respect"],
    ["I don't really believe it, but let me play devil's ___.","advocate"],
    ["Is it good or bad? It ___ on the situation.","depends"],
  ],
  quiz:[
    ["Which is the most polite way to disagree?",["You're wrong.","No!","I see your point, but I don't agree.","That's stupid."],2,"ابدأ بإنك فاهم، وبعدين قول رأيك."],
    ["\"AI will take our jobs.\" → She said AI ___ take our jobs.",["will","would","is","had"],1,"will ← <b class='en'>would</b> في الكلام المنقول."],
    ["'To play devil's advocate' means…",["to be evil","to argue the other side for discussion","to agree completely","to stop talking"],1,"بتدافع عن رأي حتى لو مش مقتنع بيه عشان النقاش يتعمّق."],
    ["Before giving his opinion, what did Omar do with Rana's argument?",["He ignored it","He said it was stupid","He admitted it was a fair point","He changed the topic"],2,"اعترف بالجزء الصح الأول (<span class='en'>That's a fair point</span>)، فكلامه بعدها بقى مصدّق أكتر."],
    ["Will AI take most jobs? YOUR opinion:",["Yes, most jobs","Some jobs, but new ones will appear","No, it's just hype","It depends on how fast people learn"],-1,"قول رأيك بأدب: <span class='en'>I'd argue that… / To be fair, …</span>"],
  ],
  order:[
    {en:"I see your point but I don't agree", ar:"فاهم وجهة نظرك، بس مش موافق"},
    {en:"With all due respect that's not true", ar:"مع كامل احترامي، ده مش صح"},
    {en:"Let's agree to disagree", ar:"خلّينا نتفق إننا مختلفين"}
  ],
  translate:[
    {ar:"للأمانة، بعض الشغلانات هتختفي، بس هيظهر شغل جديد.", en:"To be fair, some jobs will disappear, but new ones will appear."},
    {ar:"مع كامل احترامي، أنا شايف إن المرة دي مختلفة.", en:"With all due respect, I'd argue that this time is different."},
    {ar:"هي قالت إنها لسه مقتنعة إن شغلانات كتير في خطر.", en:"She said she still believed many jobs were in danger."}
  ],
  shadow:["I see your point, but I'd argue that new technology creates new jobs.","With all due respect, this time is different.","To be fair, it depends on how fast people learn."],
  mission:["Topic: \"Should students use AI to do their homework?\" Write 5–6 sentences: give your opinion with evidence, explain the other side's opinion fairly, admit one good point, then end politely. Use 4 phrases from this lesson.","اكتب رأيك بدليل (I'd argue that…)، ولخّص رأي الطرف التاني بأمانة، واعترف بنقطة صح فيه (To be fair أو That's a fair point)، واقفل بأدب (Let's agree to disagree)."],
},
);
