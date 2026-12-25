// The basic English function words, with short Egyptian Arabic meanings: an author never has to list them,
// and an author entry for the same word wins. Keys are lower-case with straight apostrophes.
export const DICTIONARY: Readonly<Record<string, string>> = {
  // articles and quantity words
  the: "الـ (أداة التعريف)", a: "أداة نكرة (واحد)", an: "أداة نكرة (واحد)", this: "ده / دي", that: "ده / إن", these: "دول", those: "دول (للبعيد)",
  some: "شوية / بعض", any: "أي", no: "لأ / مفيش", each: "كل واحد", every: "كل", all: "كل / كله", both: "الاتنين", many: "كتير", much: "كتير",
  more: "أكتر", most: "أغلب / أكتر حاجة", few: "قليل", other: "تاني", another: "واحد تاني", such: "زي كده", own: "الخاص بيه", one: "واحد",
  // pronouns
  i: "أنا", you: "إنت / إنتو", he: "هو", she: "هي", it: "هو / هي (لغير العاقل)", we: "إحنا", they: "هم", me: "أنا (ـني / ليا)", him: "هو (ـه / ليه)",
  her: "هي (ـها / ليها) / بتاعها", us: "إحنا (ـنا / لينا)", them: "هم (ـهم / ليهم)", my: "بتاعي", your: "بتاعك", his: "بتاعه", its: "بتاعه (لغير العاقل)",
  our: "بتاعنا", their: "بتاعهم", myself: "نفسي", yourself: "نفسك", himself: "نفسه", herself: "نفسها", itself: "نفسه", ourselves: "نفسنا",
  themselves: "نفسهم", someone: "حد", something: "حاجة", anyone: "أي حد", anything: "أي حاجة", everyone: "كل الناس", everything: "كل حاجة",
  nobody: "محدش", nothing: "ولا حاجة",
  // question words
  who: "مين / اللي", what: "إيه / اللي", which: "أنهي / اللي", whose: "بتاع مين", where: "فين / المكان اللي", when: "إمتى / لما", why: "ليه",
  how: "إزاي",
  // prepositions
  of: "بتاع / من", in: "في", on: "على", at: "عند / في", to: "إلى / عشان", for: "لـ / عشان", from: "من", with: "مع / بـ", by: "بواسطة / جنب / بحلول",
  about: "عن / حوالي", into: "جوه", onto: "على", over: "فوق / أكتر من", under: "تحت", after: "بعد", before: "قبل", between: "بين",
  through: "من خلال", during: "أثناء", without: "من غير", within: "في خلال / جوه", against: "ضد", among: "وسط", around: "حوالين", up: "لفوق",
  down: "لتحت", out: "بره", off: "بعيد / مقفول", near: "قريب من", across: "عبر", behind: "ورا", above: "فوق", below: "تحت", since: "من ساعة / بما إن",
  until: "لحد ما", as: "زي / كـ / وإنت", than: "من (في المقارنة)", like: "زي", per: "لكل",
  // linking words and small adverbs
  and: "و", or: "أو", but: "لكن", so: "عشان كده / أوي", because: "عشان / لأن", if: "لو", then: "بعدين", while: "وإنت بـ / بينما",
  though: "مع إن", although: "مع إن", however: "بس / ومع ذلك", also: "كمان", too: "كمان / زيادة عن اللزوم", very: "أوي", just: "بس / لسه",
  only: "بس", not: "مش", yes: "أيوه", now: "دلوقتي", here: "هنا", there: "هناك / فيه", again: "تاني", still: "لسه", even: "حتى",
  never: "عمري ما", always: "دايمًا", often: "كتير", sometimes: "ساعات", already: "خلاص / قبل كده", yet: "لسه", ever: "في أي وقت",
  "e.g.": "مثلا", "i.e.": "يعني", etc: "إلخ",
  // be, have, do and modal verbs
  am: "أكون", is: "يكون (هو / هي)", are: "يكونوا", was: "كان", were: "كانوا", be: "يكون", been: "كان", being: "وهو بيكون",
  have: "عنده / (فعل مساعد)", has: "عنده / (فعل مساعد)", had: "كان عنده", having: "وعنده", do: "يعمل / (فعل مساعد)", does: "يعمل / (فعل مساعد)",
  did: "عمل / (فعل مساعد للماضي)", done: "اتعمل", doing: "بيعمل", will: "هـ (للمستقبل)", would: "كان هـ / ممكن", can: "يقدر / ممكن",
  cannot: "ميقدرش", could: "كان يقدر / ممكن", shall: "هـ", should: "المفروض", may: "ممكن / يمكن", might: "يمكن", must: "لازم",
  // contractions
  "i'm": "أنا", "you're": "إنت", "he's": "هو", "she's": "هي", "it's": "هو / ده", "we're": "إحنا", "they're": "هم", "i've": "أنا (عملت)",
  "you've": "إنت (عملت)", "we've": "إحنا (عملنا)", "they've": "هم (عملوا)", "i'll": "أنا هـ", "you'll": "إنت هـ", "he'll": "هو هـ",
  "she'll": "هي هـ", "it'll": "هو هـ", "we'll": "إحنا هـ", "they'll": "هم هـ", "i'd": "أنا كنت هـ", "you'd": "إنت كنت هـ", "he'd": "هو كان هـ",
  "she'd": "هي كانت هـ", "we'd": "إحنا كنا هـ", "they'd": "هم كانوا هـ", "don't": "مش / متعملش", "doesn't": "مش", "didn't": "ما (نفي في الماضي)",
  "can't": "ميقدرش", "couldn't": "مقدرش", "won't": "مش هـ", "wouldn't": "مكانش هـ", "shouldn't": "المفروض متعملش", "isn't": "مش",
  "aren't": "مش", "wasn't": "مكانش", "weren't": "مكانوش", "haven't": "لسه ما", "hasn't": "لسه ما", "hadn't": "مكانش لسه",
  "mustn't": "ممنوع", "let's": "يلا", "that's": "ده", "there's": "فيه", "here's": "اتفضل / أهو", "what's": "إيه هو", "who's": "مين",
};

/** the words above that mean the same thing in every sentence. An article (src/exercises/_article) gets only these for free:
 *  "on", "had", "up" or "would" mean something else in every place, so its author says what they mean there. */
export const PLAIN: ReadonlySet<string> = new Set(("the a an and or but i you he she it we they me him us them my your his our their").split(" "));
