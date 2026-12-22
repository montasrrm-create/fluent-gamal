// Common irregular verbs: base past participle. Regular -s and -ing are added for them too (inflect.ts).
const LIST = `arise arose arisen|awake awoke awoken|be was were been is am are being|bear bore borne born|beat beat beaten
|become became become|begin began begun|bend bent bent|bet bet bet|bind bound bound|bite bit bitten|bleed bled bled|blow blew blown
|break broke broken|breed bred bred|bring brought brought|build built built|burn burnt burnt|burst burst burst|buy bought bought
|cast cast cast|catch caught caught|choose chose chosen|cling clung clung|come came come|cost cost cost|creep crept crept
|cut cut cut|deal dealt dealt|dig dug dug|do did done does|draw drew drawn|dream dreamt dreamt|drink drank drunk|drive drove driven
|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|fit fit fit|flee fled fled
|fly flew flown|forbid forbade forbidden|forecast forecast forecast|forget forgot forgotten|forgive forgave forgiven
|freeze froze frozen|get got gotten|give gave given|go went gone goes|grind ground ground|grow grew grown|hang hung hung
|have had had has having|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept
|kneel knelt knelt|know knew known|lay laid laid|lead led led|lean leant leant|leap leapt leapt|learn learnt learnt|leave left left
|lend lent lent|let let let|lie lay lain lying|light lit lit|lose lost lost|make made made|mean meant meant|meet met met
|overcome overcame overcome|overtake overtook overtaken|pay paid paid|prove proved proven|put put put|quit quit quit|read read read
|rid rid rid|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|seek sought sought
|sell sold sold|send sent sent|set set set|sew sewed sewn|shake shook shaken|shed shed shed|shine shone shone|shoot shot shot
|show showed shown|shrink shrank shrunk|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid
|speak spoke spoken|speed sped sped|spend spent spent|spill spilt spilt|spin spun spun|split split split|spoil spoilt spoilt
|spread spread spread|spring sprang sprung|stand stood stood|steal stole stolen|stick stuck stuck|sting stung stung
|strike struck struck stricken|strive strove striven|swear swore sworn|sweep swept swept|swim swam swum|swing swung swung
|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|tread trod trodden
|understand understood understood|undertake undertook undertaken|upset upset upset|wake woke woken|wear wore worn|weave wove woven
|weep wept wept|win won won|wind wound wound|withdraw withdrew withdrawn|write wrote written`;

export const IRREGULAR: ReadonlyMap<string, readonly string[]> = new Map(
  LIST.split("|").map(line => {
    const [base = "", ...rest] = line.trim().split(/\s+/);
    return [base, rest];
  }),
);
