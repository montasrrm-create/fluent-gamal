// Season 2 — deeper, higher-level lessons built around what makes each interest fun (see FUN-DESIGN.md).
// quiz item with correct index -1 = "what would YOU do?" (no wrong answer; the 4th field reveals what happened).
LESSONS.push(
{
  id:"hp-05", level:"B2", lvl:"B2", ar:"لغز العصاية المسروقة", min:10, drill:"g-should",
  intro:"إنت المحقق النهارده! في Hogwarts، مدرسة السحر بتاعة هاري بوتر، عصاية <b>Professor Flitwick</b> اختفت من مكتبه، والعصاية للساحر زي الموبايل لينا، مايقدرش يستغنى عنها. عندنا 3 مشتبه فيهم: <b>Peeves</b> شبح شقي بيحب الفوضى، و<b>Draco Malfoy</b> طالب متكبر زعلان من درجته، وطالب جديد محدش يعرفه. وبيساعدوك في التحقيق هاري وصحابه: <b>Hermione</b> و<b>Ron</b> و<b>Neville</b>. اقرا الأدلة كويس، وفي الآخر قول مين الحرامي وعرفت إزاي.",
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
  story:{title:"The Case of the Stolen Wand", text:
`On Friday morning, Professor Flitwick's wand disappeared from his office. There were three [suspects|suspect].

Peeves the poltergeist loves chaos, so he had a [motive]. But Peeves can't hold real objects for long — he drops them after a few seconds. He can't have carried a wand all the way out of the castle.

Draco Malfoy was angry because Flitwick gave him a bad mark. But Draco had an [alibi]: he was in the Great Hall at breakfast, and fifty students saw him.

The third suspect was a new student called Tom Brix. Nobody knew him well. Hermione found the first [clue]: there was fresh mud on the office floor, and it had rained only near the greenhouses. Then Harry noticed Tom's boots — they were covered in the same mud.

"He must have come from the greenhouses straight to the office," said Hermione. "That's not [evidence|evidence] enough," said Ron. "Lots of people go to the greenhouses."

Then Neville gasped. "Wait — the greenhouses were locked on Friday. Only one person asked Professor Sprout, the plant teacher, for the key…"

Everyone turned to Tom. He looked [guilty]. "OK, OK!" he said. "I only wanted to borrow it. I should have asked." He wasn't a bad person — just a very silly one. Nobody [accused|accuse (someone of)] Malfoy again… at least, not that week.`},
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
    ["You're the detective. What would YOU do with Tom?",["Report him to the headmaster","Give him a second chance","Make him apologise to Flitwick in public","Ask for more evidence first"],-1,"في القصة، Flitwick سامحه، بس خلاه ينضّف الفصل أسبوع. جرّب تقول رأيك بالإنجليزي: <span class='en'>I would… because…</span>"],
  ],
  order:[
    {en:"He must have taken the wand", ar:"أكيد هو اللي خد العصاية"},
    {en:"She can't have done it", ar:"مستحيل تكون هي اللي عملتها"},
    {en:"I should have asked first", ar:"كان المفروض أستأذن الأول"}
  ],
  shadow:["He must have come from the greenhouses.","She can't have done it. She has an alibi.","I should have asked first."],
  mission:["Tell a short mystery from your own life (something got lost or broken). Who did it? Use must have / can't have / should have.","احكي موقف حصلك: حاجة ضاعت أو اتكسرت، ومين عملها؟ استخدم must have / can't have / should have."],
},
{
  id:"hp-06", level:"B1", lvl:"B1+", ar:"قبعة التصنيف: إنت من أنهي بيت؟", min:9, drill:"g-rel",
  intro:"أول ما أي طالب جديد يوصل Hogwarts، بيقعد على كرسي ويلبس <b>قبعة التصنيف</b> (Sorting Hat): قبعة سحرية بتتكلم، بتقرا شخصيتك وتختارلك واحد من 4 «بيوت» (زي الفرق في المدرسة): <b>Gryffindor</b> للشجعان، و<b>Hufflepuff</b> للأوفيا، و<b>Ravenclaw</b> للفضوليين اللي بيحبوا يفهموا، و<b>Slytherin</b> للطموحين اللي بيعرفوا يلفّوا. النهارده القبعة على راسك إنت، ومعاها هتتعلم صفات شخصية مستوى أعلى.",
  words:[
    ["ambitious","طموح (عايز يوصل لفوق)","Slytherins are very ambitious."],
    ["loyal","وفي / مخلص","Hufflepuffs are loyal to their friends."],
    ["cunning","مكّار / بيعرف يلف","He's cunning — he always has a plan B."],
    ["brave","شجاع","You don't have to be fearless to be brave."],
    ["curious","فضولي / بيحب يعرف","Ravenclaws are curious about everything."],
    ["reckless","متهوّر","Brave is good. Reckless is dangerous."],
    ["humble","متواضع","Despite his fame, he's humble."],
    ["arrogant","متكبّر / شايف نفسه","Arrogant people rarely listen."],
  ],
  story:{title:"The Hat Talks to You", text:
`You sit on the stool. The old hat falls over your eyes, and a voice speaks inside your head.

"Hmm… interesting. You are [curious] — you ask 'why' about everything. That's a Ravenclaw quality. But I also see someone who is [ambitious]. You want to build something big, don't you?"

"Is that bad?" you think.

"Not at all. Ambition is only a problem when it makes people [arrogant]. The best leaders I've sorted were [humble]. They knew what they didn't know."

The hat goes quiet for a moment. "You are also [loyal]. You don't leave your friends behind. And you're [brave] — but careful. Brave people who don't think become [reckless]."

"So where do I go?"

"A person who is curious, ambitious and loyal… a [cunning|cunning] Slytherin would use that to win. A Ravenclaw would use it to understand. The choice, I think, is yours. What do you want MORE — to win, or to understand?"`},
  note:{title:"اوصف الشخص بجملة كاملة", html:
`<p>بدل ما تقول صفة لوحدها، قول <b class="en">someone who…</b>:</p>
<p><span class="en">A loyal person is <b>someone who</b> never leaves their friends.</span></p>
<p>و <b class="en">the kind of person who…</b> = النوع اللي…</p>
<p><span class="en">I'm <b>the kind of person who</b> asks too many questions.</span></p>`,
  ex:["An arrogant person is someone who never listens.","I'm the kind of person who needs to understand why.","Reckless people are people who act before they think."]},
  gaps:[
    ["She never leaves her friends behind. She's very ___.","loyal"],
    ["He jumped off the roof for a video. That's not brave, that's ___.","reckless"],
    ["He's famous but still ___. He talks to everyone.","humble"],
    ["She wants to be the CEO before 30. She's really ___.","ambitious"],
    ["He always asks 'why?'. He's so ___.","curious"],
  ],
  quiz:[
    ["What's the difference between 'brave' and 'reckless'?",["No difference","Reckless = brave without thinking","Brave = afraid of everything","Reckless = very humble"],1,"<b class='en'>reckless</b> = شجاعة من غير تفكير، وده خطر."],
    ["'Cunning' is…",["always positive","always negative","smart in a tricky way","the same as honest"],2,"<b class='en'>cunning</b> = ذكي بطريقة فيها لف ومكر. ممكن تبقى مدح أو ذم حسب السياق."],
    ["The hat asks: what do you want MORE?",["To win","To understand","To protect my people","To prove I'm brave"],-1,"مافيش إجابة غلط! to win يعني Slytherin: <span class='en'>I'm ambitious.</span> to understand يعني Ravenclaw: <span class='en'>I'm curious.</span> protect يعني Hufflepuff: <span class='en'>I'm loyal.</span> brave يعني Gryffindor: <span class='en'>I'm brave.</span>"],
    ["\"He's the kind of person ___ never apologises.\"",["which","who","where","whose"],1,"للناس: <b class='en'>who</b>."],
  ],
  order:[
    {en:"She is someone who never gives up", ar:"هي واحدة عمرها ما بتستسلم"},
    {en:"I'm the kind of person who asks why", ar:"أنا من النوع اللي بيسأل «ليه؟»"},
    {en:"Brave people think before they act", ar:"الشجعان بيفكروا قبل ما يتصرفوا"}
  ],
  shadow:["I'm the kind of person who needs to understand why.","Ambition is only a problem when it makes you arrogant.","Brave is good. Reckless is dangerous."],
  mission:["Which Hogwarts house are you, honestly? Describe yourself with 3 adjectives from this lesson and give one real example for each.","إنت من أنهي بيت بصراحة؟ وصف نفسك بـ 3 صفات من الدرس، ومع كل صفة موقف حقيقي."],
},
{
  id:"st-05", level:"B2", lvl:"B2", ar:"التفاوض المتقدم: counteroffer و royalty", min:10, drill:"g-if2",
  intro:"في Shark Tank، صاحب المشروع بيطلب فلوس من المستثمرين (الـ Sharks) مقابل نسبة من شركته. ولما أكتر من Shark يعجبه المشروع، التفاوض بيسخن. هنا هتتعلم كلام المرحلة دي: العرض المضاد (counteroffer)، والـ royalty (إن المستثمر ياخد مبلغ ثابت على كل قطعة بتتباع)، وإمتى تقوم وتمشي.",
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
  story:{title:"Two Sharks, One Founder", text:
`Laila wanted $150,000 for 10% of her skincare brand. Her [margin|margin] was 70%, and she had sold $900,000 last year. The Sharks were interested.

The first Shark said, "I'll give you the $150,000, but for 25%." Laila didn't say yes. She made a [counteroffer]: "Would you do it for 15%?"

Then a second Shark jumped in. "I'll do $150,000 for 10% — but I want a $3 [royalty] on every bottle until I get my money back."

Now Laila had [leverage]. Two Sharks wanted her.

"If you came down to 18%," she said to the first Shark, "I'd take your deal right now."

The first Shark smiled. "You're good. But 18% is a [deal-breaker] for me. I'm ready to [walk away]."

Laila looked at the second Shark. A royalty would hurt her cash flow, but she kept her equity. Is the business [scalable]? Yes — she could sell online all over the world.

"Deal," she said to the second Shark, "subject to [due diligence]." They shook hands, and the audience screamed.`},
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
    ["You're Laila. Which deal do you take?",["Shark 1: $150k for 25%","Shark 2: $150k for 10% + $3 royalty","No deal — walk away","Counter again: 12% + $1 royalty"],-1,"Laila اختارت الـ royalty عشان تحافظ على حصتها. قول اختيارك: <span class='en'>I'd take… because…</span>"],
  ],
  order:[
    {en:"Would you do it for fifteen percent", ar:"توافق تعملها بخمستاشر في المية؟"},
    {en:"If you came down I'd take it", ar:"لو نزلت شوية، كنت هوافق"},
    {en:"That is a deal-breaker for me", ar:"دي حاجة تبوّظ الصفقة بالنسبة لي"}
  ],
  shadow:["Would you do it for fifteen percent?","If you came down to eighteen percent, I'd take your deal right now.","I'm ready to walk away."],
  mission:["You're on Shark Tank. A Shark offers $100k for 30% of your company. Make a polite counteroffer using 'Would you…?' and a second conditional.","إنت في Shark Tank وجالك عرض 100 ألف مقابل 30%. اعمل counteroffer مؤدب بـ Would you…? وجملة شرط تاني."],
},
{
  id:"st-06", level:"B2", lvl:"B2", ar:"ليه قالوا «I'm out»؟ الـ red flags", min:10, drill:"g-rep",
  intro:"مش كل pitch في Shark Tank بيخلص بصفقة. هنا <b>كريم</b> عرض شركة جرابات موبايل قدام 5 Sharks، وكل واحد فيهم قال «I'm out» لسبب مختلف. هتعرف الأسباب الحقيقية اللي بتخلي المستثمر يرفض، وبعدين تحكي اللي اتقال بالـ reported speech.",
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
  story:{title:"Five Sharks, Five 'I'm Out's", text:
`Karim pitched his phone-case company. He asked for $200,000 for 5%. That meant a $4 million valuation.

The first Shark said the company was [overvalued]. "You sold only $150,000 last year," she said. "I can't value you at four million."

The second Shark asked if Karim had a [patent]. He didn't. "Then anyone can copy you tomorrow," he said. "I'm out."

The third Shark told him that phone cases were a [saturated market]. "There are a million brands. What's your [competitive advantage]?" Karim said his cases were "really nice". That was a [red flag|red flag].

The fourth Shark asked how much it cost to get one customer. Karim said it was $40 — but each case sold for $25. "Your [customer acquisition cost] is higher than your price!" she said. "You'll never [break even]."

The last Shark was kind. He said Karim was a great salesman but had a [cash flow] problem. "Come back when you know your numbers," he said. "I'm out — for now."`},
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
  shadow:["She said the company was overvalued.","He asked if Karim had a patent.","Your customer acquisition cost is higher than your price."],
  mission:["Retell Karim's pitch to a friend using reported speech. What did each Shark say?","احكي لصاحبك pitch كريم بالـ reported speech: كل Shark قال إيه؟"],
},
{
  id:"br-05", level:"B1", lvl:"B1+", ar:"الـ Punchline: كلمة واحدة بمعنيين", min:9, drill:"g-comp",
  intro:"الـ punchline هو السطر الأخير اللي بيخلي جمهور الباتل يصرخ، زي آخر جملة في النكتة. هتعرف إزاي الرابرز بيلعبوا بالكلمات: كلمتين نطقهم واحد، وكلمة ليها معنيين، وتشبيهات بتضرب.",
  words:[
    ["punchline","الجملة اللي بتضرب في الآخر","The punchline made the crowd scream."],
    ["wordplay","لعب بالكلمات","His wordplay is next level."],
    ["double meaning","معنى مزدوج","That line has a double meaning."],
    ["homophone","كلمتين نفس النطق ومعنى مختلف","'Break' and 'brake' are homophones."],
    ["simile","تشبيه بـ like / as","'Cold like ice' is a simile."],
    ["metaphor","استعارة (من غير like)","'I'm a lion' is a metaphor."],
    ["flow","طريقة ركوب الكلام على البيت","Her flow is so smooth."],
    ["bars","سطور الراب / الأبيات","He spits hard bars."],
  ],
  story:{title:"How a Punchline Works", text:
`A [punchline] is like a joke: the setup comes first, and the hit comes last. The crowd doesn't know what's coming until the final word.

The best rappers use [wordplay]. Take this line: "You need a [brake|homophone], 'cause you're going too fast — but the only break you'll get is when you're out of the battle." The words "brake" and "break" sound the same. That's a [homophone]. Your brain hears one meaning, then suddenly gets the second one. Boom.

Some lines have a [double meaning]: "I'm on a different level" can mean a better skill… or a higher floor in the building, if the battle is on the roof.

A [simile] uses "like" or "as": "I'm cold as December." A [metaphor] skips "like": "I'm the winter in your summer." Metaphors usually hit harder because they're more direct.

But even great [bars] die without [flow]. If the rhythm is wrong, the punchline lands late — and a late punchline is like a late joke. Nobody laughs.`},
  note:{title:"اعمل punchline بالمقارنة", html:
`<p>المقارنة هي أسهل punchline:</p>
<p class="en"><b>I'm colder than</b> … · <b>You're slower than</b> … · <b>the hardest</b> … <b>in</b> …</p>
<p>تشبيه: <b class="en">as cold as ice</b> · <b class="en">like a…</b></p>
<p>الكلمات اللي شبه بعض: <span class="en">break/brake · sole/soul · right/write · knight/night · bars (سطور) / bars (سجن)</span></p>`,
  ex:["I'm colder than December.","Your career is shorter than your bars.","I'm as sharp as a knife."]},
  gaps:[
    ["'Break' and 'brake' sound the same. They're ___.","homophone"],
    ["'Cold as ice' uses 'as', so it's a ___.","simile"],
    ["The last line that makes everyone scream is the ___.","punchline"],
    ["Her rhythm is perfect. She has great ___.","flow"],
    ["That line has a ___: it means two things at once.","double meaning"],
  ],
  quiz:[
    ["\"I'm the storm in your sunny day.\" This is a…",["simile","metaphor","homophone","question"],1,"مافيهاش like ولا as، يبقى <b class='en'>metaphor</b>."],
    ["Which pair are homophones?",["cold / hot","right / write","fast / quick","bar / beat"],1,"<b class='en'>right</b> و <b class='en'>write</b> نفس النطق."],
    ["Why does a punchline usually come at the END of the line?",["Because rappers are lazy","So the surprise hits last","It's a grammar rule","Because of the beat only"],1,"الـ setup الأول وبعدين المفاجأة، زي النكتة بالظبط."],
    ["Pick the line YOU like most:",["I'm colder than December.","Your bars are behind bars.","I'm the winter in your summer.","You need a brake — I'm the break you'll never get."],-1,"كلهم شغالين! التاني wordplay على كلمة bars (سطور / سجن). جرّب تكتب واحدة زيهم في المهمة."],
  ],
  order:[
    {en:"I'm colder than the winter", ar:"أنا أبرد من الشتا"},
    {en:"Your career is shorter than your bars", ar:"مشوارك أقصر من سطورك"},
    {en:"I'm as sharp as a knife", ar:"أنا حاد زي السكينة"}
  ],
  shadow:["I'm colder than December.","Your bars belong behind bars.","A late punchline is like a late joke."],
  mission:["Write 4 bars about yourself: one comparative (than), one superlative (the most…), one simile (like/as) and one wordplay.","اكتب 4 bars عن نفسك: مقارنة (than)، وأفضلية (the most)، وتشبيه (like/as)، ولعب بالكلمات."],
},
{
  id:"br-06", level:"B2", lvl:"B2", ar:"الرد الساحق: idioms للتحفيل بشياكة", min:9, drill:"g-too",
  intro:"قبل الباتل وأثناءه، الرابرز بيحفّلوا على بعض بكلام اسمه <b>trash talk</b>. هنا هتتعلم تعبيراته، وإزاي ترد بشياكة من غير شتايم. الحكاية عن <b>Ziko</b>: رابر كان ملك الساحة، ومستواه وقع، ورجع يواجه رابر صغير مغرور.",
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
  story:{title:"The Comeback", text:
`For three years, Ziko was the king of the underground. Then he [fell off|fall off]. New rappers laughed at him online.

Tonight he was battling Venom — young, loud, and full of [hype]. Venom went first and [talked trash|talk trash] for two minutes. "Ziko, you're too old for this! This stage is [out of your league|out of your league] now. Go home!"

The crowd went crazy. It was such a strong round that people thought it was over.

Then Ziko [stepped up|step up]. He didn't shout. He just smiled.

"You talk so much, but you're [all bark and no bite]. You've got enough followers, but not enough bars. You call it fire — I call it hype in a nice jacket."

Silence. Then the whole room exploded.

Venom tried to [hold his own|hold your own], but his second round was too slow and not sharp enough. Ziko won three rounds to zero. It wasn't just a win. It was a [comeback].`},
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
    ["If someone talks trash to you, what's YOUR style?",["Stay calm and smile like Ziko","Hit back harder","Ignore them completely","Make a joke"],-1,"Ziko كسب بالهدوء. قول ستايلك: <span class='en'>I usually… because…</span>"],
  ],
  order:[
    {en:"You are all bark and no bite", ar:"إنت كلام كتير ومفيش فعل"},
    {en:"This stage is out of your league", ar:"المسرح ده أعلى من مستواك"},
    {en:"You talk so much but say nothing", ar:"بتتكلم كتير أوي بس مابتقولش حاجة"}
  ],
  shadow:["You're all bark and no bite.","You've got enough followers, but not enough bars.","It wasn't just a win. It was a comeback."],
  mission:["Write a polite but sharp comeback (4–6 lines) to someone who says your English is bad. Use too, enough, so and such.","اكتب رد قوي بس محترم (4–6 سطور) على حد قالك إنجليزيتك وحشة. استخدم too و enough و so و such."],
},
);
LESSONS.push(
{
  id:"ps-05", level:"B2", lvl:"B2", ar:"Toxic ولا healthy؟ علامات الخطر في العلاقات", min:10, drill:"g-link",
  intro:"<b>نور</b> وصلها 3 رسايل من الشخص اللي بتحبه، ومش عارفة هي اللي بتتخيل ولا فيه حاجة غلط فعلًا. هنا الكلام اللي بيتقال في أي فيديو أو بودكاست عن العلاقات، وإزاي تحلّل موقف بجملة فيها «رغم إن».",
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
  story:{title:"Three Messages", text:
`Nour showed her friend three messages and asked, "Am I overthinking this?"

Message one, from Adam: "You're so sensitive. I never said that. You always imagine things." Her friend frowned. "If he keeps saying things never happened, that's [gaslighting]. It makes you doubt your own memory."

Message two: "Fine. Do whatever you want. I don't care :)". "That's [passive-aggressive|passive-aggressive]," her friend said. "He's angry, but he won't say it directly."

Message three: "Why didn't you answer in 5 minutes? Who were you with?" "That one is a [red flag|red flag / green flag]. Checking your phone and controlling your time — that's not love, that's control."

Nour sighed. "Although he's sweet sometimes, I always feel like I'm [walking on eggshells|walk on eggshells]."

"Healthy people are [supportive]," her friend said. "They respect your [boundaries]. They don't make you feel crazy, and they don't [take you for granted|take (someone) for granted]. Despite the sweet moments, a [manipulative] person makes you smaller, not bigger."

Nour looked at her phone for a long time. Then she wrote one sentence: "I need some time to think."`},
  note:{title:"التحليل الناضج = تناقض", html:
`<p><b class="en">Although</b> + جملة: <span class="en">Although he's sweet sometimes, I feel unsafe.</span></p>
<p><b class="en">Despite</b> + اسم أو -ing: <span class="en">Despite the sweet moments, …</span></p>
<p><b class="en">However,</b> في أول جملة جديدة: <span class="en">He apologised. However, he did it again.</span></p>`,
  ex:["Although he's sweet sometimes, I feel like I'm walking on eggshells.","Despite the sweet moments, it's not healthy.","He apologised. However, he did it again."]},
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
    {en:"Although he is sweet I feel unsafe", ar:"رغم إنه لطيف، مش حاسة بالأمان"},
    {en:"Don't take your friends for granted", ar:"ماتعتبرش وجود صحابك حاجة مضمونة"}
  ],
  shadow:["Healthy people respect your boundaries.","Although he's sweet sometimes, I feel like I'm walking on eggshells.","That's not love. That's control."],
  mission:["Describe a red flag and a green flag you've seen in a friendship or at work. Use although, despite and however.","اوصف red flag و green flag شفتهم في صحوبية أو شغل. استخدم although و despite و however."],
},
{
  id:"ps-06", level:"B1", lvl:"B1+", ar:"ليه الفيديو ده عمل viral؟", min:9, drill:"g-pass",
  intro:"فيديو طوله 28 ثانية، اتصور في أوضة نوم بإضاءة وحشة، واتشاف 12 مليون مرة في 3 أيام. ليه؟ هنحلّله زي صناع المحتوى المحترفين: الـ hook والـ retention والـ algorithm.",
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
  story:{title:"Anatomy of a Viral Video", text:
`The video was only 28 seconds long. It was posted at 9 p.m. on a Tuesday, and by Friday it had been watched twelve million times. Why?

First, the [hook]. The first line was: "Nobody tells you this about your first job." In two seconds, you're curious. Hooks are designed to create a question in your head.

Second, it was [relatable]. A young guy was shown pretending to understand a meeting full of business words. Millions of people thought, "That's me!" Relatable videos are shared because people want to say "this is so us."

Third, [retention]. The video was edited fast — a new joke every four seconds — so almost nobody left early. When people watch till the end, the [algorithm] understands that the video is good, and it's pushed to more people.

Fourth, the caption asked a slightly [controversial] question: "Is it OK to fake it at work?" The comments exploded. That's [engagement].

Finally, it felt [authentic]. It wasn't filmed in a studio. It was filmed in a bedroom with bad lighting. The creator found his [niche]: office life comedy. Today, he has two million followers.`},
  note:{title:"المبني للمجهول في تحليل المحتوى", html:
`<p>لما بنحلل، غالبًا مش مهم مين عمل، المهم إيه اللي حصل للفيديو:</p>
<p><span class="en">It <b>was posted</b> at 9 p.m.</span> · <span class="en">It <b>had been watched</b> 12 million times.</span></p>
<p><span class="en">Hooks <b>are designed</b> to…</span> · <span class="en">It <b>is pushed</b> to more people.</span></p>`,
  ex:["The video was watched twelve million times.","Hooks are designed to create curiosity.","Relatable videos are shared more."]},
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
    {en:"Hooks are designed to create curiosity", ar:"الـ hooks معمولة عشان تخليك فضولي"},
    {en:"People love authentic creators", ar:"الناس بتحب صناع المحتوى الحقيقيين"}
  ],
  shadow:["The video was watched twelve million times.","Relatable videos are shared because people want to say 'this is so us'.","Hooks are designed to create a question in your head."],
  mission:["Pick a viral video you remember. Explain why it went viral using at least 4 words from this lesson and 2 passive sentences.","اختار فيديو viral فاكره، واشرح ليه انتشر بـ 4 كلمات من الدرس على الأقل وجملتين مبني للمجهول."],
},
{
  id:"ai-05", level:"B1", lvl:"B1+", ar:"الـ Prompting زي المحترفين", min:9, drill:"g-ger",
  intro:"الـ prompt هو الطلب اللي بتكتبه لأي AI. <b>سامي</b> كتب طلب من كلمتين وجاله رد ملوش لازمة، وصاحبته <b>منى</b> وريته الفرق. هنا الكلام اللي بتقراه في أي مقال عن الـ AI، وإزاي تكتب prompt محترم بالإنجليزي.",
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
  story:{title:"Why Your Prompt Didn't Work", text:
`Sami typed: "Write about marketing." The [output] was long, boring and useless. He was annoyed. "This AI is stupid," he said.

His friend Mona laughed. "It's not stupid. You gave it zero [context]. Imagine asking a new employee to 'write about marketing'. What would they do?"

She rewrote the [prompt]: "You're a marketing expert. Write 5 Instagram captions for a small coffee shop in Cairo. The audience is university students. Keep each caption under 20 words and add one emoji."

The result was perfect.

"Three rules," Mona said. "One: avoid being vague — give the role, the task, the audience and the format. Two: ask it to say 'I don't know' when it isn't sure, because models sometimes [hallucinate]. Three: [iterate]. Your first prompt is rarely your best one."

"And if I need it to be an expert in one area?" Sami asked. "Companies [fine-tune|fine-tune] models for that. But for you, a good prompt is enough. Oh, and long prompts cost more [tokens|token] — so be clear, not long."

Sami tried one more thing: a strange [edge case|edge case] — a coffee shop that only opens at night. The model handled it well. He smiled. "OK. Maybe it's not stupid."`},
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
    ["\"Avoid ___ jargon.\"",["to use","using","use","used"],1,"<b class='en'>avoid</b> + -ing."],
    ["'Hallucinate' in AI means…",["it sees images","it invents false information confidently","it sleeps","it repeats the prompt"],1,"بيألّف معلومة غلط وبثقة. عشان كده بنطلب منه يقول «مش عارف»."],
    ["Which AI project would YOU build first?",["An English tutor that knows my interests","A bot that analyses Shark Tank pitches","A rap-lyrics rhyme helper","A personality analyser for chats"],-1,"كلهم ينفعوا مشاريع حقيقية. قول: <span class='en'>I'd build… because…</span>"],
  ],
  order:[
    {en:"Avoid using technical words", ar:"ابعد عن الكلمات التقنية"},
    {en:"Ask it to explain step by step", ar:"اطلب منه يشرح خطوة بخطوة"},
    {en:"Give the model more context", ar:"ادّي الموديل تفاصيل أكتر عن طلبك"}
  ],
  shadow:["Give the model the role, the task, the audience and the format.","Avoid using technical words.","Your first prompt is rarely your best one."],
  mission:["Write a professional English prompt for an AI that teaches you English through your interests. Include role, task, audience, format and 2 rules (avoid…, keep…).","اكتب prompt احترافي بالإنجليزي لـ AI يعلّمك إنجليزي من اهتماماتك: الدور والمهمة والجمهور والشكل، وقاعدتين (avoid…، keep…)."],
},
{
  id:"ai-06", level:"B2", lvl:"B2", ar:"قصة bug: الساعة 3 الفجر", min:10, drill:"g-past",
  intro:"الساعة 3 الفجر، وصفحة الدفع في الموقع واقعة، والعملا مش عارفين يدفعوا. بعد أي مشكلة زي دي، المبرمجين بيكتبوا تقرير اسمه <b>postmortem</b>: إيه اللي حصل وليه. هتتعلم تحكيه بالإنجليزي بأزمنة الماضي.",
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
  story:{title:"The 3 a.m. Bug", text:
`At 3 a.m., Yousef's phone was ringing. The payment page was down. Customers were trying to pay, but every payment was failing.

He opened his laptop. The error had started at 11 p.m., right after the new release. It was clearly a [regression|regression] — the page had worked perfectly the day before.

First, he tried to [reproduce] the bug on his machine. It worked fine. Strange. Then he read the [stack trace]. The error came from an old library function. Somebody had updated the library, and that function was now [deprecated] — and on the server, it was completely removed.

While he was searching for the [root cause], customers were still losing money. So he did the safe thing: he [rolled back|roll back] the release. In five minutes, payments were working again.

The next morning, the team wrote a postmortem. "What went wrong? We updated a library without reading the changelog. What should we have done? We should have run the payment tests before releasing."

They added a quick [workaround] that day, and the next week they [refactored|refactor] the whole payment module. Yousef didn't get much sleep — but he got a great story.`},
  note:{title:"احكي المشكلة: 3 أزمنة ماضي", html:
`<p><b>الخلفية</b> (past continuous): <span class="en">Customers <b>were trying</b> to pay.</span></p>
<p><b>الأحداث</b> (past simple): <span class="en">He <b>opened</b> his laptop. He <b>rolled back</b> the release.</span></p>
<p><b>حاجة حصلت قبلها</b> (past perfect = had + V3): <span class="en">Somebody <b>had updated</b> the library.</span></p>`,
  ex:["Customers were trying to pay when the page went down.","Somebody had updated the library.","We should have run the tests."]},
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
    ["It's 3 a.m. and payments are failing. What do YOU do first?",["Roll back immediately","Find the root cause first","Wake up the whole team","Post a message to customers"],-1,"معظم الفرق بتعمل roll back الأول عشان توقف الخسارة، وبعدين تدوّر على السبب."],
  ],
  order:[
    {en:"We rolled back the release", ar:"رجّعنا النسخة اللي قبلها"},
    {en:"Somebody had updated the library", ar:"حد كان حدّث المكتبة قبلها"},
    {en:"We should have run the tests", ar:"كان المفروض نشغّل الاختبارات"}
  ],
  shadow:["The update caused a regression.","While he was searching for the root cause, customers were still losing money.","We should have run the payment tests before releasing."],
  mission:["Tell the story of a problem you solved (tech or not). Use past continuous for background, past simple for events, and had + V3 for something that happened before.","احكي مشكلة حلّيتها (برمجة أو أي حاجة): الخلفية بـ was/were + ing، والأحداث بالماضي البسيط، وحاجة حصلت قبلها بـ had + V3."],
},
{
  id:"cm-05", level:"B1", lvl:"B1+", ar:"احكي حكاية تشدّ: الـ plot twist", min:9, drill:"g-past",
  intro:"الحكي فن، وأحلى حكاية هي اللي فيها مفاجأة في الآخر (plot twist). هنا حكاية واحد ركب عربية Uber غلط، والكلمات اللي بتخلي الناس مستنية نهاية حكايتك.",
  words:[
    ["all of a sudden","فجأة","All of a sudden, the lights went out."],
    ["it turned out (that)","طلع في الآخر إن","It turned out he was her brother."],
    ["plot twist","مفاجأة بتقلب الحكاية","What a plot twist!"],
    ["to make a long story short","من الآخر / باختصار","To make a long story short, we missed the flight."],
    ["out of nowhere","من العدم / فجأة","A dog appeared out of nowhere."],
    ["at first","في الأول","At first, I didn't believe him."],
    ["in the end","في الآخر","In the end, everything was fine."],
    ["you won't believe","مش هتصدّق","You won't believe what happened."],
  ],
  story:{title:"The Wrong Uber", text:
`[You won't believe|you won't believe] what happened to me last week.

I was standing outside the mall, and it was raining hard. I was waiting for my Uber. [All of a sudden], a white car stopped in front of me. The driver waved, so I jumped in.

[At first], everything was normal. The driver was playing music and talking about football. But after ten minutes, I noticed something strange: we were driving in the opposite direction from my house.

"Excuse me," I said, "where are we going?" He looked at me in the mirror. "To the airport, of course. Aren't you Mr. Hassan?"

I wasn't Mr. Hassan. [It turned out] the real Mr. Hassan had ordered the same car model, in the same colour, at the same mall. And my Uber had been waiting for me for fifteen minutes!

Then came the [plot twist]. Out of nowhere, the driver started laughing. "Mr. Hassan just called me," he said. "He's still at the mall. He got into YOUR Uber!"

[To make a long story short], we called both cars and met at a petrol station to switch passengers. [In the end], Mr. Hassan and I became friends. We still meet for coffee.`},
  note:{title:"هيكل الحكاية اللي بتشدّ", html:
`<p>1️⃣ الـ hook: <span class="en">You won't believe what happened…</span></p>
<p>2️⃣ الخلفية: <span class="en">I <b>was standing</b>… it <b>was raining</b>…</span></p>
<p>3️⃣ الحدث: <span class="en"><b>All of a sudden</b>, a car <b>stopped</b>.</span></p>
<p>4️⃣ المفاجأة: <span class="en"><b>It turned out</b> the real Mr. Hassan <b>had ordered</b>…</span></p>
<p>5️⃣ النهاية: <span class="en"><b>In the end</b>, …</span></p>`,
  ex:["You won't believe what happened to me.","All of a sudden, a car stopped in front of me.","It turned out he had ordered the same car."]},
  gaps:[
    ["___ , the lights went out and everyone screamed.","All of a sudden"],
    ["We thought he was a stranger, but it ___ he was her cousin.","turned out"],
    ["What a ___! I didn't see that coming.","plot twist"],
    ["___ , I didn't like him, but now he's my best friend.","At first"],
    ["___ , everything was fine and we laughed about it.","In the end"],
  ],
  quiz:[
    ["Which phrase starts a story with a hook?",["In the end,","You won't believe what happened…","To make a long story short,","At first,"],1,"الجملة دي بتخلي اللي قدامك عايز يسمع."],
    ["\"It turned out the real Mr. Hassan ___ the same car.\"",["has ordered","had ordered","orders","was order"],1,"حاجة حصلت قبل اللحظة اللي بنحكي عنها = <b class='en'>had + V3</b>."],
    ["'To make a long story short' is used to…",["start a story","skip details and go to the end","ask a question","say sorry"],1,"بتقفز للخلاصة."],
    ["Which ending would YOU choose for this story?",["They became friends","I missed my flight","The driver was a famous actor","It was all a prank show"],-1,"مافيش غلط! جرّب تحكي نهايتك بـ <span class='en'>In the end, …</span>"],
  ],
  order:[
    {en:"You won't believe what happened", ar:"مش هتصدّق اللي حصل"},
    {en:"All of a sudden the lights went out", ar:"فجأة النور قطع"},
    {en:"It turned out he was her brother", ar:"طلع في الآخر إنه أخوها"}
  ],
  shadow:["You won't believe what happened to me last week.","All of a sudden, a white car stopped in front of me.","To make a long story short, we became friends."],
  mission:["Tell a short true (or invented) story with a plot twist. Use at least 5 phrases from this lesson.","احكي حكاية قصيرة (حقيقية أو متألفة) فيها plot twist، واستخدم 5 تعبيرات من الدرس على الأقل."],
},
{
  id:"cm-06", level:"B2", lvl:"B2", ar:"اختلف بأدب: نقاش بمستوى عالي", min:9, drill:"g-rep",
  intro:"اتنين ضيوف في بودكاست بيتناقشوا: هل الـ AI هياخد شغلنا؟ من نقاشهم هتتعلم تقول «لأ، إنت غلطان» من غير ما تبان قليل الذوق، وتعبيرات النقاش المحترم.",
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
`On a tech podcast, two guests were discussing a hot question: "Will AI take our jobs?"

Rana said, "Absolutely. In ten years, half of today's jobs will be gone."

Mostafa smiled. "[I see your point, but…|I see your point, but…] history doesn't agree. [I'd argue that|I'd argue that…] new technology always creates new kinds of work."

"[With all due respect], this time is different," Rana replied. "AI doesn't just do physical work. It writes, it designs, it codes."

"[That's a fair point]," Mostafa admitted. "[To be fair], some jobs will disappear. But [it depends on] how fast people learn new skills."

The host jumped in. "Let me [play devil's advocate]. What if people can't learn fast enough?"

Mostafa thought for a moment. "Then governments and companies must help. That's the real challenge."

At the end, the host asked what they had learned. Rana said she still believed many jobs were in danger. Mostafa said he was more optimistic. "So we [agree to disagree]?" the host asked. They both laughed. "Yes — but respectfully."`},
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
    ["Will AI take most jobs? YOUR opinion:",["Yes, most jobs","Some jobs, but new ones will appear","No, it's just hype","It depends on how fast people learn"],-1,"قول رأيك بأدب: <span class='en'>I'd argue that… / To be fair, …</span>"],
  ],
  order:[
    {en:"I see your point but I don't agree", ar:"فاهم وجهة نظرك، بس مش موافق"},
    {en:"With all due respect that's not true", ar:"مع كامل احترامي، ده مش صح"},
    {en:"Let's agree to disagree", ar:"خلّينا نتفق إننا مختلفين"}
  ],
  shadow:["I see your point, but I'd argue that new technology creates new jobs.","With all due respect, this time is different.","To be fair, it depends on how fast people learn."],
  mission:["Will AI take your future job? Give your opinion, then play devil's advocate against yourself. Use 5 phrases from this lesson.","الـ AI هياخد شغلك في المستقبل؟ قول رأيك، وبعدين العب devil's advocate ضد نفسك. استخدم 5 تعبيرات من الدرس."],
},
);
