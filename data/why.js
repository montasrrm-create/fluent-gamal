// Explanations of the built-in content: the full explanation of every grammar rule, and "why is this the answer" for EVERY question.
// Keyed by unit / lesson id, in the same order as the questions in the other data files (scripts/test-why.mjs checks nothing is missing).
//   grammar unit: {rule: rich HTML, items: [why, …]}      lesson: {g: gaps, o: order, t: translate}
// Style: Egyptian Arabic, the reason first, then why the tempting wrong option fails. One idea per line, no filler.
const WHY = {
"g-pres": {
rule: `<div class="formula">روتين → <i>he plays</i><br>دلوقتي → <i>he is playing</i></div>
<p><b>المضارع البسيط (he plays):</b></p>
<ul><li>عادة أو روتين بيتكرر: every day و usually و always و never.</li><li>حقيقة ثابتة: Owls deliver the post.</li><li>مواعيد وجداول: The train leaves at eleven.</li></ul>
<p><b>المضارع المستمر (he is playing):</b></p>
<ul><li>حاجة بتحصل وإنت بتتكلم: now و right now و Look! وغيرهم.</li><li>حاجة مؤقتة الفترة دي: this week و this summer.</li></ul>
<p><b>إزاي تكوّنه:</b></p>
<ul><li>في البسيط، مع he و she و it بنزوّد s للفعل: he plays.</li><li>في السؤال والنفي، الـ s بتروح للمساعد والفعل بيرجع لأصله: Does he play? و He doesn't play.</li><li>المستمر محتاج حاجتين مع بعض: am / is / are وبعدهم فعل فيه ing.</li></ul>
<p>⚠️ أفعال الرأي والإحساس (know, like, want, need, believe) مابتاخدش ing حتى لو بتتكلم عن دلوقتي: I need help now.</p>`,
items: [
"كلمة every evening معناها عادة بتتكرر، والعادة بتاخد مضارع بسيط. الفاعل Hermione مفرد (زي she)، فبنزوّد s للفعل.",
"كلمة Look! و right now معناهم إن الحاجة بتحصل قدامك حالًا، فبنستخدم is + flying. أما flies فمعناها إنه بيطير كعادة.",
"الفعل like إحساس، فمابياخدش ing. والنفي مع Ron (زي he) بيبقى doesn't، والفعل بعدها من غير s.",
"كلمة Shh! معناها إن ده بيحصل دلوقتي وإحنا بنتكلم، فبنقول is watching. كلمة watching لوحدها ناقصها is.",
"مواعيد القطر جدول ثابت، والجداول بتاخد مضارع بسيط حتى لو الميعاد لسه جاي. القطر مفرد، فالفعل بياخد s.",
"الفعل know مابياخدش ing، فالسؤال بيبدأ بـ Do مش Are. ومع you المساعد هو Do، أما Does فلـ he و she و it.",
"كلمة this week بتقول إن البناء شغال الفترة دي ومؤقت، فبنستخدم is building. أما builds فمعناها إن دي شغلانته على طول.",
"كلمة usually علامة على العادة، يبقى مضارع بسيط. Dumbledore مفرد، فبنقول speaks بالـ s.",
"هو بيضحك دلوقتي حالًا، فالسؤال مستمر. وفي السؤال are بتيجي قبل you، عشان كده ترتيب you are laughing غلط هنا.",
"دي حقيقة ثابتة عن Hogwarts، فالزمن مضارع بسيط. كلمة Owls جمع، والجمع مابياخدش s في الفعل.",
"كلمة think هنا معناها «رأيي إن»، والرأي مابياخدش ing. ومع I الفعل بيفضل من غير s.",
"كلمة this summer بتقول إنها إقامة مؤقتة، فبنستخدم is staying. لو قلنا stays يبقى ده بيته كل مرة.",
"كلمة never بتتكلم عن طبعها على طول، يبقى مضارع بسيط. الفاعل She، فبنقول forgets بالـ s.",
"السؤال عن وظيفة التعويذة، ودي حقيقة ثابتة. كلمة does شالت الـ s، فالفعل الأخير do بيفضل على أصله.",
"الفعل need مابياخدش ing حتى لو الاحتياج دلوقتي. Neville مفرد، فبنقول needs بالـ s."]},
"g-past": {
rule: `<div class="formula">الخلفية الشغالة → <i>was / were + ing</i><br>الحدث اللي حصل → <i>V2 (saw, fell)</i></div>
<p>تخيّل مشهد فيلم: فيه حاجة شغالة في الخلفية، وفجأة حصل حدث.</p>
<p><b>الماضي المستمر (was walking):</b></p>
<ul><li>للحاجة اللي كانت شغالة وماخلصتش وقتها.</li><li>بنقول was مع I و he و she و it، وبنقول were مع you و we و they.</li></ul>
<p><b>الماضي البسيط (saw):</b></p>
<ul><li>للحدث القصير اللي حصل وخلص.</li><li>لو أحداث ورا بعض في الحكاية، كلها ماضي بسيط: He smiled and left.</li><li>في النفي والسؤال بنستخدم did، والفعل بيرجع لأصله: I didn't see.</li></ul>
<p><b>الربط بينهم:</b></p>
<ul><li>كلمة when بتيجي قبل الحدث القصير: when he saw the ghost.</li><li>كلمة while بتيجي قبل الخلفية الطويلة: while Ron was sleeping.</li></ul>
<p>⚠️ كلمة during معناها برضه «وقت كذا»، بس بعدها اسم مش جملة: during the lesson.</p>`,
items: [
"المشي كان شغال، وفجأة شاف Peeves وقطع عليه. الخلفية الشغالة بتاخد was + ing. ومع Harry بنقول was مش were.",
"هروب Scabbers حدث قصير حصل مرة وخلص وسط نوم Ron، فبياخد ماضي بسيط escaped.",
"القراية كانت شغالة لما النور قطع، يعني خلفية، فبنقول was reading. و Hermione مفرد فمابناخدش were.",
"الوقوع حدث لحظي حصل وخلص، فبنستخدم الماضي البسيط من fall وهو fell. خد بالك، كلمة felt ماضي feel يعني حَس.",
"السؤال عن حاجة كانت شغالة وقت معيّن (at midnight)، فبنستخدم الماضي المستمر. ومع you بنقول were، وفي السؤال were بتيجي الأول.",
"الأكل كان شغال، وظهور الترول هو الحدث اللي قطعه، فبياخد ماضي بسيط appeared.",
"كلمة didn't شايلة الماضي لوحدها، فالفعل بعدها بيرجع لأصله see. عشان كده didn't saw فيها ماضي مرتين.",
"المطر كان نازل طول وقت الماتش، يعني خلفية مستمرة، فبنقول was raining. و It بتاخد was مش were.",
"الضحك والتنضيف كانوا شغالين في نفس الوقت، والاتنين بياخدوا ماضي مستمر. Fred and George اتنين، فبنقول were.",
"كلمة last winter وقت محدد خلص، فبنستخدم ماضي بسيط. ماضي find هو found، أما founded فمعناها «أسّس».",
"فتح الباب حدث قصير، وقبله بنستخدم When. كلمة While بتيجي مع حاجة طويلة شغالة، و During بعدها اسم بس.",
"كلام Snape كان شغال مدة، فبنربطه بـ While. كلمة During معناها قريب، بس بعدها اسم زي the lesson مش جملة كاملة.",
"ابتسم وبعدين خرج: حدثين ورا بعض، والأحداث المتتالية بتاخد ماضي بسيط. وبما إن left ماضي، smiled لازم تبقى زيها.",
"كانوا لسه في الطريق لما العربية عطلت، فالطيران خلفية شغالة: were flying. ومع They بنقول were مش was."]},
"g-pp": {
rule: `<div class="formula">لحد دلوقتي → <i>have / has + V3</i><br>وقت محدد خلص → <i>V2</i></div>
<p>اسأل نفسك سؤال واحد: <b>هل الجملة بتقول إمتى بالظبط؟</b></p>
<p><b>لو آه، يبقى ماضي بسيط:</b></p>
<ul><li>last year و yesterday و in 2020 و two years ago كلها أوقات خلصت: We sold 4,000 units last year.</li><li>السؤال بكلمة When برضه ماضي بسيط: When did you start?</li></ul>
<p><b>لو لأ، والموضوع لسه مرتبط بدلوقتي، يبقى have / has + V3:</b></p>
<ul><li>نتيجة لحد دلوقتي: so far و since January.</li><li>تجربة في حياتك: ever و never و before.</li><li>حاجة لسه حاصلة أو لسه ماحصلتش: just و already و yet.</li></ul>
<p><b>إزاي تكوّنه:</b></p>
<ul><li>بنقول has مع he و she و it، وبنقول have مع الباقي.</li><li>بعدهم التصريف التالت: sold و raised و made و seen.</li><li>كلمة yet بتيجي في آخر النفي والسؤال: We haven't made a profit yet.</li></ul>`,
items: [
"كلمة so far معناها «لحد دلوقتي»، والبيع لسه مستمر، فبنستخدم have + التصريف التالت. تصريف sell التالت هو sold.",
"كلمة Last year وقت محدد وخلص، فلازم ماضي بسيط. have sold ماينفعش مع وقت خلص.",
"السؤال عن تجربة في أي وقت من حياتك لحد دلوقتي (ever و before)، فبنقول Have you ever وبعدها التصريف التالت pitched.",
"كلمة ago معناها «من كذا»، وبتيجي بعد المدة: two years ago. لو ترجمناها بالحرف وقلنا before two years تبقى غلط.",
"كلمة already معناها إن الحاجة تمّت ونتيجتها موجودة دلوقتي، فبنستخدم has raised. و yesterday ماتنفعش هنا لأنها وقت محدد.",
"كلمة yet معناها «لسه لحد دلوقتي»، فبنستخدم haven't + التصريف التالت made.",
"كلمة In 2022 وقت محدد خلص، فبنستخدم ماضي بسيط launched. have launched ماتجيش مع سنة فاتت.",
"كلمة have got معناها «عندك»، وفي السؤال have بتيجي قبل you. عشان كده you have got ترتيبها ترتيب جملة مش سؤال.",
"هو بيتكلم عن حياته كلها لحد دلوقتي، فبنقول have never seen. بعد have بييجي التصريف التالت seen مش saw.",
"كلمة since January يعني من يناير لحد دلوقتي، والفترة دي بتاخد have + التصريف التالت.",
"السؤال بكلمة When عايز وقت محدد، فبيبقى ماضي بسيط بـ did. والفعل بعد did على أصله start.",
"كلمة just معناها «لسه حالًا»، وبتيجي بين has والتصريف التالت: has just made.",
"كلمة in our first year فترة خلصت، يبقى ماضي بسيط. ماضي lose هو lost.",
"كلمة yet في السؤال معناها «ولا لسه؟»، فبنستخدم Has he + التصريف التالت signed."]},
"g-since": {
rule: `<div class="formula">for + مدة → <i>for three years</i><br>since + نقطة بداية → <i>since 2021</i></div>
<p>«بقالي كذا بعمل كذا» معناها إن الحاجة بدأت زمان ولسه شغالة. العربي بيستخدم المضارع، والإنجليزي بيستخدم <b>have / has been + ing</b>.</p>
<p><b>تختار for ولا since؟</b></p>
<ul><li>كلمة for بعدها مدة تتعدّ: ten minutes و two hours و six months.</li><li>كلمة since بعدها لحظة البداية: 2021 و March و last summer، أو جملة كاملة: since we joined.</li></ul>
<p><b>الزمن:</b></p>
<ul><li>حاجة بتعملها ولسه: I have been working here since March.</li><li>أفعال زي know و have (يمتلك) مابتاخدش ing، فبنقول have known و have had.</li><li>السؤال: How long have you been + ing?</li></ul>
<p>❌ <span class="en">I am working here since 2020.</span></p>
<p>✅ <span class="en">I have been working here since 2020.</span></p>`,
items: [
"كلمة three years مدة بتتعدّ، والمدة بتاخد for. أما since فمحتاجة نقطة بداية زي 2021.",
"سنة 2021 هي نقطة البداية، فبنستخدم since. لو كنا بنقول عدد السنين كنا هنستخدم for.",
"الشغل بدأ في مارس ولسه مستمر، فبنقول have been working. المضارع am working مابيجيش مع since رغم إننا بنقولها كده بالعربي.",
"كلمة How long بتسأل عن مدة لسه شغالة، فبنستخدم have been + ing. وفي السؤال have بتيجي قبل you.",
"الموسم الأول هو نقطة البداية، مش مدة، فبنستخدم since.",
"كلمة two hours مدة، فبناخد for. كلمة until معناها «لحد»، فمعناها مختلف.",
"المعرفة بدأت من أيام المدرسة ولسه، فبنحتاج have. والفعل know مابياخدش ing، فبنقول have known مش have been knowing.",
"جملة we joined Amazon هي لحظة البداية، وكلمة since ممكن ييجي بعدها جملة كاملة.",
"كلمة ten minutes مدة، فبناخد for. ولاحظ إن during بعدها اسم حدث زي the meeting، مش عدد دقايق.",
"السؤال عن المدة، وده دور How long. كلمة How much للكمية، و How many للعدد.",
"العربية معاه من 5 سنين ولسه، فبنستخدم have had. كلمة have هنا معناها «يمتلك»، وبالمعنى ده مابتاخدش ing.",
"كلمة six months مدة، فبناخد for. كلمة ago بتيجي بعد المدة وللحاجة اللي خلصت.",
"التجربة بدأت الصيف اللي فات ولسه شغالة، فبنقول have been testing. المضارع are testing مابيجيش مع since."]},
"g-fut": {
rule: `<div class="formula">خطة متقررة → <i>going to</i><br>قرار دلوقتي أو وعد → <i>will</i><br>ميعاد متحدد → <i>I'm meeting</i></div>
<p>التلاتة معناهم «هـ» بالعربي، والفرق في <b>إمتى قررت</b>.</p>
<p><b>going to:</b></p>
<ul><li>حاجة كنت مقررها قبل ما تتكلم: We're going to open a second store.</li><li>توقع عليه دليل قدامك: Look at those numbers! It's going to fail.</li></ul>
<p><b>will:</b></p>
<ul><li>قرار طلع في اللحظة: OK, I'll take it!</li><li>وعد: I promise I will pay you back.</li><li>رأي أو توقع عام، غالبًا مع I think: AI will change everything.</li></ul>
<p><b>المضارع المستمر:</b></p>
<ul><li>ميعاد متفق عليه، ليه يوم أو ساعة: I'm meeting them on Monday.</li></ul>
<p>⚠️ بعد will الفعل بييجي على طول من غير to، والنفي منها won't. أما going to فلازم قبلها am / is / are.</p>`,
items: [
"فتح الفرع خطة متقررة للسنة الجاية، فبنستخدم are going to + فعل. كلمة going لوحدها ناقصها to.",
"الموافقة قرار طلع في اللحظة بعد ما سمع العرض، وده دور will (اختصارها 'll). أما going to فللحاجة المتقررة من قبل.",
"ده ميعاد متحدد بيوم وساعة، فبنستخدم المضارع المستمر I'm meeting.",
"كلمة I promise وعد، والوعود بتاخد will وبعدها الفعل على أصله.",
"فيه دليل قدامك (الأرقام وحشة)، والتوقع المبني على دليل بياخد is going to.",
"كلمة I think معناها إن ده رأي وتوقع عام، فبنستخدم will. و going to هنا ناقصها is قبلها.",
"التليفون رن دلوقتي وهو قرر يرد في نفس اللحظة، يبقى will. لو كان مقرر من قبل كنا هنقول going to.",
"السؤال عن خطته للفلوس، فبنستخدم are you going to + فعل. في السؤال are بتيجي قبل you.",
"الإطلاق بكرة وكل حاجة جاهزة، يعني ميعاد متحدد، فبنستخدم المضارع المستمر.",
"كلمة won't هي نفي will، وهنا هو بيوعد إنه مش هيقول. don't معناها إنه مابيقولش كعادة.",
"جملة She has decided معناها إن القرار اتاخد خلاص، والقرار المسبق بياخد is going to.",
"بيسأله عن قراره دلوقتي لو السعر نزل، وده جزء من شرط بـ if، فبنستخدم Will."]},
"g-if1": {
rule: `<div class="formula">If + مضارع → <i>will + verb</i></div>
<p>بنستخدمه لحاجة <b>ممكن تحصل فعلًا</b>: صفقة، أو خطة، أو تحذير.</p>
<p><b>الجملة ليها نصين:</b></p>
<ul><li>نص الشرط (بعد if) بياخد مضارع بسيط: If you give me 20%.</li><li>نص النتيجة بياخد will: I'll invest.</li><li>النصين ممكن يتبدلوا، والقاعدة ماتتغيرش: I'll invest if you give me 20%.</li></ul>
<p><b>كلمة unless:</b></p>
<ul><li>معناها «إلا لو»، يعني if not.</li><li>فيها نفي جاهز، فمانحطش don't بعدها: Unless you agree, there's no deal.</li></ul>
<p>❌ <span class="en">If you will give me 20%, I'll invest.</span></p>
<p>✅ <span class="en">If you give me 20%, I'll invest.</span></p>
<p>💡 المعنى مستقبل في النصين، بس will بتتقال مرة واحدة بس، في نص النتيجة.</p>`,
items: [
"نص الشرط بعد If بياخد مضارع بسيط حتى لو معناه مستقبل. كلمة will مكانها في النص التاني بس.",
"ده نص النتيجة في شرط ممكن يحصل، فبياخد will + فعل على أصله (اختصارها 'll).",
"المعنى «إلا لو معاك براءة اختراع»، وده دور unless. لو حطينا if هيبقى المعنى معكوس.",
"النفي في نص الشرط بيبقى بالمضارع البسيط don't. مانقولش won't بعد If.",
"السؤال عن النتيجة، والنتيجة بتاخد will. في السؤال will بتيجي قبل you.",
"نص النتيجة محتاج will وبعدها الفعل على أصله go. كلمة would للشرط الخيالي مش الحقيقي.",
"المعنى «لو وافقت دلوقتي»، فبنستخدم If. كلمة Unless معناها «إلا لو» وبتعكس المعنى.",
"حتى لو if جت في نص الجملة، اللي بعدها بياخد مضارع بسيط: if you ask.",
"نص الشرط بياخد مضارع بسيط: If I invest. مانحطش will بعد If.",
"المكسب مشروط بإن المبيعات تزيد، فبنستخدم if. كلمة unless كانت هتقول إننا هنكسب لو المبيعات وقفت.",
"كلمة Unless فيها النفي جاهز (إلا لو وافقت)، فبعدها agree من غير don't.",
"نص الشرط مضارع بسيط، و it بتاخد s في الفعل: rains."]},
"g-if2": {
rule: `<div class="formula">If + ماضي → <i>would + verb</i></div>
<p>بنستخدمه عشان <b>نتخيّل</b> حاجة مش حقيقية دلوقتي، أو صعب تحصل.</p>
<p><b>الجملة ليها نصين:</b></p>
<ul><li>نص الخيال (بعد if) بياخد ماضي بسيط: If I had a million dollars.</li><li>نص النتيجة بياخد would: I would buy a company.</li></ul>
<p>⚠️ الفعل شكله ماضي، بس المعنى عن <b>دلوقتي</b>. الماضي هنا علامة إننا بنتخيل.</p>
<p><b>كلمة were:</b></p>
<ul><li>بتيجي مع كل الضمائر في الشرط ده: If I were و If it were.</li><li>في الكلام العادي هتسمع was كمان، بس were هي الأصح.</li><li>للنصيحة بنقول: If I were you, I'd accept.</li></ul>
<p><b>الفرق عن الشرط الأول:</b></p>
<ul><li>If you give me 20%, I'll invest: عرض حقيقي ممكن يحصل.</li><li>If I had a million, I'd invest: خيال، مامعاهوش مليون.</li></ul>`,
items: [
"هو مش Shark، ده خيال، فبعد If بييجي ماضي. وفي الشرط ده بنستخدم were مع كل الضمائر، حتى I.",
"ده نص النتيجة في موقف خيالي، فبياخد would + فعل على أصله. كلمة will كانت هتخليه عرض حقيقي.",
"جملة If I were you نصيحة خيالية (أنا مش إنت)، ونتيجتها would. الاختصار 'd هنا معناه would، وبعده accept على أصله.",
"السؤال عن نتيجة موقف خيالي، فبنستخدم would قبل you والفعل على أصله do.",
"هي مش عارفة الأرقام، وإحنا بنتخيل العكس، فبعد If ماضي بسيط knew. كلمة would مابتجيش بعد If.",
"هو في الحقيقة بيصرف كتير، وبنتخيل العكس، فبنستخدم النفي بالماضي didn't spend.",
"إحنا مامعاناش وقت، ده خيال، فبعد If بنقول had. كلمة would مكانها في نص النتيجة.",
"دي نصيحة مع if I were you، والنتيجة بتاخد would، والنفي منها wouldn't.",
"السؤال عن نتيجة خيالية، فبنستخدم would you live. في السؤال would بتيجي قبل you.",
"إنجليزيته مش ممتازة، وده خيال، فبنستخدم were مع my English كمان.",
"بعد if في الشرط الخيالي بييجي ماضي بسيط: asked. كلمة would موجودة أصلًا في النص الأول She'd.",
"هو غالي في الحقيقة، وبنتخيل إنه أرخص، فبنقول were مع it."]},
"g-if3": {
rule: `<div class="formula">If + had + V3 → <i>would have + V3</i></div>
<p>بنستخدمه لحاجة <b>حصلت وخلصت وماينفعش تتغير</b>، وبنتخيل لو كانت حصلت بشكل تاني. مناسب للندم واللوم والتحليل.</p>
<p><b>الجملة ليها نصين:</b></p>
<ul><li>نص الشرط: had + التصريف التالت. If I had known.</li><li>نص النتيجة: would have + التصريف التالت. I would have helped you.</li></ul>
<p><b>الحقيقة دايمًا عكس الجملة:</b></p>
<ul><li>If I had studied, I would have passed: الحقيقة إني ماذاكرتش ومانجحتش.</li><li>If she hadn't missed the bus: الحقيقة إن الأتوبيس فاتها.</li></ul>
<p><b>الاختصارات:</b></p>
<ul><li>الـ 'd بعدها تصريف تالت معناها had: If I'd known.</li><li>الـ 'd بعدها have معناها would: I'd have helped.</li></ul>
<p>⚠️ مانحطش would في نص الشرط: If I had known، مش If I would have known.</p>`,
items: [
"الحكاية خلصت، و Harry لقى الحجر فعلًا، فبنتخيل العكس. نص الشرط في الماضي بياخد had + التصريف التالت، والنفي hadn't found.",
"ده نص النتيجة عن ماضي خلص، فبياخد would have + التصريف التالت، والنفي wouldn't have won. أما wouldn't win فعن دلوقتي.",
"هو ماكانش يعرف وقتها، والموضوع خلص، فنص الشرط بياخد had known. كلمة would مابتجيش بعد If.",
"Ron ماذاكرش ومانجحش، وبنتخيل العكس. الكلام بعد if عن الماضي، فبياخد had studied.",
"نتيجة خيالية في الماضي بتاخد would have + التصريف التالت died. أما would die فمعناها دلوقتي أو بعدين.",
"السؤال عن موقف فات، فبنستخدم would + you + have + التصريف التالت done.",
"القطر فاتهم فعلًا، وبنتخيل العكس، فالنتيجة wouldn't have missed. كلمة hadn't missed مكانها في نص الشرط.",
"Dumbledore ماقالش الحقيقة، والوقت فات، فنص الشرط بياخد had told.",
"هو ماكلموش عشان ماكانش معاه الرقم. النتيجة عن الماضي بتاخد would have + التصريف التالت called.",
"الاستثمار ماحصلش، والنتيجة خيالية في الماضي: would have grown. التصريف التالت من grow هو grown.",
"الاختصار you'd هنا معناه you had، يعني ده نص الشرط. فالنتيجة لازم تبقى would have said.",
"الأتوبيس فاتها فعلًا، وبنتخيل العكس في الماضي، فبعد if بنقول hadn't missed."]},
"g-should": {
rule: `<div class="formula"><i>should have</i> + V3 = كان المفروض<br><i>must have</i> + V3 = أكيد حصل<br><i>can't have</i> + V3 = مستحيل يكون حصل<br><i>might have</i> + V3 = يمكن حصل</div>
<p>الأربعة بيتكلموا عن <b>الماضي</b>، والفرق في موقفك من اللي حصل.</p>
<p><b>لوم أو ندم:</b></p>
<ul><li>should have told: كان المفروض يقول، بس ماقالش.</li><li>shouldn't have said: ماكانش المفروض تقول، بس قلت.</li></ul>
<p><b>استنتاج من دليل:</b></p>
<ul><li>must have opened: عندك دليل قوي إنه حصل.</li><li>can't have been: عندك دليل إنه مستحيل.</li><li>might have fallen: مش متأكد، ده احتمال.</li></ul>
<p><b>التركيب ثابت:</b></p>
<ul><li>الكلمة + have + التصريف التالت، و have مابتبقاش has أبدًا: She must have won.</li></ul>
<p>⚠️ في النطق بتسمعها should've وكأنها should of، بس الكتابة الصح should have.</p>`,
items: [
"Harry ماقالش، وده لوم على الماضي، فبنستخدم should have + التصريف التالت told. أما must have told فمعناها إنه أكيد قال.",
"الباب المفتوح دليل قوي، فبنستنتج إن حد أكيد فتحه: must have opened. وماينفعش نشيل have.",
"فيه دليل ينفي التهمة (كان معانا طول الليل)، فبنقول can't have been = مستحيل يكون هو.",
"إحنا مش متأكدين، النوم مجرد احتمال، فبنستخدم might have. وبعد have التصريف التالت fallen.",
"هو قال فعلًا وده كان غلط، فاللوم بيبقى shouldn't have + التصريف التالت said.",
"فرحته دليل، فبنستنتج إنه أكيد كسب: must have won. كلمة can't have بتعكس المعنى.",
"ده ندم على حاجة ماعملتهاش، فبنقول should have studied. أما must have studied فاستنتاج إنك أكيد ذاكرت.",
"الضلمة دليل إنها ماشافتناش، فبنقول can't have seen. الاستنتاج المنفي بـ can't مش mustn't.",
"هو ماراجعش الأرقام، وده لوم، فبنقول should have checked. ماينفعش should have check لأن بعد have تصريف تالت.",
"التورتة اختفت، وده دليل قوي على التوأم، فبنقول must have eaten.",
"هو بيقترح احتمال ومش متأكد، فبنستخدم might have + التصريف التالت left.",
"خسروا لأنهم ماتمرنوش كفاية، وده لوم على الماضي: should have practised."]},
"g-deduce": {
rule: `<div class="formula"><i>must be</i> = أكيد<br><i>might / may / could be</i> = يمكن<br><i>can't be</i> = مستحيل</div>
<p>بنستخدمهم لما نستنتج حاجة عن <b>دلوقتي</b> من دليل قدامنا.</p>
<p><b>اختار حسب قوة الدليل:</b></p>
<ul><li>دليل قوي بيأكد: He's been yawning all day. He must be tired.</li><li>مش متأكد: She isn't replying. She might be busy.</li><li>دليل بينفي: He just ate. He can't be hungry.</li></ul>
<p><b>بعدهم إيه؟</b></p>
<ul><li>الكلمة + be على أصلها: must be، مش must is ولا must being.</li><li>لو فعل شغال دلوقتي: must be texting.</li><li>من غير to: might be، مش might to be.</li></ul>
<p>⚠️ عكس must في الاستنتاج هو can't. كلمة mustn't معناها «ممنوع»، ودي حاجة تانية خالص.</p>`,
items: [
"التاوب طول اليوم دليل قوي على التعب، فبنقول must be. كلمة mustn't be معناها ممنوع يبقى تعبان.",
"لسه واكل وجبة كبيرة، والدليل بينفي الجوع، فبنقول can't be. ومانقولش mustn't في الاستنتاج.",
"عدم الرد ممكن يكون ليه أسباب كتير، يعني احتمال، فبنقول might be من غير to.",
"الفيراري دليل قوي على الغنى، فبنقول must be. بعد must بتيجي be على أصلها، مش are.",
"هي في لندن، فمستحيل تكون اللي قدامنا: can't be. كلمة must be كانت هتقول أكيد هي.",
"إحنا بنخمّن سبب من أسباب كتير، فبنقول could be waiting. وماينفعش نشيل be.",
"12 ساعة شغل دليل قوي على التعب، فبنقول must be.",
"مش عارفين مين اللي بيخبط، والدليفري احتمال، فبنقول might be.",
"خمس لغات دليل قوي، فبنستنتج بـ must be. كلمة mustn't هنا معناها ممنوع وناقصها be.",
"مشاهدتين بس دليل إنه مش منتشر، فبنقول can't be.",
"الابتسامة دليل، والفعل شغال دلوقتي، فبنقول must be + texting. من غير be التركيب ناقص.",
"جملة I'm not sure معناها إنه احتمال، فبنقول may be. وخد بالك إنها كلمتين، لأن maybe كلمة واحدة معناها «يمكن»."]},
"g-pass": {
rule: `<div class="formula">be + V3 → <i>was trained</i></div>
<p>بنستخدم المبني للمجهول لما <b>الحاجة اللي اتعمل فيها</b> أهم من <b>اللي عمل</b>، أو لما مانعرفش مين عمل.</p>
<p>اسأل: الفاعل اللي في أول الجملة هو اللي بيعمل، ولا بيتعمل فيه؟ لو بيتعمل فيه، يبقى مجهول.</p>
<p><b>كلمة be هي اللي بتشيل الزمن:</b></p>
<ul><li>مضارع: is used / are generated.</li><li>ماضي: was trained / were made.</li><li>مستقبل: will be released.</li><li>لحد دلوقتي: has been fixed.</li><li>دلوقتي حالًا: is being processed.</li><li>بعد can و must: can be corrected / must be kept.</li></ul>
<p>التصريف التالت مابيتغيرش في كل الأزمنة دي.</p>
<p>لو عايز تقول مين اللي عمل، استخدم by: The app was built by two students.</p>
<p>⚠️ أشهر غلطة إننا ننسى be: The model trained معناها إن الموديل هو اللي درّب.</p>`,
items: [
"الموديل مادرّبش نفسه، ده اتدرّب، فبنحتاج was + التصريف التالت trained. من غير was المعنى بيتقلب.",
"الباسورد بيتخزّن، مش هو اللي بيخزّن، فبنقول is + stored. is store ناقصها التصريف التالت.",
"الميزة هتتنزّل في المستقبل، فبنقول will be + التصريف التالت released.",
"الـ bug اتصلّح ونتيجته موجودة دلوقتي، فبنقول has been + fixed. من غير been هيبقى الـ bug هو اللي صلّح.",
"بايثون بتُستخدم، مش هي اللي بتستخدم، فبنقول is used. وكلمة by بعدها بتقول مين اللي بيستخدمها.",
"اللي عمل الحاجة في المبني للمجهول بييجي بعد by. كلمة from و with مابيقولوش مين اللي عمل.",
"بعد can بنحط be وبعدها التصريف التالت: can be corrected. الأخطاء بتتصلّح، مش بتصلّح.",
"المفتاح بيتحفظ سري، فبعد must بنحط be + التصريف التالت kept.",
"في نوفمبر 2022 وقت محدد خلص، والبرنامج اتنزّل، فبنقول was released.",
"الصور بتتعمل كل ثانية، وكلمة images جمع، فبنقول are + generated.",
"كلمة right now معناها إن المعالجة شغالة حالًا. المجهول المستمر بيتكوّن من is being + التصريف التالت.",
"الحساب اتمسح ونتيجته باينة دلوقتي، فبنقول has been deleted. has deleted معناها إن الحساب هو اللي مسح.",
"الفيديو اتشاف، ومابيشوفش، فبنقول was + watched."]},
"g-comp": {
rule: `<div class="formula">بين اتنين → <i>colder than</i><br>الأول على الكل → <i>the coldest</i><br>زي بعض → <i>as cold as</i></div>
<p><b>كلمة قصيرة (مقطع واحد، أو آخرها y):</b></p>
<ul><li>بنزوّد er للمقارنة و est للأعلى: fast ← faster ← the fastest.</li><li>لو آخرها y بتتقلب i: funny ← funnier ← the funniest.</li></ul>
<p><b>كلمة طويلة:</b></p>
<ul><li>مابنغيرش الكلمة، بنحط قبلها more أو the most: more dangerous و the most dangerous.</li></ul>
<p><b>كلمات شاذة لازم تتحفظ:</b></p>
<ul><li>good ← better ← the best</li><li>bad ← worse ← the worst</li></ul>
<p><b>علامات تساعدك:</b></p>
<ul><li>كلمة than معناها مقارنة بين اتنين.</li><li>كلمة the مع in the city أو of the year معناها الأول على الكل.</li><li>للتأكيد نحط much قبل المقارنة: much heavier.</li></ul>
<p>⚠️ مانجمعش علامتين: more better و more colder غلط. واحدة بس كفاية.</p>`,
items: [
"كلمة than معناها مقارنة بين اتنين، و cold قصيرة فبتاخد er. و more colder فيها علامتين مقارنة.",
"كلمة good شاذة: المقارنة منها better. ومانحطش more قبلها لأنها مقارنة جاهزة.",
"كلمة the و in the city معناهم الأول على الكل. وكلمة dangerous طويلة، فبنستخدم most من غير est.",
"كلمة bad شاذة: المقارنة منها worse. كلمة worst معناها الأوحش على الكل، و than محتاجة مقارنة.",
"كلمة of the year معناها الأول على كل الباتلات، والأعلى من good هو best.",
"كلمة than معناها مقارنة، و fast قصيرة فبتاخد er. أما fastest فللأول على الكل.",
"كلمة the و tonight معناهم الأول الليلة دي. كلمة funny آخرها y، فبتتقلب i وبنزوّد est.",
"كلمة predictable طويلة، فالمقارنة بـ more قبلها، ومن غير er في آخرها.",
"تركيب not as + صفة + as معناه «مش زي». كلمة than بتيجي مع er أو more بس.",
"كلمة in the league معناها الأول على الكل، والأعلى محتاج the. hungry آخرها y، فبتبقى hungriest.",
"كلمة than معناها مقارنة، و short قصيرة فبتاخد er بس من غير more.",
"كلمة much بتقوّي المقارنة، وبعدها heavier. الـ y في heavy بتتقلب i قبل er.",
"كلمة of all time معناها الأعظم على الكل، و great قصيرة فبتاخد est."]},
"g-rel": {
rule: `<div class="formula">ناس → <i>who</i><br>حاجات → <i>which</i><br>ناس أو حاجات → <i>that</i><br>مكان → <i>where</i><br>ملكية → <i>whose</i></div>
<p>كلمة «اللي» بتربط جملتين عن نفس الشخص أو الحاجة. في الإنجليزي بتتغير حسب <b>اللي قبلها</b>.</p>
<p><b>اختارها إزاي:</b></p>
<ul><li>قبلها إنسان: a man who talks.</li><li>قبلها حاجة: an app which works.</li><li>كلمة that تنفع مكان الاتنين: the book that you gave me.</li><li>قبلها مكان، وبعدها جملة فيها فاعل: the café where we met.</li><li>بعدها حاجة بتاعة الشخص: the girl whose brother is a rapper.</li></ul>
<p><b>اتنين بيتلخبطوا:</b></p>
<ul><li>whose = اللي بتاعه / بتاعته.</li><li>who's = who is أو who has.</li></ul>
<p>⚠️ مانكررش الضمير زي العربي: the book that you gave me، مش the book that you gave me it.</p>
<p>⚠️ كلمة what مابتجيش بعد اسم: everything that he said، مش everything what he said.</p>`,
items: [
"كلمة someone إنسان، والإنسان بياخد who. كلمة which للحاجات.",
"كلمة café مكان، وبعدها جملة كاملة we met، فبنستخدم where = اللي اتقابلنا فيه.",
"كلمة people ناس، فبنستخدم who. كلمة what مابتجيش بعد اسم.",
"كلمة app حاجة مش إنسان، فبنستخدم which. وممكن كمان that.",
"النصيحة بتاعته هو، فدي ملكية، ومحتاجة whose. كلمة who's اختصار who is ومعناها مختلف.",
"كلمة book حاجة، فبنستخدم that. كلمة what مابتجيش بعد الاسم رغم إن ترجمتها قريبة.",
"كلمة people ناس، فبنستخدم who. الضمير they مابيربطش جملتين.",
"كلمة house مكان، وبعدها جملة فيها فاعل Harry grew up، فبنقول where = اللي اتربى فيه.",
"كلمة partner إنسان، و who هنا هي فاعل is honest.",
"كلمة video حاجة، فبنستخدم which. كلمة where للمكان بس.",
"الأخ بتاعها هي، يعني ملكية، فبنستخدم whose. who's معناها who is.",
"بعد كلمات زي everything و something بنستخدم that. كلمة what بعدها غلطة شائعة."]},
"g-ger": {
rule: `<div class="formula">enjoy, finish, avoid, mind, keep, suggest → <i>ing</i><br>want, need, decide, hope, plan, promise, refuse → <i>to + verb</i><br>حرف جر → <i>ing</i></div>
<p>لما فعلين ييجوا ورا بعض، <b>الفعل الأول</b> هو اللي بيقرر شكل التاني.</p>
<p><b>بعده ing:</b></p>
<ul><li>غالبًا أفعال عن حاجة موجودة أو بتتعمل: enjoy watching و keep practising و finish reading.</li></ul>
<p><b>بعده to:</b></p>
<ul><li>غالبًا أفعال عن حاجة لسه جاية: want to improve و decide to quit و hope to see.</li></ul>
<p><b>بعد أي حرف جر:</b></p>
<ul><li>دايمًا ing: good at making و think about starting و without saying.</li></ul>
<p><b>حالات خاصة:</b></p>
<ul><li>like و love و hate ينفع معاهم الاتنين.</li><li>stop smoking = بطّل التدخين.</li><li>stop to smoke = وقف عشان يدخّن.</li></ul>
<p>⚠️ مانجمعش الاتنين: want to improve، مش want to improving.</p>`,
items: [
"الفعل enjoy بييجي بعده ing دايمًا، فبنقول enjoy watching.",
"الفعل want عن حاجة لسه جاية، فبعده to + الفعل على أصله. to improving فيها العلامتين مع بعض.",
"المعنى إنه بطّل العادة، فبعد stop بييجي ing. لو قلنا stopped to smoke هيبقى وقف عشان يدخّن.",
"كلمة at حرف جر، وبعد حرف الجر الفعل بياخد ing: good at making.",
"الفعل decide عن قرار جاي، فبعده to + فعل: decided to quit.",
"الفعل mind معناه «تمانع»، وبعده ing دايمًا: Do you mind waiting?",
"الفعل need بعده to + الفعل على أصله: need to talk.",
"الفعل keep معناه «كمّل»، وبعده ing دايمًا: keep practising.",
"كلمة about حرف جر، فبعدها ing: thinking about starting.",
"الفعل refuse بعده to + فعل: refused to answer.",
"الفعل avoid بعده ing دايمًا: avoid making.",
"الأمل عن حاجة جاية، فالفعل hope بعده to + فعل: hope to see.",
"كلمة without حرف جر، فبعدها ing. بالعربي بنقول «من غير ما تقول»، وبالإنجليزي without saying.",
"الفعل plan عن خطة جاية، فبعده to + فعل: plan to launch."]},
"g-rep": {
rule: `<div class="formula">"I <i>am</i> out." → He said he <i>was</i> out.</div>
<p>لما تنقل كلام حد بعد ما قاله، بيتغير 3 حاجات.</p>
<p><b>1- الزمن بيرجع خطوة لورا:</b></p>
<ul><li>is ← was</li><li>will ← would</li><li>can ← could</li><li>have done أو did ← had done</li></ul>
<p><b>2- الضمير بيتغير حسب مين بيتكلم:</b></p>
<ul><li>"I will invest." ← He said he would invest.</li></ul>
<p><b>3- الوقت بيتغير:</b></p>
<ul><li>tomorrow ← the next day</li></ul>
<p><b>said ولا told؟</b></p>
<ul><li>told لازم بعدها شخص: He told me.</li><li>said من غير شخص: He said that.</li></ul>
<p><b>نقل السؤال:</b></p>
<ul><li>سؤال إجابته آه أو لأ بيتنقل بـ if: She asked if we had a patent.</li><li>سؤال بكلمة زي where بيفضل بيها، بس الترتيب بيرجع لترتيب الجملة: She asked where I lived.</li></ul>
<p><b>نقل الأمر:</b></p>
<ul><li>told + شخص + to: He told me to call him.</li></ul>`,
items: [
"وإحنا بننقل الكلام، is بترجع خطوة وتبقى was. كلمة valuation مفرد، فمابناخدش were.",
"في الكلام المنقول will بتبقى would، والفعل بعدها بيفضل على أصله.",
"بعدها شخص (me)، فبنستخدم told. كلمة said مابياخدش بعدها شخص على طول.",
"مفيش شخص بعد الفعل، فبنستخدم said. كلمة told لازم بعدها حد: told me.",
"السؤال إجابته آه أو لأ، فبننقله بـ if = «لو» أو «إذا كان».",
"في الكلام المنقول can بتبقى could، وبعدها الفعل على أصله من غير to.",
"كلمة have sold بترجع خطوة وتبقى had sold.",
"في السؤال المنقول الترتيب زي الجملة العادية: الفاعل وبعده الفعل، فمفيش did. و live بقت lived.",
"كلمة am not بترجع خطوة وتبقى wasn't مع she.",
"كلمة what ربطت الجملتين، وبعدها ترتيب عادي: I wanted. مانستخدمش did لأن ده مش سؤال مباشر.",
"كلمة made ماضي، ولما نرجعها خطوة بتبقى had made.",
"نقل الأمر بيبقى told + شخص + to + فعل: told me to call."]},
"g-art": {
rule: `<div class="formula">واحد أي واحد → <i>a / an</i><br>حاجة معروفة → <i>the</i><br>كلام عام → <i>—</i> (ولا حاجة)</div>
<p><b>a أو an:</b></p>
<ul><li>لحاجة مفردة تتعدّ، وأول مرة نذكرها: I found a bug.</li><li>للوظايف: She's a developer.</li><li>الاختيار بينهم حسب <b>النطق</b> مش الكتابة: an hour لأن الـ h ساكتة، و a useful tool لأنها بتبدأ بصوت «يو».</li></ul>
<p><b>the:</b></p>
<ul><li>حاجة اتكلمنا عنها قبل كده: The bug was in the login page.</li><li>حاجة السامع عارف أنهي واحدة: the window.</li><li>حاجة مفيش منها غير واحدة: the sun و the internet.</li><li>مع الأعلى: the best.</li></ul>
<p><b>من غير أداة:</b></p>
<ul><li>كلام عام بالجمع: Programmers love coffee.</li><li>حاجة ماتتعدّش وبنتكلم عنها بشكل عام: AI و information و music.</li></ul>
<p>⚠️ العربي بيحط «الـ» في الكلام العام (المبرمجين بيحبوا القهوة)، والإنجليزي مابيحطش the هنا.</p>`,
items: [
"أول مرة نذكر الـ bug، وهو واحد أي واحد، فبنقول a. كلمة bug بتبدأ بصوت ساكن فمابناخدش an.",
"اتكلمنا عنه في الجملة اللي قبلها، فبقى معروف: the bug.",
"أبلكيشن واحد مش محدد، وكلمة app بتبدأ بصوت متحرك، فبنقول an.",
"الكلام عن الـ AI بشكل عام، والعام اللي مابيتعدّش بييجي من غير أداة.",
"كلمة hour الـ h فيها ساكتة، فأول صوت متحرك، عشان كده بنقول an hour.",
"مفيش غير إنترنت واحد والكل عارفه، فبنقول the internet.",
"الوظيفة المفردة بتاخد a أو an. كلمة software بتبدأ بصوت ساكن، فبنقول a.",
"بنتكلم عن المبرمجين كلهم بشكل عام وبالجمع، فمفيش أداة. The programmers معناها مبرمجين معيّنين.",
"السامع عارف أنهي شباك (اللي في الأوضة)، فبنقول the.",
"كلمة useful بتبدأ بحرف u بس نطقها «يو»، وده صوت ساكن، فبنقول a.",
"الشمس واحدة بس، والحاجة الوحيدة بتاخد the.",
"كلمة information مابتتعدّش في الإنجليزي، فمابتاخدش an. والكلام عنها عام، فمفيش أداة.",
"كلمة best معناها الأعلى على الكل، والأعلى دايمًا قبله the."]},
"g-prep": {
rule: `<div class="formula">نقطة → <i>at</i><br>يوم أو سطح → <i>on</i><br>حاجة كبيرة أو جوه → <i>in</i></div>
<p>الصورة اللي تحفظها: at نقطة على الخريطة، و on سطح، و in صندوق إنت جواه.</p>
<p><b>في الوقت:</b></p>
<ul><li>at للساعة: at 5 o'clock. وكمان at night.</li><li>on لليوم والتاريخ: on Monday و on July 14th.</li><li>in للفترة الأطول: in May و in 2019 و in the summer و in the morning.</li><li>in + مدة معناها «كمان قد إيه»: in ten minutes.</li></ul>
<p><b>في المكان:</b></p>
<ul><li>at لمكان كنقطة أو نشاط: at home و at work.</li><li>on لسطح: on the table. وكمان المنصات: on TikTok و on YouTube.</li><li>in لجوه حاجة أو مدينة أو دولة: in the room و in Cairo.</li></ul>
<p>⚠️ أجزاء اليوم بتاخد in، ما عدا الليل: in the morning، بس at night.</p>`,
items: [
"الساعة نقطة محددة في اليوم، والنقطة بتاخد at.",
"أيام الأسبوع بتاخد on دايمًا.",
"السنة فترة طويلة، فبتاخد in. كلمة since معناها «من ساعة» ومحتاجة زمن مختلف.",
"أجزاء اليوم زي the morning و the evening بتاخد in.",
"كلمة night حالة خاصة وبتاخد at، على عكس in the morning.",
"المدن والدول بتاخد in، لأنك جواها.",
"المنصات والمواقع بتاخد on: on TikTok و on YouTube.",
"تعبير at work معناه «في الشغل»، والمكان هنا نقطة أو نشاط مش مبنى جواه.",
"تاريخ باليوم، والأيام بتاخد on.",
"المفاتيح فوق سطح الترابيزة، والسطح بياخد on.",
"تعبير at home ثابت، ومعناه «في البيت».",
"كلمة in قبل مدة معناها «كمان»: بعد 10 دقايق من دلوقتي. و at محتاجة ساعة محددة.",
"السنة فترة طويلة، فبتاخد in، زيها زي in the summer."]},
"g-q": {
rule: `<div class="formula">كلمة سؤال + <i>مساعد</i> + فاعل + فعل</div>
<p>في العربي النغمة كفاية عشان نسأل. في الإنجليزي لازم <b>كلمة مساعدة تيجي قبل الفاعل</b>.</p>
<p><b>لو الجملة فيها مساعد أصلًا، قدّمه:</b></p>
<ul><li>You are tired ← Are you tired?</li><li>You can help ← Can you help?</li><li>You have finished ← Have you finished?</li></ul>
<p><b>لو مفيش مساعد، هات واحد:</b></p>
<ul><li>do مع I و you و we و they: Where do you work?</li><li>does مع he و she و it: How much does it cost?</li><li>did في الماضي مع الكل: What did she say?</li></ul>
<p><b>الفعل بعدهم بيرجع لأصله:</b></p>
<ul><li>does it cost، مش does it costs.</li><li>did she say، مش did she said.</li></ul>
<p><b>استثناء مهم:</b> لو who أو what هي الفاعل نفسها، مانستخدمش do: Who wrote this song?</p>`,
items: [
"مفيش مساعد في الجملة، فبنجيب do مع you، وبتيجي قبل الفاعل: do you work.",
"السؤال عن الماضي، فالمساعد did، والفعل بعدها بيرجع لأصله say.",
"الفعل like محتاج مساعد، ومع he بنستخدم Does. كلمة Is مابتجيش مع فعل على أصله.",
"كلمة have المساعد موجودة في الجملة، فبنقدمها على you: have you been.",
"كلمة tired صفة، ومعاها بنستخدم are مش do. وفي السؤال are بتيجي قبل you.",
"السؤال عن الماضي بـ Did، وبعدها watch على أصلها لأن did شالت الماضي.",
"كلمة the show مفرد زي it، فالمساعد does، والفعل start من غير s.",
"كلمة Who هي الفاعل (مين اللي كتب)، فمانحتاجش did، وبنستخدم الماضي wrote على طول.",
"مع it بنستخدم does، والـ s راحت للمساعد، فالفعل cost من غير s.",
"كلمة can مساعد أصلًا، فبنقدمها على you من غير ما نجيب do.",
"السؤال عن مكان في الماضي بفعل be، ومع you بنقول were. مفيش فعل تاني عشان نستخدم did.",
"السؤال عن رأيك بالفعل think، ومع you المساعد do."]},
"g-used": {
rule: `<div class="formula"><i>used to</i> + verb = كنت زمان<br><i>be used to</i> + ing = متعوّد<br><i>get used to</i> + ing = بتعوّد</div>
<p><b>used to + فعل:</b></p>
<ul><li>عادة أو حالة في الماضي انتهت: I used to be shy.</li><li>النفي والسؤال بـ did، وساعتها بنشيل الـ d: didn't use to و Did you use to?</li></ul>
<p><b>be used to + ing أو اسم:</b></p>
<ul><li>الحاجة بقت عادية بالنسبة لك: I'm used to working at night.</li><li>كلمة be بتتغير حسب الزمن: am و is و was.</li></ul>
<p><b>get used to + ing أو اسم:</b></p>
<ul><li>لسه بتتعوّد، يعني العملية نفسها: You'll get used to it.</li></ul>
<p>💡 طريقة سريعة: لو قبلها am / is / are أو get، يبقى المعنى «تعوّد» وبعدها ing. لو مفيش، يبقى المعنى «زمان» وبعدها فعل على أصله.</p>`,
items: [
"كان خجول زمان ودلوقتي لأ، فبنستخدم used to + be. was used to معناها كان متعوّد.",
"قبلها I'm، يبقى المعنى «متعوّد»، وبعدها ing: used to working.",
"تعبير get used to معناه «تتعوّد»، وبعده ing دايمًا: speaking.",
"النفي بـ didn't، و did شالت الماضي، فبنكتب use to من غير d.",
"السؤال بـ Did، فبنكتب use to من غير d. Were you used to معناها كنت متعوّد.",
"المعنى «تتعوّد» كعملية جديدة، فبنقول get used to. used to لوحدها معناها «كان زمان».",
"بعدها اسم criticism، والمعنى «متعوّدة عليه»، فلازم is used to.",
"كنا ساكنين زمان ودلوقتي لأ، فبنستخدم used to + فعل live.",
"قبلها I'm not، يبقى المعنى «مش متعوّد»، وبعدها ing: waking.",
"كان صاحبي زمان ودلوقتي لأ، فبنقول used to be.",
"بعد شهر حصل التعوّد، فبنستخدم الماضي من get: got used to.",
"عادة كانت زمان وانتهت، فبنقول used to + write."]},
"g-phr": {
rule: `<div class="formula">فعل + حرف صغير = معنى جديد<br>give = يدي ← give <i>up</i> = يستسلم</div>
<p>الـ phrasal verb معناه غالبًا مختلف عن معنى الفعل لوحده، عشان كده بنحفظه كوحدة واحدة.</p>
<p><b>من قصص Hogwarts:</b></p>
<ul><li>find out = يكتشف</li><li>turn out = يطلع في الآخر</li><li>give up = يستسلم</li><li>put off = يأجّل</li><li>get over = يتخطى</li><li>set off = ينطلق في رحلة</li><li>tell off = يزعق لحد</li><li>look after = ياخد باله من</li></ul>
<p><b>أفعال من 3 كلمات، وماينفعش تنقّص منها كلمة:</b></p>
<ul><li>come up with = يطلع بفكرة</li><li>run out of = الحاجة تخلص منه</li><li>look up to = يعتبره قدوة</li><li>look forward to = مستني بحماس</li><li>stand up for = يدافع عن</li><li>stand up to = يقف قصاد</li></ul>
<p>⚠️ الزمن بيتغير في الفعل بس، والحرف ثابت: give up ← gave up، و find out ← found out.</p>
<p>⚠️ بعد look forward to بييجي اسم أو ing: looking forward to seeing you.</p>`,
items: [
"كلمة give up معناها يستسلم، والماضي منها gave up. أما give out فمعناها يوزّع، و give in to يعني يرضخ لحاجة.",
"كلمة find out معناها يكتشف معلومة، وماضي find هو found. كلمة founded معناها أسّس.",
"كلمة turn out معناها «يطلع في الآخر إن». أما turn up فيظهر أو يعلّي الصوت، و turn off يطفي.",
"كلمة come up with معناها يطلع بفكرة، والتلات كلمات لازم ييجوا بنفس الترتيب.",
"كلمة run out of معناها الحاجة تخلص من عندك. لو بعدها الحاجة نفسها، لازم of.",
"كلمة look up to معناها يعتبره قدوة. أما look after فياخد باله من، و look for يدوّر على.",
"كلمة put off معناها يأجّل، وبعد Stop بنحط ing. أما putting on فمعناها بيلبس.",
"كلمة look forward to معناها مستني بحماس، وماينفعش نشيل to.",
"كلمة stand up for معناها يدافع عن حد. لو قلنا to هيبقى وقف قصاده.",
"كلمة stand up to معناها يقف قصاد حد. الفرق كله في الحرف: to = قصاده، و for = في صفه.",
"كلمة get over معناها يتخطى حزن أو مرض. أما get on فيركب أو يتفاهم مع حد.",
"كلمة look after معناها ياخد باله من. أما look for فيدوّر على، و look up يدوّر على معلومة.",
"كلمة set off معناها ينطلق في رحلة. أما set up فيأسّس أو يجهّز.",
"كلمة tell off معناها يزعق لحد عشان غلط. أما tell on فمعناها يفتن عليه."]},
"g-quant": {
rule: `<div class="formula">يتعدّ → <i>many / a few</i><br>مايتعدّش → <i>much / a little</i><br>الاتنين → <i>a lot of / some</i></div>
<p>اسأل: أقدر أقول واحد، اتنين، تلاتة من الحاجة دي؟</p>
<p><b>يتعدّ (customers, orders, questions):</b></p>
<ul><li>كتير: many customers.</li><li>كام واحد: a few orders.</li><li>السؤال: How many?</li></ul>
<p><b>مايتعدّش (money, time, advice):</b></p>
<ul><li>كتير: much money.</li><li>شوية: a little advice.</li><li>السؤال: How much؟ وده كمان سؤال السعر.</li></ul>
<p><b>ينفع مع الاتنين:</b></p>
<ul><li>a lot of و some.</li></ul>
<p>⚠️ كلمات بتتعدّ في العربي ومابتتعدّش في الإنجليزي: information و advice و experience و feedback. مابتاخدش a ولا s في الآخر.</p>
<p>⚠️ money نفسها مابتتعدّش، لكن dollars بتتعدّ: much money بس many dollars.</p>
<p>💡 في الجمل المثبتة a lot of طبيعية أكتر من much: She has a lot of experience.</p>`,
items: [
"كلمة customers بتتعدّ، فالسؤال بـ How many. كلمة much للي مابيتعدّش.",
"كلمة money مابتتعدّش في الإنجليزي، فبناخد much. كلمة many محتاجة جمع.",
"كلمة advice مابتتعدّش، فبنقول a little. مانقولش an advice ولا a few.",
"كلمة orders جمع وبتتعدّ، فبنقول a few = كام واحد.",
"كلمة time هنا معناها وقت، ومابتتعدّش، فالسؤال بـ How much.",
"كلمة investors بتتعدّ، والجملة منفية، فبنقول many.",
"كلمة experience بمعنى خبرة مابتتعدّش، والجملة مثبتة، فبنقول a lot of.",
"السؤال عن السعر دايمًا How much.",
"كلمة questions جمع وبتتعدّ، فبنقول a few. أما a little فللي مابيتعدّش.",
"كلمة cooks (طباخين) بتتعدّ، فبنقول too many. ده مثل معناه إن كترة الناس بتبوّظ الشغل.",
"كلمة feedback مابتتعدّش، فمابتاخدش many ولا a few ولا s. كلمة a lot of تنفع معاها.",
"كلمة information مابتتعدّش، فمانقولش an ولا many. كلمة some تنفع مع اللي مايتعدّش."]},
"g-link": {
rule: `<div class="formula"><i>although / even though</i> + جملة<br><i>despite / in spite of</i> + اسم أو ing<br>جملة. <i>However,</i> جملة</div>
<p>التلاتة بيربطوا فكرتين عكس بعض، والفرق في <b>اللي بييجي بعدهم</b>.</p>
<p><b>although و even though (رغم إن):</b></p>
<ul><li>بعدهم فاعل وفعل: Although he's successful, he isn't happy.</li><li>كلمة even though أقوى في التأكيد.</li></ul>
<p><b>despite و in spite of (رغم):</b></p>
<ul><li>بعدهم اسم: despite the problems.</li><li>أو فعل فيه ing: despite being famous.</li><li>كلمة of بتيجي مع in spite بس، ومانقولش despite of.</li></ul>
<p><b>However (ومع ذلك):</b></p>
<ul><li>بتبدأ جملة جديدة بعد نقطة، وبعدها فاصلة: The idea is great. However, the price is too high.</li></ul>
<p>❌ <span class="en">Despite he was rich, he was sad.</span></p>
<p>✅ <span class="en">Although he was rich, he was sad.</span></p>
<p>⚠️ مانقولش although و but في نفس الجملة. واحدة منهم كفاية.</p>`,
items: [
"بعدها جملة كاملة he's successful، فبنستخدم Although. كلمة Despite بعدها اسم أو ing.",
"بعدها being، يعني ing من غير فاعل، فبنستخدم Despite.",
"فيه نقطة قبلها وفاصلة بعدها، يعني بتربط جملتين منفصلتين، وده مكان However.",
"بعدها فاعل وفعل I was tired، فبنستخدم Even though. كلمة Despite مابياخدش بعدها جملة.",
"بعدها اسم بس all the problems، فبنستخدم despite.",
"بعدها جملة كاملة he was angry، فبنستخدم although. كلمة however محتاجة نقطة قبلها.",
"التعبير الكامل in spite of، والـ of جزء ثابت منه.",
"جملة جديدة بعد نقطة، وبعد الكلمة فاصلة، يبقى However.",
"بعدها اسم the high valuation من غير فعل، فبنستخدم Despite.",
"كلمة Although عملت التناقض خلاص، فمانحطش but. العربي بيقول «رغم… إلا إن»، والإنجليزي بيكتفي بواحدة.",
"بعدها جملة he says، فبنستخدم even though. و in spite ناقصها of وبعدها اسم.",
"بعدها not having، يعني ing، فبنستخدم Despite. والنفي بيتحط قبل الـ ing."]},
"g-wish": {
rule: `<div class="formula">عن دلوقتي → I wish I <i>had / were / could</i><br>عن الماضي → I wish I <i>had done</i><br>متضايق من حاجة → I wish it <i>would stop</i></div>
<p>كلمة wish معناها «يا ريت»، والحقيقة عكس اللي بتقوله. عشان نبيّن إنه مش حقيقي، <b>الزمن بيرجع خطوة لورا</b>.</p>
<p><b>أمنية عن دلوقتي، بناخد ماضي بسيط:</b></p>
<ul><li>I don't know ← I wish I knew.</li><li>I can't ← I wish I could.</li><li>مع be بنستخدم were مع الكل: I wish I were taller.</li></ul>
<p><b>ندم على الماضي، بناخد had + التصريف التالت:</b></p>
<ul><li>I didn't study ← I wish I had studied.</li></ul>
<p><b>عايز حد أو حاجة تتغير، بناخد would:</b></p>
<ul><li>I wish you would stop talking.</li><li>مانستخدمهاش مع نفسنا: مانقولش I wish I would.</li></ul>
<p>كلمة If only نفس القاعدة بالظبط، بس الإحساس أقوى: If only I had more time!</p>`,
items: [
"هو مايقدرش دلوقتي، فـ can بترجع خطوة وتبقى could.",
"أهله مش عايشين، والأمنية عكس الحقيقة، فبنستخدم were بدل are.",
"كلمة last year معناها ندم على الماضي، فبنستخدم had + التصريف التالت studied.",
"هو مامعاهوش وقت دلوقتي، فبنستخدم الماضي had. و If only زي I wish بالظبط.",
"هو متضايق وعايز حد تاني يغيّر تصرفه، فبنستخدم would + فعل.",
"هو فقير دلوقتي، والأمنية العكس، فبنستخدم weren't. were بتيجي مع كل الضمائر هنا.",
"هو قال الكلام فعلًا وندمان، فبنستخدم hadn't + التصريف التالت said.",
"هو مايعرفش الرقم دلوقتي، فـ know بترجع خطوة وتبقى knew.",
"هي مش ساكنة قريب دلوقتي، فـ live بترجع خطوة وتبقى lived.",
"كلمة in his first year عن ماضي خلص، فبنستخدم had been.",
"المطر حاجة برّه إيده وعايزها تتغير، فبنستخدم would stop.",
"إنت مش حد تاني في الحقيقة، فبنستخدم were مع you."]},
"g-too": {
rule: `<div class="formula"><i>too</i> + صفة = زيادة عن اللزوم<br>صفة + <i>enough</i> = كفاية<br><i>so</i> + صفة = جدًا<br><i>such a</i> + صفة + اسم = جدًا</div>
<p><b>كلمة too:</b></p>
<ul><li>معناها زيادة لدرجة فيها مشكلة: too fast for me = سريع لدرجة إني مش ملاحق.</li><li>مش زي very، لأن very مجرد «جدًا» من غير مشكلة.</li></ul>
<p><b>كلمة enough مكانها بيتغير:</b></p>
<ul><li>بعد الصفة: good enough.</li><li>قبل الاسم: enough time.</li></ul>
<p><b>so ولا such؟ بص على اللي بعدها:</b></p>
<ul><li>صفة لوحدها بتاخد so: so weak.</li><li>صفة وبعدها اسم بتاخد such: such a weak verse.</li><li>لو الاسم مفرد بيتعدّ، لازم a أو an بعد such: such an amazing night.</li></ul>
<p><b>عشان تقول «لدرجة إن»:</b></p>
<ul><li>so + صفة + that: so loud that I couldn't hear.</li></ul>
<p>❌ <span class="en">You're enough good.</span></p>
<p>✅ <span class="en">You're good enough.</span></p>`,
items: [
"المعنى بطيء زيادة عن اللزوم، فبنستخدم too قبل الصفة. كلمة such محتاجة اسم بعدها.",
"كلمة enough بتيجي بعد الصفة: good enough. باقي الاختيارات بتيجي قبل الصفة.",
"بعدها a + صفة + اسم (a weak verse)، وده تركيب such. كلمة so بعدها صفة بس.",
"بعدها صفة لوحدها predictable من غير اسم، فبنستخدم so.",
"كلمة time اسم، و enough بتيجي قبل الاسم: enough time.",
"الوقت متأخر لدرجة إن الاعتذار مابقاش ينفع، فبنستخدم too. التركيب too + صفة + to + فعل.",
"بعدها a + صفة + اسم (a talented writer)، فبنستخدم such.",
"كلمة loud صفة وبعدها that = «لدرجة إن»، والتركيب so + صفة + that.",
"كلمة enough بتيجي بعد الصفة: old enough، والمعنى لسه ماكبرتش كفاية.",
"كلمة for me بتوضح إن السرعة زيادة عليه هو، وده معنى too.",
"بعدها an + صفة + اسم (an amazing night)، فبنستخدم such.",
"كلمة enough بتيجي بعد الصفة: loud enough. لو قلنا too كانت هتيجي قبلها وبمعنى تاني."]},

// ---------- lessons ----------
"ai-01": {
g: ["كلمة prompt هي الطلب اللي بتكتبه للـ AI. الجملة بتقول «لو طلبك واضح، الإجابة أحسن».",
"كلمة trained معناها اتدرّب. قبلها was لأن الموديل مادرّبش نفسه، الناس هي اللي درّبته.",
"كلمة hallucinate معناها يألّف معلومات، و invent fake facts بتأكد المعنى. بعد can الفعل بييجي على أصله من غير s.",
"كلمة accurate معناها دقيق. جملة Check another source بتقول إن المعلومة مش مضمونة.",
"كلمة replace معناها ياخد مكان. بعد will الفعل بييجي على أصله."],
o: ["الترتيب: الفاعل The model، وبعده was trained (اتدرّب)، وبعدهم on + اللي اتدرّب عليه.",
"الترتيب: AI + is + الوصف. الصفة powerful بتيجي قبل الاسم tool، عكس العربي."],
t: ["الموديل «اتدرّب»، فاستخدمنا was trained. وبنقول trained on، يعني اتدرّب على.",
"كلمة AI بتتعامل كمفرد، فالفعلين خدوا s: hallucinates و invents. وكلمة that ربطت facts بوصفها aren't true.",
"كلمة who هنا معناها «اللي» للناس. و don't في الآخر اختصار لـ don't use it، عشان مانكررش الفعل."]},
"ai-02": {
g: ["كلمة sign up معناها تعمل حساب جديد. أما log in فبتدخل بحساب موجود أصلًا.",
"كلمة make sure معناها اتأكد. الجملة أمر، فبدأت بالفعل على طول من غير فاعل.",
"الأوامر في الـ terminal بنقول معاها run a command، يعني شغّل الأمر.",
"كلمة deploy معناها تنزّل النسخة للناس، وكلمة to production بتأكد ده.",
"كلمة set up معناها تجهّز حاجة لأول مرة. وبعد It takes + وقت بييجي to + فعل."],
o: ["جملة أمر، فبتبدأ بالفعل Make sure، وبعدها الجملة اللي بتتأكد منها. و latest بتيجي قبل version.",
"كلمة Before حرف جر هنا، فبعدها running بـ ing. وبعدها الأمر الأساسي install."],
t: ["بعد كلمة before استخدمنا المضارع you continue رغم إن المعنى جاي قدام.",
"لما الفاعل واحد في الجزئين، بنقول Before + ing. وبنقول add something to، يعني ضيف حاجة لحاجة.",
"نص الشرط مضارع If you get، والنص التاني أمر على طول read. وبنقول search for، يعني دوّر على."]},
"ai-03": {
g: ["كلمة built هي ماضي build. الموقع اتعمل وخلص، فبنستخدم الماضي.",
"كلمة feature معناها خاصية في برنامج. الجملة بتوصف حاجة بتخلي الناس تدفع بالموبايل.",
"كلمة bug معناها غلطة في الكود، و fix a bug هو التعبير المعتاد.",
"كلمة improved معناها حسّنّا. و by 40% بتقول التحسين كان قد إيه.",
"كلمة challenge معناها تحدي. الجملة بتقول أصعب حاجة كانت إيه."],
o: ["كلمة that بتربط an app بوصفه. الفعل help بعده شخص، وبعده الفعل على أصله: helps users learn.",
"الموقع اتعمل، فبنقول was built. وبعدها with + الأداة المستخدمة."],
t: ["كلمة that = اللي، وبعدها helps بالـ s لأن app مفرد. و help + حد + فعل من غير to.",
"كلمة so معناها «فـ» وبتقول النتيجة. وفي how the data loads الترتيب عادي لأنه مش سؤال.",
"كلمة was built لأن التطبيق اتعمل في الماضي. و handles مضارع لأنه بيحصل كل يوم. و thousand بعد رقم من غير s."]},
"ai-04": {
g: ["تعبير In my opinion معناه في رأيي، وبعده فاصلة وبعدين الرأي.",
"كلمة depend دايمًا معاها on، والفاعل It خلّى الفعل ياخد s: depends on.",
"كلمة predict معناها يتوقع، و next year بتأكد إن الكلام عن المستقبل. بعد can الفعل على أصله.",
"كلمة threat معناها تهديد. الجملة بتقارنها بعكسها opportunity، يعني فرصة.",
"هو اشترى التذاكر خلاص، يعني خطة متقررة، فبنستخدم I'm going to."],
o: ["نبدأ بـ In my opinion، وبعدها الفاعل AI وبعده will + فعل. و new قبل jobs.",
"كلمة It depends on وبعدها how. والترتيب بعد how عادي we use it لأنه مش سؤال."],
t: ["كلمة will للتوقع العام. و more jobs than معناها وظايف أكتر من اللي.",
"القرار اتاخد خلاص، فاستخدمنا I've decided وبعدها I'm going to للخطة.",
"كلمة might معناها ممكن، وبعدها الفعل على أصله. و depends معاها on، وبعدها us مش we."]},
"br-01": {
g: ["كلمة rhyme معناها على نفس القافية: night و light. الفاعل مفرد فالفعل خد s، وبعدها with.",
"كلمة crowd معناها الجمهور، وهو اللي went crazy، يعني اتجنن من الحماس.",
"كلمة punchline هي آخر سطر جامد بيضرب الخصم، وعشان كده دمّرته.",
"كلمة beat هي مزيكا الراب، و Turn the music up بتوضح إن الكلام عن المزيكا."],
o: ["الترتيب: I am + الوصف. الصفة silent قبل letter، وبعدها in know، يعني الحرف الساكت في الكلمة دي.",
"كلمة but بتربط جملتين عكس بعض. و always بتيجي بعد I'm وقبل around."],
t: ["بنقول about sound, not spelling عشان نوضح الفرق. و listen دايمًا معاها to.",
"حدثين ورا بعض في الماضي: went و exploded. و go silent معناها يسكت.",
"الأحداث المتتالية بتاخد ماضي بسيط: smiled و said. و with هنا معناها «فيها»."]},
"br-02": {
g: ["كلمة lit معناها جامد جدًا، و Play it again بتأكد إنه عجبه.",
"كلمة salty معناها متضايق وغيران، والسبب موجود بعد because.",
"تعبير No cap معناه من غير كدب، وبيتقال قبل كلام عايز حد يصدّقه.",
"كلمة low-key معناها شوية ومن غير ما أعلنها، وبتيجي قبل الفعل want.",
"كلمة flexing معناها بيتباهى. وبعد He's always بييجي الفعل بـ ing."],
o: ["كلمة gonna هي going to في الكلام، عشان كده قبلها I'm وبعدها الفعل على أصله.",
"تعبير No cap في الأول، وبعده جملة عادية: this beat + is + lit.",
"الجملة الأساسية الأول، وبعدها because + السبب. و lost هي ماضي lose."],
t: ["اللي بيحصل دلوقتي استخدمنا فيه He's flexing. والخسارة خلصت، فبنقول lost في الماضي.",
"كلمة stronger مقارنة، فلازم بعدها than. و 's في Ziko's معناها بتاع.",
"حقيقة عامة بـ if، فالنصين مضارع: get angry و he wins. و get angry معناها يتعصب."]},
"br-03": {
g: ["كلمة every day بتقول إن المستوى بيزيد، يعني مقارنة، والمقارنة من good هي better.",
"كلمة the قبلها و I've ever seen بعدها معناهم الأوحش على الكل، وكلمة Terrible بتأكد: worst.",
"تركيب التشبيه as + صفة + as، يعني زي. فبعد fresh لازم as.",
"بعد فعل، والتشبيه باسم، بنستخدم like: زي سواق مجنون. أما as فمحتاجة صفة بين اتنين.",
"كلمة than معناها مقارنة، و hard قصيرة فبتاخد er."],
o: ["كلمة better than معناها أحسن من، وبعدها جملة I was. و yesterday في الآخر.",
"كلمة yet معناها «لسه»، وبتيجي في آخر جزء النفي، وبعدها but.",
"التشبيه as + صفة + as: as fake as، وبعدها اللي بتشبّه بيه."],
t: ["كلمة slow قصيرة، فالمقارنة slower than. والساعة قبلها at.",
"ثلاث صفات بعد is، وبنحط and قبل آخر واحدة بس. و a little bit معناها شوية.",
"كلمة better من غير more لأنها مقارنة جاهزة. و that's why معناها «عشان كده»."]},
"br-04": {
g: ["كلمة Whatcha هي What are you بالنطق السريع، وبعدها doing.",
"كلمة dunno هي don't know بالنطق السريع. و maybe بتأكد إنه مش عارف.",
"كلمة Lemme هي Let me بالنطق السريع، وبعدها الفعل على أصله.",
"كلمة kinda هي kind of بالنطق السريع، ومعناها شوية، وبتيجي قبل الصفة."],
o: ["بعد Let me الفعل بييجي على أصله think من غير to، وبعده about it.",
"ده مش سؤال مباشر، فبعد where الترتيب عادي: he is، مش is he."],
t: ["كلمة What if معناها «افرض إن»، وبعدها مضارع I forget رغم إن المعنى لسه جاي.",
"بعد Let me الفعل على أصله، و tell بعدها شخص على طول: tell you. و everybody مفرد فخد 's.",
"أمر، فبيبدأ بالفعل Say. والظرف slowly بيوصف الطريقة. و look معاها at."]},
"cm-01": {
g: ["كلمة Actually معناها «في الحقيقة»، وبتمهّد لمعلومة السامع مايعرفهاش.",
"تعبير let me think بيكسبك وقت، وجملة I'll tell you tomorrow بتقول إنه لسه بيفكر.",
"تعبير To be honest معناه بصراحة، وبييجي قبل رأي ممكن يضايق.",
"تعبير I mean معناه «أقصد»، وبيوضح أو يعدّل اللي قلته قبله."],
o: ["نبدأ بـ To be honest وبعدها جملة كاملة I'm not sure. و not بعد am.",
"بعد let me الفعل على أصله think من غير to."],
t: ["عادة وحقيقة، فالزمن مضارع بسيط. وفي السؤال عن الشغل بنقول What do you do.",
"كلمة the hardest معناها الأصعب على الكل. و understanding بـ ing لأنها جاية كاسم: «فهم العميل».",
"كلمة kind of معناها نوعًا ما، و like معناها زي. وبعد for استخدمنا studying بـ ing."]},
"cm-02": {
g: ["كلمة agree فعل، فمانقولش I am agree. و totally معناها تمامًا وبتيجي قبله.",
"تعبير I see your point معناه فاهم قصدك، وبعده بنقول الاعتراض بـ but.",
"تعبير On the other hand ثابت، ومعناه من ناحية تانية، وبيجيب الناحية العكس.",
"تعبير Fair enough معناه ماشي، كلامك معقول، وبيتقال لما توافق على اقتراح."],
o: ["نبدأ بإنك فاهمه I see your point، وبعدها but والاعتراض. ده أسلوب مؤدب في الرفض.",
"كلمة totally بتيجي بين I والفعل agree، وبعدها with + الشخص."],
t: ["كلمة still معناها لسه. و there are لأن bugs جمع.",
"بعد How about الفعل بياخد ing: waiting. و two more weeks معناها أسبوعين كمان.",
"شرط ممكن يحصل: بعد if مضارع wait، والنتيجة might launch، يعني ممكن ينزل."]},
"cm-03": {
g: ["التليفون رن، وده حدث قصير قطع الفرجة، وقبله بنستخدم when.",
"الطبخ كان شغال مدة، والحاجة الطويلة بتبدأ بـ While.",
"كلمة Eventually معناها في الآخر بعد صبر، و waited for hours بتأكد ده.",
"المشي كان شغال والمطر بدأ فجأة. البداية حدث قصير، فبياخد ماضي بسيط started.",
"كلمة realised معناها أدركت، وهي ماضي لأن got قبلها ماضي."],
o: ["الخلفية الأول I was walking home، وبعدها when + الحدث القصير my phone rang.",
"كلمة Suddenly في الأول، وبعدها الفاعل everything. و go dark معناها يضلم، وماضيها went."],
t: ["الشرح كان شغال، يبقى was explaining. ورنة التليفون قطعته، يبقى rang.",
"الموقف بيحرج، فبنقول embarrassing. وبعد continue استخدمنا talking بـ ing.",
"كلمة stayed calm معناها فضلت هادي. و because بعدها جملة كاملة فيها فاعل وفعل."]},
"cm-04": {
g: ["كلمة interested دايمًا معاها in. بالعربي «مهتم بـ»، بس مابنترجمهاش by.",
"كلمة good at معناها شاطر في، والدليل bad at في نفس الجملة.",
"كلمة depend دايمًا معاها on. بالعربي «على حسب».",
"كلمة wait لازم بعدها for قبل الشخص. بالعربي «مستنيك» من غير حرف، فبننساها.",
"كلمة afraid دايمًا معاها of، يعني خايف من. ومانقولش from.",
"كلمة married معاها to، مش with، رغم إننا بنقول «متجوز من»."],
o: ["كلمة interested معاها in، وبعدها الحاجتين بينهم and.",
"كلمة depends on وبعدها what. والترتيب بعد what عادي you do لأنه مش سؤال."],
t: ["كلمة interested معاها in، و good معاها at. وبعد at الفعل بياخد ing: analysing.",
"كلمة afraid of حرف جر، فبعدها speaking بـ ing. و still بتيجي بعد I'm.",
"المستقبل بـ I'll. وبنقول apply for a job، و proud of، وكل كلمة بحرفها."]},
"hp-01": {
g: ["كلمة give up معناها يستسلم، و tried again and again عكسها، فمعنى never gave up إنها كمّلت.",
"كلمة find out معناها يكتشف معلومة، وماضيها found out.",
"كلمة look up to معناها يعتبره قدوة، وده بيبقى مع حد أكبر أو أنجح.",
"كلمة stand up to معناها يقف قصاد حد، و Draco هو اللي كان بيضايق.",
"كلمة stand up for معناها يدافع عن حد، والطلبة الصغيرين هم اللي محتاجين دفاع.",
"كلمة turn out معناها يطلع في الآخر عكس المتوقع: مدرس طيب طلع ديب."],
o: ["كلمة never بتيجي بين will والفعل: will never give up.",
"الفعل found out ماييجيش بينه وبين الحرف حاجة هنا، وبعده the truth.",
"كلمة turned out بعدها to be + الوصف: طلع بطل."],
t: ["كلمة never معاها الفعل مثبت gave up. مانقولش didn't never لأن النفي مرة واحدة.",
"تعبير one of the بعده صفة عليا واسم جمع: one of the bravest heroes.",
"كلمة look up to مضارع لأنها حقيقة مستمرة. و never gave up ماضي، ومثبت بعد never."]},
"hp-02": {
g: ["كلمة figure out معناها يفهم حاجة بعد تفكير، و Can you help me بتأكد إنه مش فاهم.",
"كلمة run out of معناها الحاجة خلصت، وعشان كده راح المحل. الماضي ran.",
"كلمة come up with معناها يطلع بفكرة، وبعدها great idea. الماضي came.",
"كلمة put off معناها يأجّل، و until بتأكد التأجيل لليلة الامتحان.",
"كلمة look into معناها يبحث في مشكلة، وهم هيتصلوا بعد ما يعرفوا السبب.",
"كلمة show off معناها يتمنظر، وبعد Stop الفعل بياخد ing."],
o: ["كلمة run out of تلات كلمات مع بعض، وبعدها الحاجة اللي خلصت time.",
"لما المفعول it، لازم يبقى في النص: figure it out، مش figure out it.",
"كلمة catch up with معناها ألحّق اللي فاتني، وقبلها need to."],
t: ["عادة، فالأفعال مضارع بسيط بالـ s: comes up with. و everyone مفرد، فقلنا runs.",
"النهي بـ Don't + الفعل على أصله. و put off معناها تأجّل.",
"بتوصف اللي بيحصل دلوقتي، فقلنا isn't showing off. و prove herself معناها تثبت نفسها."]},
"hp-03": {
g: ["الامتحان خلص وهو مانجحش، فنص الشرط بياخد had + التصريف التالت.",
"المساعدة ماحصلتش، والنتيجة الخيالية في الماضي بتاخد would have + التصريف التالت.",
"ده عتاب على حاجة ماحصلتش، فبنقول should have + التصريف التالت called.",
"هو نسي الموبايل فعلًا وبنتخيل العكس، فنص الشرط منفي: hadn't left."],
o: ["نص الشرط الأول If I had known، وبعده النتيجة I would have come.",
"كلمة should have وبعدها التصريف التالت told، وبعدها الشخص me.",
"نفس التركيب should have + listened، و listen دايمًا معاها to."],
t: ["القصة خلصت، فنص الشرط had been، والنتيجة would have been.",
"ندم على حاجة ماعملتهاش: should have asked. وبعد before ماضي عادي judged.",
"الفعل decide بعده to + فعل. و found out ماضي لأنه حدث حصل وخلص."]},
"hp-04": {
g: ["الكتب اتكتبت، مش هي اللي كتبت. الكلمة جمع، فبنقول were + written.",
"كلمة Dobby هو اللي خد الشراب، يعني اتدّاله، فبنقول was + given.",
"الماتش اتلغى بسبب التلج، والماتش مفرد، فبنقول was cancelled.",
"حقيقة عامة دلوقتي، والإنجليزي بيُتكلم، فبنقول is + التصريف التالت spoken.",
"الموبايل اتسرق، و last night ماضي، فبنقول was + stolen."],
o: ["الترتيب: الحاجة The book، وبعدها was written، وبعدها by + اللي عمل.",
"الشخص اللي خد الحاجة بيبدأ الجملة: He was given، وبعده a sock.",
"الحاجة الأول My bike، وبعدها was stolen، والوقت yesterday في الآخر."],
t: ["دوبي هو اللي اتعامل واتحرر، فالاتنين مجهول: was treated و was freed.",
"تركيب so + صفة + that معناه «لدرجة إن». و decide بعدها to + فعل.",
"حقيقة عامة، فالمضارع بسيط. وبعد what الترتيب عادي we do لأنه مش سؤال."]},
"ps-01": {
g: ["كلمة stubborn معناها عنيد، ومعناها موجود في الجملة: مابيغيّرش رأيه حتى لو غلطان.",
"كلمة outgoing معناها اجتماعي، والدليل إنها بتكلم الناس كلها.",
"كلمة reliable معناها يُعتمد عليه، و always trust him بتشرحها.",
"كلمة arrogant معناها مغرور، يعني شايف نفسه أحسن من الكل. confident بس معناها واثق.",
"كلمة ambitious معناها طموح، والدليل إن عندها هدف كبير."],
o: ["كلمة is مرة واحدة بتشيل الصفتين. و a bit معناها شوية وبتيجي قبل الصفة.",
"كلمة but بين صفتين عكس بعض، و very قبل الصفة reliable."],
t: ["كلمة can be معناها ساعات بيبقى. و sometimes جت في أول الجزء التاني.",
"كلمة rely معاها on. و team هنا مفرد، فقلنا relies بالـ s.",
"كلمة whose معناها «اللي … بتاعتهم»، وبعدها الاسم على طول: whose personalities."]},
"ps-02": {
g: ["كلمة get along معناها متفاهمين، و like a family بتأكد العلاقة الحلوة.",
"كلمة break up معناها ينفصلوا، و It was sad بتوضح. الماضي broke up.",
"كلمة make up هنا معناها يتصالحوا، وده عكس argued اللي قبلها. الماضي made up.",
"كلمة open up معناها يفضفض ويتكلم عن مشاعره، وبعدها about.",
"كلمة drift apart معناها يبعدوا واحدة واحدة من غير خناقة، و over time بتأكد."],
o: ["كلمة because of بعدها اسم، وهنا our different mindsets. أما because لوحدها فبعدها جملة.",
"كلمة get back together معناها يرجعوا لبعض، والوقت today في الآخر.",
"بعد I don't know how بنكمل بـ but، وبعدها that's what happened، يعني ده اللي حصل."],
t: ["حدثين في أوقات خلصت: yesterday و this morning، فالاتنين ماضي بسيط.",
"كلمة Instead of بعدها saying بـ ing لأن of حرف جر. و felt ماضي feel.",
"كلمة neither of us معناها ولا واحد فينا، وفيها النفي جاهز، فالفعل مثبت opened up."]},
"ps-03": {
g: ["12 ساعة شغل دليل قوي، فبنستنتج بـ must be = أكيد.",
"جملة I'm not sure معناها احتمال، فبنقول might be = يمكن.",
"هو في لندن، فمستحيل يكون هنا: can't be. ومانقولش mustn't في الاستنتاج.",
"كلمة nervous معناها متوتر، والبص للأرض علامة من علاماته."],
o: ["كلمة must be وبعدها الصفة، و really قبل الصفة tired.",
"كلمة can't be وبعدها true، والمعنى مستحيل يكون ده صح.",
"كلمة might be من غير to، وبعدها at home."],
t: ["كلمة might be = ممكن يكون. و isn't necessarily = مش لازم.",
"كلمة can't be = مستحيل يكون. و like هنا معناها زي.",
"كلمة enough لوحدها بعد isn't، وبعدها to + فعل. و fairly بتوصف طريقة الحكم."]},
"ps-04": {
g: ["بعدها جملة كاملة the app is free، والمعنى رغم إن، فبنقول Although.",
"كلمة due to معناها بسبب، وبعدها اسم the bad weather.",
"النجاح نتيجة المذاكرة، و Therefore معناها «عشان كده». أما However فللعكس.",
"كلمة whereas بتقارن بين اتنين مختلفين: أنا كذا، في حين إن أخويا كذا.",
"الفيديو حلو بس محدش شافه، وده تناقض. وفيه نقطة قبلها وفاصلة بعدها، فبنقول However."],
o: ["نبدأ بـ Although + جملة، وبعدها الجملة الأساسية من غير but.",
"كلمة However في أول الجملة وبعدها فاصلة، وبعدها ترتيب عادي."],
t: ["كلمة Although كفاية للتناقض، فمابنزوّدش but. و makes بالـ s لأن it مفرد.",
"كلمة therefore بتربط السبب بالنتيجة. و addictive معناها بيسبب إدمان، للحاجة مش للشخص.",
"كلمة whereas بتقارن بين الاتنين. و people you follow فيها «اللي» محذوفة وده عادي."]},
"hp-05": {
g: ["كلمة alibi معناها دليل إنك كنت في مكان تاني، و fifty people شهود على ده.",
"كلمة clue معناها علامة بتساعد في الحل، زي الطين على الجزمة.",
"كلمة motive معناها الدافع. حبه للفوضى هو السبب اللي يخليه يعملها.",
"كلمة evidence معناها أدلة، ومابتتعدّش، فمن غير s بعد more.",
"كلمة innocent معناها بريء، ووجودها في الفصل بيثبت ده."],
o: ["كلمة must have وبعدها التصريف التالت taken، والمعنى أكيد خدها.",
"كلمة can't have وبعدها done، والمعنى مستحيل تكون عملتها.",
"كلمة should have وبعدها asked، والمعنى كان المفروض أسأل."],
t: ["عنده حجة غياب، فالاستنتاج can't have done. و because بعدها جملة.",
"كلمة accuse معاها of، وبعد of الفعل بياخد ing. و without any = من غير أي.",
"الطين دليل قوي، فقلنا must have gone. التصريف التالت من go هو gone مش went."]},
"hp-06": {
g: ["كلمة loyal معناها وفيّ، يعني مابيسيبش أصحابه.",
"كلمة reckless معناها متهور. الجملة بتفرّق بينها وبين brave، لأن المخاطرة هنا من غير سبب.",
"كلمة humble معناها متواضع، والدليل إنه مشهور وبيكلم الكل.",
"كلمة ambitious معناها طموح، وده باين من هدفها الكبير.",
"كلمة curious معناها فضولي، والدليل إنه بيسأل «ليه» دايمًا."],
o: ["كلمة who بتربط someone بوصفه. و stop بعدها trying بـ ing، يعني مابتبطلش تحاول.",
"تعبير the kind of person who معناه من النوع اللي. و person مفرد، فقلنا asks.",
"كلمة Brave people جمع، فالفعل think من غير s. وبعد before جملة they act."],
t: ["كلمة person مفرد، فالفعل بعد who خد s: asks. وبعدها why about everything.",
"كلمة Being brave جاية كاسم في أول الجملة، يعني «الشجاعة». و who don't think بتوصف الناس.",
"كلمة only بتيجي بعد is. و make + حد + صفة: makes you arrogant."]},
"st-05": {
g: ["كلمة counteroffer معناها عرض مضاد، والدليل إنها مارضيتش وقالت 15%.",
"كلمة royalty معناها مبلغ على كل قطعة بتتباع، و on every unit بتشرحها.",
"كلمة deal-breaker معناها حاجة بتلغي الصفقة، وكلمة Sorry بتأكد الرفض.",
"كلمة leverage معناها ورقة ضغط، وعرضين بيدّوك قوة في التفاوض.",
"كلمة walk away معناها تسيب الصفقة وتمشي، وده اللي بتعمله لو السعر قليل."],
o: ["كلمة Would بتبدأ السؤال، وبعدها you والفعل على أصله do. و for قبل السعر.",
"شرط للتفاوض: بعد If ماضي came down، والنتيجة I'd take.",
"كلمة That is وبعدها a deal-breaker، و for me في الآخر بتقول رأي مين."],
t: ["عرض خيالي مؤدب: بعد If ماضي came down، والنتيجة I'd take.",
"كلمة leverage مابتتعدّش، فمن غير a. و so بتقول النتيجة.",
"كلمة will hurt توقع، و I'll keep قرار. و equity هي نسبتك في الشركة."]},
"st-06": {
g: ["كلمة overvalued معناها متقيّمة بأكتر من حقها: 4 مليون على مبيعات قليلة.",
"كلمة patent معناها براءة اختراع، وهي اللي بتمنع التقليد.",
"كلمة saturated market معناها سوق مليان منافسين، و a million brands بتشرحها.",
"كلمة red flag معناها علامة خطر، ومعرفة الأرقام أساسية لأي صاحب شركة.",
"كلمة break even معناها لا مكسب ولا خسارة: المصروف قد الدخل."],
o: ["كلام منقول، فـ is بقت was. و said من غير شخص بعدها.",
"سؤال آه أو لأ بيتنقل بـ if، والترتيب عادي he had من غير did.",
"أمر بيبدأ بالفعل Come back. وبعد when مضارع you know، مش will."],
t: ["كلام منقول: is رجعت خطوة وبقت was. و that ممكن تتشال من غير ما المعنى يتغير.",
"السؤال المنقول بـ if وترتيب عادي. و he didn't اختصار لـ he didn't have one.",
"كلمة told بعدها شخص him. و will رجعت خطوة وبقت would. و at للأسعار."]},
"br-05": {
g: ["كلمة homophone معناها كلمتين نفس الصوت ومعنى مختلف، و sound the same بتشرحها.",
"كلمة simile معناها تشبيه بـ as أو like. لو من غيرهم تبقى metaphor.",
"كلمة punchline هي السطر الأخير اللي بيضرب، و last line بتشرحها.",
"كلمة flow معناها ركوب الكلام على الإيقاع، و rhythm بتوضح ده.",
"كلمة double meaning معناها معنيين في نفس السطر، و two things at once بتشرحها."],
o: ["نفي الأول You're not my rival، وبعده التصحيح you're my fan.",
"كلمة longer مقارنة، وبعدها than، وبعدها الحاجة اللي بتقارن بيها.",
"استعارة، فبنقول I'm + الحاجة على طول، من غير like أو as."],
t: ["حقيقة عامة، فالمضارع بسيط: comes. و at the last word نقطة محددة، فخدت at.",
"كلمة like للتشبيه باسم. و nobody فيها النفي جاهز، فالفعل مثبت laughs.",
"كلمة hit هنا فعل، فقلنا harder. و direct كلمة أطول، فخدت more."]},
"br-06": {
g: ["تعبير all bark and no bite معناه كلام كتير من غير فعل، زي كلب بينبح ومابيعضّش.",
"كلمة fell off معناها مستواه وقع، والدليل إنه كان الأحسن قبل كده.",
"تعبير out of your league معناه أعلى من مستواك، و too high بتشرحه.",
"كلمة hype معناها دوشة وكلام كتير على حد، و everyone was talking بتوضح.",
"كلمة comeback معناها رجعة قوية: محدش صدّقه وكسب."],
o: ["كلمة all هنا معناها «كله على بعضه»، والتعبير ثابت: bark قبل bite.",
"تعبير out of + your league ثابت، وقبله is.",
"كلمة so much بتيجي بعد الفعل talk. و nothing فيها النفي جاهز، فقلنا say من غير don't."],
t: ["كلمة enough بتيجي بعد الصفة: sharp enough. و bars جمع، فقلنا aren't.",
"النهي بـ Don't + فعل. و flip it معناها اقلبها، و it في النص أو بعد الفعل على طول.",
"كلمة comeback اسم، فقلنا such a strong comeback. و that معناها لدرجة إن."]},
"ps-05": {
g: ["كلمة supportive معناها بيدعمك، و encourages me بتشرحها.",
"كلمة gaslighting معناها يشككك في اللي حصل فعلًا، وده بالظبط اللي بيعمله.",
"كلمة boundaries معناها حدودك، والفعل المعتاد معاها respect.",
"كلمة passive-aggressive معناها بيبيّن زعله بشكل غير مباشر، زي Fine. Whatever.",
"كلمة manipulative معناها بيستغل الناس ويحرّكهم، و uses people بتشرحها."],
o: ["كلمة people جمع، فالفعل respect من غير s، وبعده your boundaries.",
"كلمة Although + جملة، وبعدها الجملة الأساسية من غير but.",
"تعبير take for granted معناه تعتبره مضمون، والشخص بييجي في النص بعد take."],
t: ["كلمة Although كفاية من غير but. و walking on eggshells تعبير معناه خايف تغلط في أي كلمة.",
"كلمة friend مفرد، فالفعل respects خد s، و is قبل الصفة supportive.",
"كلمة keep بعدها ing: keeps happening، يعني بيتكرر. ونص الشرط مضارع."]},
"ps-06": {
g: ["كلمة hook معناها أول ثواني بتشد المشاهد، زي السنّارة.",
"كلمة relatable معناها الناس بتحس إنه عنها، والجملة الأولى بتشرحها.",
"كلمة engagement معناها تفاعل الناس: لايكات وكومنتات ومشاركات.",
"كلمة authentic معناها على طبيعته ومش بيمثّل، و doesn't fake بتشرحها.",
"كلمة niche معناها التخصص اللي بيعمل فيه محتوى."],
o: ["الفيديو اتشاف، فبنقول was watched. والعدد millions of times في الآخر.",
"كلمة Hooks جمع واتصمّمت، فبنقول are designed، وبعدها to + فعل.",
"الترتيب: People + love + المفعول. والصفة authentic قبل creators."],
t: ["الفيديو اتنشر واتشاف، فالاتنين مجهول: was posted. و was مش لازم تتكرر قبل watched.",
"كلمة videos جمع، فقلنا are shared. و themselves معناها نفسهم.",
"كلمة are designed to معناها معمولة عشان. و make + حد + صفة: make you angry."]},
"ai-05": {
g: ["كلمة hallucinated معناها ألّف معلومة، و invented a fake study بتشرحها.",
"كلمة context معناها الخلفية والتفاصيل: مين، وإيه، ولمين.",
"كلمة Iterate معناها عدّل وجرّب تاني، وبعدها on. الجملة أمر، فبدأت بالفعل.",
"كلمة output معناها اللي الموديل طلّعه. كان طويل، فطلب ملخص.",
"كلمة edge case معناها حالة نادرة، و rare بتشرحها. و an لأن أولها صوت متحرك."],
o: ["كلمة Avoid بعدها ing: using. والصفة technical قبل words.",
"كلمة ask + حد + to + فعل: Ask it to explain. و step by step في الآخر.",
"كلمة Give بعدها الشخص أو الحاجة، وبعدها اللي هتدّيه: the model، وبعدها more context."],
t: ["كلمة who the audience is ترتيبها عادي، is في الآخر، لأنه مش سؤال مباشر.",
"كلمة Avoid بعدها ing. و keep + حاجة + وصف: خلّيها كده.",
"كلمة rarely معناها نادرًا، وبتيجي بعد is. و best one اختصار لـ best prompt."]},
"ai-06": {
g: ["كلمة regression معناها حاجة كانت شغالة وباظت بعد تحديث، والجملة بتشرحها.",
"كلمة reproduce معناها تخلّي المشكلة تحصل تاني قدامك، وهو مش عارف لأنها شغالة عنده.",
"كلمة root cause معناها السبب الأصلي، و real reason بتشرحها.",
"كلمة deprecated معناها قديم ومش منصوح بيه، والجملة الأولى بتشرحها.",
"كلمة Roll back معناها ارجع للنسخة القديمة، وده الحل السريع لما حاجة تبوظ."],
o: ["كلمة rolled back وبعدها الحاجة اللي رجعت فيها: the release.",
"التحديث حصل قبل المشكلة، والحدث الأقدم بياخد had + التصريف التالت updated.",
"لوم على الماضي: should have + run. التصريف التالت من run هو run زي ما هو."],
t: ["المحاولة كانت شغالة: were trying. ووقعة الصفحة قطعتها: stopped. و stop working معناها بطّلت تشتغل.",
"التحديث حصل قبل العطل، فقلنا had updated. و without بعدها reading بـ ing.",
"لوم على حاجة ماحصلتش: should have run. و before بعدها releasing بـ ing."]},
"cm-05": {
g: ["تعبير All of a sudden معناه فجأة، والضلمة والصريخ بيأكدوا المفاجأة.",
"كلمة turned out معناها طلع في الآخر، عكس اللي كنا فاكرينه.",
"كلمة plot twist معناها مفاجأة قلبت القصة، و didn't see that coming بتشرحها.",
"تعبير At first معناه في الأول، و but now بتوضح إن الوضع اتغيّر.",
"تعبير In the end معناه في الآخر، وهو نهاية الحكاية هنا."],
o: ["كلمة won't believe وبعدها what happened، والترتيب عادي لأنه مش سؤال.",
"تعبير All of a sudden في الأول، وبعده everything went dark.",
"كلمة It turned out وبعدها جملة كاملة: he was her brother."],
t: ["كلمة what هي الفاعل، فقلنا what happened من غير did. و happen معاها to.",
"تعبير At first للبداية، و all of a sudden للمفاجأة. و stopped حدث قصير ماضي.",
"كلمة wait معاها for. و was waiting لأن الانتظار كان شغال وقتها."]},
"cm-06": {
g: ["تعبير fair point معناه ملاحظة في محلها، و you're right بتأكد إنه موافق.",
"تعبير agree to disagree ثابت، ومعناه نتفق إننا مختلفين ونقفل النقاش.",
"تعبير With all due respect معناه مع كامل احترامي، وبيمهّد لاعتراض.",
"تعبير play devil's advocate معناه أقول الرأي العكس للنقاش، و don't really believe it بتشرحه.",
"كلمة depend معاها on. والفاعل It، فقلنا depends بالـ s."],
o: ["نبدأ بإنك فاهمه I see your point، وبعدها but والاعتراض don't agree.",
"تعبير With all due respect في الأول، وبعده الاعتراض that's not true.",
"كلمة Let's بعدها فعل على أصله agree، وبعده to disagree."],
t: ["كلمة will للتوقع. و ones بدل jobs عشان مانكررش الكلمة.",
"تعبير I'd argue that معناه «أنا شايف إن»، وأهدى من I think you're wrong.",
"كلام منقول: believe بقت believed، و are بقت were. و still قبل الفعل."]},
"st-01": {
g: ["كلمة ask for معناها يطلب، وبعدها المبلغ. for التانية معناها مقابل.",
"كلمة revenue معناها الإيراد كله قبل المصاريف، والربح profit بييجي بعدها.",
"كلمة deal معناها صفقة، و You have a deal معناها أنا موافق.",
"كلمة investor معناها مستثمر، و puts money into بتشرحها. و an لأن أولها صوت متحرك.",
"كلمة profit معناها اللي بيفضل بعد المصاريف، و After paying everything بتشرحها."],
o: ["كلمة asking for وبعدها المبلغ. و thousand بعد رقم من غير s.",
"نتيجة لحد دلوقتي، فقلنا have grown. و every month في الآخر.",
"سؤال، فالمساعد Do قبل we، وبعدها الفعل have."],
t: ["كلمة for الأولى جزء من ask for، والتانية معناها مقابل. و hundred thousand من غير s.",
"كلمة revenue كل الفلوس اللي دخلت، و profit اللي فضل. و only قبل الرقم.",
"كلمة costs خدت s لأن ten percent بتتعامل كمبلغ واحد. و is worth معناها تسوى."]},
"st-02": {
g: ["نص الشرط مضارع lower، يعني ممكن يحصل، فالنتيجة will + فعل.",
"نصيحة خيالية (أنا مش إنت)، وفي الشرط ده were بتيجي حتى مع I.",
"تعبير I'm out معناه مش داخل الصفقة، و too risky هو السبب.",
"كلمة turn down معناها يرفض عرض، والسبب إن المرتب قليل. الماضي turned down.",
"نص الشرط ماضي had، يعني خيال، فالنتيجة would + فعل."],
o: ["نص الشرط If I were you، وبعده النتيجة I would accept.",
"كلمة Would بتبدأ السؤال، وبعدها you والفعل على أصله consider. ده عرض مؤدب.",
"كلمة I'm sorry الأول، وبعدها but والرفض I'm out."],
t: ["عرض حقيقي: بعد If مضارع give، والنتيجة I'll do. مانقولش If you will give.",
"نصيحة: If I were you، والنتيجة would accept. مانقولش was هنا.",
"كلمة too معناها زيادة عن اللزوم، و so بتقول النتيجة."]},
"st-03": {
g: ["الشغل بدأ من 3 سنين ولسه، فبنقول have worked. الماضي البسيط معناه إنه ساب الشغل.",
"جملة we launched هي نقطة البداية، فبنستخدم since.",
"كلمة ten years مدة، فبنستخدم for.",
"كلمة last May وقت محدد خلص، فبنستخدم ماضي بسيط launched.",
"كلمة ever بتسأل عن تجربة في حياتك، و visited تصريف تالت، فالمساعد Have."],
o: ["كلمة have lived لأنه لسه ساكن. و since قبل سنة البداية.",
"كلمة have sold = بعنا لحد دلوقتي. و thousand بعد رقم من غير s.",
"كلمة haven't been promoted = ماترقّيتش، و yet في آخر النفي."],
t: ["كلمة have sold نتيجة لحد دلوقتي. وبعد since ماضي launched لأنه نقطة البداية.",
"كلمة for قبل المدة three years. و haven't been promoted مجهول لأن حد تاني هو اللي بيرقّي.",
"كلمة have taught من teach. و more than مقارنة، وبعد any اسم مفرد."]},
"st-04": {
g: ["تعبير make progress ثابت، يعني بيتقدم. مانقولش do progress.",
"تعبير take a risk ثابت، يعني يخاطر. وبعد need to الفعل على أصله.",
"تعبير do business ثابت، يعني نتعامل تجاريًا. مانقولش make business.",
"تعبير raise money معناه يجمع تمويل، و from investors بتأكد. الماضي raised.",
"تعبير run a restaurant معناه بيديره. الفاعل He، فقلنا runs."],
o: ["تعبير make a decision ثابت، مش take. وقبله need to.",
"كلمة have to وبعدها take. و take risks بالجمع معناها تخاطر عمومًا.",
"كلمة runs بالـ s مع She. و own بتيجي بين her والاسم: her own business."],
t: ["بنقول make a decision، مش take زي العربي «ناخد قرار». و any longer معناها أكتر من كده.",
"تعبير take responsibility ثابت. وبعد didn't الفعل على أصله. و blame بعدها الشخص على طول.",
"كلمة was spending كانت مستمرة وقتها. و more than مقارنة، و make هنا معناها تكسب."]},
};
// Quiz explanations that were only a word or two in the lesson files: "lesson:question" -> the full reason.
const WHY_QUIZ = {
"ai-01:0": "كلمة hallucinate في الـ AI معناها يطلّع معلومة غلط وكأنها حقيقة. مش معناها إنه وقف أو اتعطل، هو بيجاوب عادي، بس الكلام متألّف.",
"ai-01:2": "كلمة dataset معناها مجموعة بيانات: data يعني بيانات، و set يعني مجموعة. أما date فمعناها تاريخ، وشكلها قريب بس.",
"ai-01:3": "كلمة replace معناها ياخد مكان حد. أما place فمعناها يحط أو مكان، و return معناها يرجع. وبعد will الفعل على أصله.",
"ai-02:0": "كلمة sign up بتعملها مرة واحدة عشان تفتح حساب جديد. وبعدها log in كل مرة عايز تدخل نفس الحساب.",
"ai-02:1": "كلمة before هنا حرف جر، وبعد حروف الجر الفعل بياخد ing. عشان كده running مش run ولا to run.",
"ai-02:2": "كلمة make sure معناها اتأكد، و be certain نفس المعنى. مالهاش علاقة بمعنى make لوحدها (يعمل).",
"ai-02:3": "كلمة deploy معناها ترفع التطبيق على سيرفر والناس تستخدمه. أما download فالعكس: بتنزّل حاجة على جهازك.",
"ai-03:0": "الجملة فيها فعل is، وفيها أداة an، وبعدها that بتقول التطبيق بيعمل إيه. باقي الاختيارات ناقصها الفعل أو الأداة.",
"ai-03:1": "التطبيق اتبنى، مش هو اللي بنى، فبنقول was + التصريف التالت built. من غير was المعنى بيبقى إن التطبيق هو اللي بنى.",
"ai-03:2": "كلمة handle معناها يتعامل مع حاجة ويستحملها. جت من hand، بس مش معناها يمسك بإيده هنا.",
"ai-03:3": "كلمة yesterday وقت محدد خلص، فبنستخدم ماضي بسيط fixed. و have fixed ماتجيش مع yesterday.",
"ai-04:0": "كلمة already decided معناها إن القرار اتاخد قبل الكلام، والخطة الجاهزة بتاخد going to. أما will فلقرار بييجي في اللحظة.",
"ai-04:1": "جملة I'm not sure معناها احتمال، فبنقول might. أما must فلحاجة أكيدة، و is going ناقصها to.",
"ai-04:2": "كلمة depend دايمًا معاها on مش of. والفاعل It، فالفعل بياخد s: depends. ومن غير 's لأن depend هو الفعل نفسه.",
"ai-04:3": "كلمة likely معناها غالبًا هيحصل، و un بتعكسها: غالبًا مش هيحصل. ولسه فيه احتمال، فهي مش impossible.",
"br-01:0": "كلمة now آخرها بيتنطق «آو». الباقي آخرهم صوت «أو» زي go، حتى لو كتابتهم مختلفة. القافية بالصوت مش بالحروف.",
"br-01:1": "حرف k قبل n في أول الكلمة مابيتنطقش: know و knife و knee. عشان كده know و no نفس النطق.",
"br-01:2": "كلمة listen بتتنطق «ليسن»، وحرف t ساكت. نفس الحكاية في often و castle.",
"br-02:0": "كلمة gonna هي going to بالنطق السريع. والجملة الرسمية محتاجة تلات حاجات: I'm و going و to، والباقي ناقصه واحدة منهم.",
"br-02:1": "كلمة beef معناها لحمة بقري، بس في الـ slang معناها خناقة أو عداوة. وتعبير have beef with معناه بينهم مشكلة.",
"br-02:2": "كلمة wanna كلام عادي بين الصحاب. في الشغل أو المدرسة بنكتب want to كاملة، عشان الرسمي مابياخدش اختصارات الشارع.",
"br-02:3": "كلمة vibe معناها الجو العام والإحساس اللي المكان بيديهولك. مش بتوصف الأكل ولا السعر، بتوصف إحساسك هناك.",
"br-03:0": "المعنى الأحسن على الكل، والأعلى من good شاذ: good ← better ← the best. مانقولش most good ولا most best.",
"br-03:1": "كلمة fast قصيرة، فبتاخد er وبعدها than. و more faster فيها علامتين مقارنة، و fastest مابتجيش مع than.",
"br-03:2": "كلمة in the world معناها الأول على الكل. و dangerous طويلة، فبتاخد the most قبلها من غير est.",
"br-03:3": "بنشبّه حاجة باسم (a movie)، فبنستخدم like. أما as فمحتاجة صفة بين اتنين: as good as.",
"br-04:0": "كلمة gimme هي give me بالنطق السريع، و sec اختصار second. يعني استنى ثانية.",
"br-04:1": "كلمة whatcha هنا هي what do you، وبعدها want. و What you want ناقصها المساعد do.",
"br-04:2": "كلمة kinda هي kind of، ومعناها شوية أو نوعًا ما. مش زي very، ومالهاش علاقة بمعنى kind (طيب).",
"br-04:3": "إيميل الشغل رسمي، فبنكتب الكلام كامل: Please let me know. أما dunno و lemme و gimme فللكلام مع الصحاب.",
"br-04:4": "الإحساسين في الجسم واحد: قلبك بيدق بسرعة. لما تسمّيه حماس بدل توتر، دماغك بيشوفه فرصة مش خطر. ده اسمه reframing.",
"cm-01:0": "لو وصفت الحاجة، اللي قدامك هيفهمك وهيقولك الكلمة كمان. السكوت أو تغيير الموضوع بيوقف الكلام.",
"cm-01:1": "عبارة زي دي بتكسبك ثانيتين تفكر فيهم، وبتبيّن إنك مهتم بالسؤال. السكوت بيبان إنك مافهمتش.",
"cm-01:2": "تعبير to be honest معناه بصراحة، وبعده بتقول رأيك الحقيقي، وغالبًا بيكون رأي مش متوقع.",
"cm-01:3": "الإجابة فيها 3 حاجات: رد، وتفصيلة، وسؤال راجع. كلمة واحدة زي Yes بتقفل الكلام.",
"cm-02:0": "كلمة agree فعل مش صفة، فمابتاخدش am. بالعربي بنقول «أنا موافق»، وعشان كده بنغلط ونحط am.",
"cm-02:1": "الأول بتبيّن إنك فاهم رأيه I see your point، وبعدين بتقول رأيك المختلف. كده بتعترض على الفكرة مش على الشخص.",
"cm-02:2": "كلمة fair هنا معناها معقول، والتعبير كله معناه ماشي، كلامك منطقي. مالوش علاقة بـ enough لوحدها (كفاية).",
"cm-02:3": "كل واحد سمع التاني واعترف بنقطته، ووصلوا لحل وسط: أسبوعين. محدش سكت ومحدش فرض رأيه.",
"cm-03:0": "الدش كان شغال لما الموبايل رن، والخلفية الشغالة بتاخد was + ing. و rang ماضي، فماينفعش am taking.",
"cm-03:1": "كلمة While معاها حاجة كانت شغالة، فبنقول were + ing. ومع they بنستخدم were مش was.",
"cm-03:2": "كلمة Eventually معناها في الآخر بعد تعب، وهم تاهوا 3 مرات. أما Suddenly فمعناها فجأة.",
"cm-03:3": "اعترف بالغلطة، وهزر على نفسه، وكمّل. الناس بتفتكر هدوءك أكتر من الغلطة نفسها.",
"cm-04:1": "كلمة discuss معناها يناقش، وبعدها الموضوع على طول من غير about. أما talk فبتاخد about.",
"cm-04:2": "كلمة apply for بعدها الوظيفة (a job). أما apply to فبعدها المكان نفسه: apply to Google.",
"cm-04:3": "كلمة proud دايمًا معاها of. بالعربي «فخور بـ»، بس مانترجمهاش with ولا about.",
"hp-01:3": "كلمة find out about معناها تعرف بخبر كان مستخبي. أما turn out فمعناها يطلع في الآخر، و look up يدوّر على معلومة.",
"hp-02:0": "كان غايب أسبوع، فمحتاج يعوّض اللي فاته، وده معنى catch up with. أما put off فمعناها يأجّل، يعني العكس.",
"hp-03:0": "الامتحان خلص، فالكلام عن ماضي ماحصلش: If + had studied، والنتيجة would have passed. أول اختيار معناه عن دلوقتي.",
"hp-03:2": "كلمة should have + التصريف التالت معناها كان المفروض تعمل كده، بس ماعملتش. يعني عتاب على الماضي، مش أمر دلوقتي.",
"hp-03:3": "النتيجة might have chosen عن الماضي، فنص الشرط لازم had + التصريف التالت been. و would مابتجيش بعد If.",
"hp-04:0": "الموبايل اتعمل، فبنقول was + التصريف التالت made. من غير was الجملة ناقصة، و make مش تصريف تالت.",
"hp-04:1": "دوبي هو اللي اتنقذ، و by Harry بتقول مين اللي أنقذه. في باقي الجمل الفاعل هو اللي بيعمل الفعل بنفسه.",
"hp-04:2": "الموبايل هيتنزّل، مش هو اللي هينزّل. والمستقبل في المجهول بيبقى will be + التصريف التالت released.",
"hp-04:3": "الفيديوهات بتتشاف، فبنستخدم المجهول. و videos جمع، فبنقول are مش is.",
"ps-01:1": "كلمة empathetic معناها بيحس باللي قدامه، وجاية من empathy. أما insecure فمعناها مش واثق في نفسه.",
"ps-01:2": "كلمة insecure عن الشخص معناها مش واثق في نفسه. أما «مش في أمان» فبنقول عنها not safe.",
"ps-01:3": "كلمة introverted معناها انطوائي، وعكسها outgoing أو extroverted، يعني اجتماعي. أما shy و quiet فقريبين منها مش عكسها.",
"ps-02:0": "تعبير get back together معناه الاتنين اللي سابوا بعض رجعوا. أما met again فمعناها اتقابلوا تاني بس.",
"ps-02:1": "كلمة fall out معناها يتخانقوا ومايبقوش زي الأول. مش معناها وقعوا، لأن معنى الـ phrasal verb غير معنى الفعل.",
"ps-02:2": "كلمة because of بعدها اسم زي differences. أما because لوحدها فبعدها جملة كاملة فيها فاعل وفعل.",
"ps-02:3": "كلمة get along with معناها متفاهم مع، وعكسها fall out with يتخانق مع. أما make up فمعناها يتصالح.",
"ps-03:0": "خمس عربيات وبيت كبير دليل قوي، فبنستنتج بـ must be = أكيد. أما can't be فمعناها مستحيل.",
"ps-03:1": "ماذاكرتش خالص، والدليل بينفي إنها الأولى، فبنقول can't be = مستحيل تكون. و is must تركيب غلط.",
"ps-03:2": "كلمة might معناها ممكن، يعني احتمال من غير تأكيد. لو كنا متأكدين كنا هنقول must be lying.",
"ps-03:3": "كلمة could معناها ممكن يكون، زي might و may. أما must فمعناها أكيد، و can't مستحيل.",
"ps-04:2": "بعدها اسم (a technical problem) مش جملة، فبنقول due to. أما because فبعدها جملة، و therefore معناها عشان كده.",
"ps-04:3": "كلمة engagement معناها تفاعل الناس: لايكات وكومنتات ومشاركات. أما algorithm فهو النظام اللي بيختار يعرض إيه.",
"hp-05:1": "كلمة must have معناها استنتاج قوي من دليل، يعني شبه متأكدة. لو مش متأكدة كانت هتقول might have.",
"hp-05:2": "كلمة should have asked معناها كان المفروض أسأل وماسألتش، وده ندم. أما must have asked فمعناها أكيد سألت.",
"hp-06:0": "كلمة brave معناها شجاع بيفكر الأول. أما reckless فمعناها متهور، يعني بيخاطر من غير ما يحسب النتيجة.",
"hp-06:3": "كلمة person إنسان، والإنسان بياخد who. أما which فللحاجات، و whose للملكية.",
"st-05:1": "السؤال بـ Would you بيدّي الطرف التاني فرصة يوافق بكرامته. الأمر أو التهديد بيخليه يقفل التفاوض.",
"st-05:2": "كلمة If + ماضي بتخلي العرض اقتراح مؤدب: «لو نزلت، كنت هقبل». مش ضامن الموافقة، ومش بيتكلم عن الماضي.",
"st-06:0": "لو 5% بـ 200,000 دولار، يبقى الشركة كلها (100%) 20 ضعف المبلغ: 200,000 × 20 = 4 مليون. اقسم المبلغ على النسبة دايمًا.",
"st-06:1": "سؤال إجابته آه أو لأ بيتنقل بـ if، والزمن بيرجع خطوة: have بقت had. ومفيش does لأنه مابقاش سؤال مباشر.",
"st-06:2": "بيصرف 40 دولار عشان يجيب زبون بيشتري حاجة بـ 25. يعني كل بيعة خسارة، ولو باع أكتر هيخسر أكتر.",
"br-05:0": "قال I'm the power cut على طول من غير like أو as، يبقى metaphor. لو قال I'm like a power cut تبقى simile.",
"br-05:1": "كلمة right و write كتابتهم ومعناهم مختلفين، بس نطقهم واحد. أما fast و quick فنفس المعنى، ونطقهم مختلف.",
"br-05:2": "التمهيد بيخلي الجمهور يتوقع حاجة، والمفاجأة في آخر كلمة بتكسر التوقع. لو المفاجأة جت بدري، باقي السطر بيقع.",
"br-06:0": "تعبير hold your own معناه ثبت قدام حد أقوى منه. ممكن ماتكسبش، بس ماتهزّتش ومابانش عليها ضعف.",
"br-06:1": "كلمة enough بتيجي بعد الصفة: good enough. وكلمة not بتيجي بعد are على طول.",
"br-06:2": "بعدها a + صفة + اسم (a strong round)، فبنستخدم such. أما so فبعدها صفة لوحدها: so strong.",
"br-06:3": "دي حركة الـ flip: خد كلمة الخصم old ولقاها جوه gold، فالشتيمة بقت مدح. الرد بالكلمة نفسها أقوى من الصوت العالي.",
"br-06:4": "مفيش إجابة غلط هنا. زيكو كسب بالهدوء، لأن اللي بيتعصب بيبيّن إن الكلام وجعه. قول أسلوبك: <span class=\"en\">I usually… because…</span>",
"ps-05:0": "هو قال الكلام فعلًا، وبيخليها تشك في ذاكرتها، وده تعريف الـ gaslighting. أما boundary فمعناها حد بتحطه لنفسك.",
"ps-05:1": "بعدها جملة كاملة he is sweet، فبنستخدم Although. أما Despite فبعدها اسم أو ing، ومابتاخدش of.",
"ps-05:2": "قشر البيض بيتكسر من أي خطوة، فالتعبير معناه إنك خايف أي كلمة تزعّل اللي قدامك.",
"ps-06:0": "كلمة retention جاية من retain يعني يحتفظ. يعني الفيديو احتفظ بالناس لحد الآخر. مش معناها إن الفيديو طويل.",
"ps-06:1": "الفيديو اتنشر، مش هو اللي نشر، والعلامة was + التصريف التالت posted. في باقي الجمل الفاعل هو اللي بيعمل.",
"ps-06:2": "الجدل خلّى الناس تكتب كومنتات. الكومنتات تفاعل، والتفاعل بيخلي الـ algorithm يعرض الفيديو لناس أكتر.",
"ps-06:3": "كلهم تخصصات ناجحة، فمفيش غلط. الأهم تختار حاجة تقدر تتكلم فيها كتير: <span class=\"en\">My niche would be… because…</span>",
"ai-05:0": "الطلب ده محدد: العدد 5، والشكل captions، والمكان، والجمهور طلبة. كل ما الطلب يوضح، الموديل يخمّن أقل.",
"ai-05:1": "كلمة avoid بعدها ing دايمًا: avoid using. أما to use فبتيجي بعد أفعال زي want و decide.",
"ai-05:2": "الموديل بيألّف معلومة غلط وبيقولها بثقة. عشان كده بنطلب منه يقول إنه مش عارف لو مش متأكد.",
"ai-05:3": "كلها مشاريع حقيقية، فمفيش غلط. اختار اللي هتستخدمه إنت بنفسك، لأنك هتعرف عيوبه: <span class=\"en\">I'd build… because…</span>",
"ai-06:0": "كلمة had + التصريف التالت معناها حاجة حصلت قبل حدث تاني في الماضي. يعني التحديث الأول، وبعده ظهر العطل.",
"ai-06:1": "كلمة were trying معناها حاجة كانت شغالة، ودي الخلفية. أما opened فحدث قصير، و had read حصل قبله.",
"ai-06:2": "كلمة workaround معناها تلف حوالين المشكلة: حل مؤقت لحد ما الحل الحقيقي يجهز. الحل النهائي اسمه fix.",
"cm-05:0": "الجملة دي بتوعد بحاجة غريبة، فاللي قدامك بيعوز يعرف. أما In the end فبتيجي في النهاية، و At first بداية عادية.",
"cm-05:1": "طلب العربية حصل قبل اللحظة اللي بنحكي عنها، والأقدم بياخد had + التصريف التالت ordered.",
"cm-05:2": "التعبير معناه عشان أختصر، فبتعدّي التفاصيل وتقفز لآخر الحكاية. بداية الحكاية ليها عبارات تانية زي At first.",
"cm-05:3": "مفيش غلط، كل نهاية بتعمل حكاية مختلفة. جرّب تحكي نهايتك وابدأها بـ <span class=\"en\">In the end, …</span>",
"cm-06:0": "بتبدأ بإنك فاهم وجهة نظره، وبعدها تعترض على الرأي مش على الشخص. باقي الاختيارات هجوم وبتقفل النقاش.",
"cm-06:1": "وإحنا بننقل الكلام، will بترجع خطوة وتبقى would، والفعل بعدها take على أصله.",
"cm-06:2": "التعبير معناه تدافع عن الرأي العكس حتى لو مش مقتنع، عشان النقاش يتعمّق. مالوش علاقة بالشر رغم كلمة devil.",
"cm-06:4": "ده رأيك إنت، فمفيش غلط. المهم تقوله بأدب ومعاه سبب: <span class=\"en\">I'd argue that… / To be fair, …</span>",
"st-02:1": "السؤال بـ Would you consider مؤدب، وبيسيب للطرف التاني مساحة يفكر. الأمر والتهديد بيخلوه يرفض حتى لو الرقم مناسب.",
"st-02:2": "ممكن تمطر فعلًا بكرة، فده شرط حقيقي: بعد If مضارع rains، والنتيجة will. أما would فللخيال.",
"st-02:3": "كلمة counter معناها قصاد، يعني عرض قصاد عرض. هو لا قبل ولا مشي، هو اقترح أرقام تانية.",
"st-03:1": "كلمة yesterday وقت محدد خلص، فبنستخدم الماضي saw. و have seen ماتجيش معاها، و seen لوحدها ناقصها have.",
"st-03:2": "سنة 2015 نقطة بداية، فبنستخدم since. لو كانت مدة زي ten years كنا هنقول for.",
"st-03:3": "كلمة so far معناها لحد دلوقتي، والعدد لسه بيزيد، فبنستخدم have got. أما got لوحدها فلوقت خلص.",
"st-04:0": "تعبير make progress ثابت، والتصريف التالت من make هو made. مانقولش do progress رغم إن معناهم قريب.",
"st-04:1": "تعبير take a break ثابت، يعني ناخد استراحة. و Let's بعدها الفعل على أصله.",
"st-04:2": "تعبير make a mistake ثابت. الغلطة الشائعة do a mistake جاية من ترجمة «يعمل غلطة» بالحرف.",
"st-04:3": "تعبير take responsibility ثابت، زي العربي «يتحمّل المسؤولية». والفاعل leader مفرد، فقلنا takes.",
};

(function(){
  const g = typeof GRAMMAR !== "undefined" ? GRAMMAR : [], l = typeof LESSONS !== "undefined" ? LESSONS : [];
  g.forEach(u=>{ const w = WHY[u.id]; if (!w) return; u.rule = w.rule; u.items.forEach((it, i)=>{ it[3] = w.items[i]; }); });
  l.forEach(L=>{ (L.quiz || []).forEach((x, i)=>{ x[3] = WHY_QUIZ[L.id + ":" + i] || x[3]; });
    const w = WHY[L.id]; if (!w) return;
    (L.gaps || []).forEach((x, i)=>{ x[2] = w.g[i]; });
    [["order", w.o], ["translate", w.t]].forEach(([k, a])=>(L[k] || []).forEach((x, i)=>{ if (x && typeof x === "object") x.why = a[i]; })); });
})();
